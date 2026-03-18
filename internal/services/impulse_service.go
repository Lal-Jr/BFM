package services

import (
	"context"
	"log"

	"bfm/internal/decision_engine"
	"bfm/internal/llm"
	"bfm/internal/models"
	"bfm/internal/patterns"
	"bfm/internal/repository"
	"math/rand"
	"time"
)

type ImpulseService struct {
	llmClient      *llm.Client
	repo           repository.DecisionRepository
	patternService *patterns.PatternService
}

func NewImpulseService(llmClient *llm.Client, repo repository.DecisionRepository, patternService *patterns.PatternService) *ImpulseService {
	return &ImpulseService{llmClient: llmClient, repo: repo, patternService: patternService}
}
func (s *ImpulseService) ProcessImpulse(ctx context.Context, req models.ImpulseRequest) (*models.ImpulseResponse, error) {
	category := decision_engine.ClassifyImpulse(req.Impulse)
	questions := decision_engine.GenerateQuestions(category)

	// Get Pattern Risk Score
	patterns, _ := s.patternService.GetPatternAnalysis(ctx)
	riskScore := 0
	if patterns != nil {
		riskScore = patterns.RiskScore
	}

	// Base score (simulated)
	rand.Seed(time.Now().UnixNano())
	baseScore := rand.Intn(101)

	// Dynamic scoring
	score, recommendation := decision_engine.CalculateDynamicScore(baseScore, riskScore)

	// Call LLM for reflection
	aiReflection, err := s.llmClient.GenerateReflection(ctx, req.Impulse, questions)
	if err != nil {
		log.Printf("LLM generation failed, providing fallback reflection: %v\n", err)
		aiReflection = "It seems you are considering a decision right now. Take a moment to review the reflection questions and reconsider if this truly aligns with your long-term goals."
	}

	// Delay Enforcement logic
	status := "completed"
	var reconsiderAfter *time.Time
	if score < 80 {
		status = "pending"
		delay := decision_engine.GetDelayDuration(score)
		t := time.Now().Add(delay)
		reconsiderAfter = &t
	}

	decisionResult := &models.ImpulseResponse{
		Impulse:             req.Impulse,
		Category:            category,
		ReflectionQuestions: questions,
		AIReflection:        aiReflection,
		DecisionScore:       score,
		Recommendation:      recommendation,
	}

	// Persist to Postgres
	dbModel := &models.Decision{
		Impulse:         req.Impulse,
		Category:        category,
		DecisionScore:   score,
		Recommendation:  recommendation,
		Status:          status,
		ReconsiderAfter: reconsiderAfter,
		ImpulseTime:     time.Now(),
	}
	if err := s.repo.Create(ctx, dbModel); err != nil {
		log.Printf("Warning: Failed to persist decision to DB: %v\n", err)
	}

	return decisionResult, nil
}
