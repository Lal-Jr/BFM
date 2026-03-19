package services

import (
	"context"
	"fmt"
	"strings"
	"time"

	"bfm/internal/llm"
	"bfm/internal/models"
	"bfm/internal/patterns"
	"bfm/internal/repository"
)

type BFMService struct {
	llmClient      *llm.Client
	repo           repository.DecisionRepository
	patternService *patterns.PatternService
}

func NewBFMService(llmClient *llm.Client, repo repository.DecisionRepository, patternService *patterns.PatternService) *BFMService {
	return &BFMService{
		llmClient:      llmClient,
		repo:           repo,
		patternService: patternService,
	}
}

func (s *BFMService) ProcessChat(ctx context.Context, req models.ChatRequest) (*models.ChatResponse, error) {
	// 1. Fetch recent history for Context Memory (last 5 thoughts)
	history, err := s.repo.GetRecentHistory(ctx, 5, 0)
	var memoryContext string
	if err == nil && len(history) > 0 {
		var lines []string
		for _, h := range history {
			lines = append(lines, fmt.Sprintf("- Past Thought: \"%s\" (Category: %s)", h.Impulse, h.Category))
		}
		memoryContext = strings.Join(lines, "\n")
	} else {
		memoryContext = "No immediate recent history available."
	}

	// 2. Fetch Patterns 
	patternData, err := s.patternService.GetPatternAnalysis(ctx)
	var patternContext string
	if err == nil && patternData != nil && len(patternData.TopCategories) > 0 {
		patternContext = fmt.Sprintf("User often struggles with: %s. Current risk score: %d/100.", patternData.TopCategories[0].Category, patternData.RiskScore)
	} else {
		patternContext = "No clear established patterns yet."
	}

	// 3. Generate LLM Conversational Reflection
	response, err := s.llmClient.GenerateConversationalReflection(ctx, memoryContext, patternContext, req.Message)
	if err != nil {
		// Fallback response if LLM fails
		response = &models.ChatResponse{
			ReflectionML:        "ഇപ്പോൾ എനിക്ക് ഒന്നും പറയാൻ വയ്യ. കുറച്ചു നേരം ശാന്തമായി ഇരിക്കുക.",
			ReflectionEN:        "I have nothing to say right now. Just sit quietly for a moment.",
			FollowUpQuestionsML: []string{"ഇത്രയും നിർബന്ധം പിടിക്കാൻ എന്താണ് കാരണം?"},
			FollowUpQuestionsEN: []string{"Why are you being so stubborn about this?"},
			GentleSuggestionML:  "കാശ് കളയാതെ പോയി കിടന്നുറങ്ങ്.",
			GentleSuggestionEN:  "Don't waste your money, go sleep.",
		}
	}

	// 4. Save the interaction to the database
	// We map the chat message into the existing decisions table loosely
	// so the Pattern engine can still pick it up.
	dbModel := &models.Decision{
		Impulse:        req.Message,
		Category:       "conversation", // generic category for chat
		DecisionScore:  50,             // neutral
		Recommendation: response.GentleSuggestion,
		Status:         "completed",
		ImpulseTime:    time.Now(),
	}
	
	_ = s.repo.Create(ctx, dbModel) // ignore constraint errors on optional chat persisting

	return response, nil
}
