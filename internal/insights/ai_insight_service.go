package insights

import (
	"context"
	"fmt"
	"strings"

	"bfm/internal/llm"
	"bfm/internal/models"
	"bfm/internal/patterns"
	"bfm/internal/repository"
)

type AIInsightService struct {
	llmClient     *llm.Client
	repo          repository.DecisionRepository
	patternService *patterns.PatternService
}

func NewAIInsightService(llmClient *llm.Client, repo repository.DecisionRepository, patternService *patterns.PatternService) *AIInsightService {
	return &AIInsightService{
		llmClient:     llmClient,
		repo:          repo,
		patternService: patternService,
	}
}

func (s *AIInsightService) GetAIInsights(ctx context.Context) (*models.AIBehavioralInsights, error) {
	// 1. Get recent 20 decisions
	decisions, err := s.repo.GetRecentHistory(ctx, 20, 0)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch history: %w", err)
	}

	// 2. Get pattern analysis
	analysis, err := s.patternService.GetPatternAnalysis(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch patterns: %w", err)
	}

	// 3. Prepare prompt for LLM
	var decisionTexts []string
	for _, d := range decisions {
		decisionTexts = append(decisionTexts, fmt.Sprintf("- Impulse: %s, Score: %d, Category: %s", d.Impulse, d.DecisionScore, d.Category))
	}

	prompt := fmt.Sprintf(
		"As a behavioral psychologist and financial coach, analyze the user's recent impulse decisions and detected patterns.\n\n"+
			"Recent Decisions:\n%s\n\n"+
			"Detected Patterns:\n- Top Categories: %+v\n- High Risk Times: %s\n- Risk Score: %d/100\n\n"+
			"Please respond with a JSON object in this format:\n"+
			"{\n  \"insight_summary\": \"A short analysis of the user behavior\",\n  \"behavioral_risks\": [\"Risk 1\", \"Risk 2\"],\n  \"recommendations\": [\"Tip 1\", \"Tip 2\"]\n}",
		strings.Join(decisionTexts, "\n"),
		analysis.TopCategories,
		strings.Join(analysis.HighRiskTimes, ", "),
		analysis.RiskScore,
	)

	// Note: We need a raw text generation or a structured response from LLM.
	// For this foundation, we'll prompt the existing GenerateReflection or add a new method.
	// Let's add GenerateBehavioralInsights to llm module.
	return s.llmClient.GenerateBehavioralInsights(ctx, prompt)
}
