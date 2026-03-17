package services

import (
	"context"
	"log"

	"bfm/internal/decision_engine"
	"bfm/internal/llm"
	"bfm/internal/models"
	"bfm/internal/repository"
)

type ImpulseService struct {
	llmClient *llm.Client
	repo      repository.DecisionRepository
}

func NewImpulseService(llmClient *llm.Client, repo repository.DecisionRepository) *ImpulseService {
	return &ImpulseService{llmClient: llmClient, repo: repo}
}
func (s *ImpulseService) ProcessImpulse(ctx context.Context, req models.ImpulseRequest) (*models.ImpulseResponse, error) {
	category := decision_engine.ClassifyImpulse(req.Impulse)
	questions := decision_engine.GenerateQuestions(category)
	score, recommendation := decision_engine.CalculateScore(req.Impulse)

	// Call LLM for reflection
	aiReflection, err := s.llmClient.GenerateReflection(ctx, req.Impulse, questions)
	if err != nil {
		log.Printf("LLM generation failed, providing fallback reflection: %v\n", err)
		aiReflection = "It seems you are considering a decision right now. Take a moment to review the reflection questions and reconsider if this truly aligns with your long-term goals."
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
		Impulse:        req.Impulse,
		Category:       category,
		DecisionScore:  score,
		Recommendation: recommendation,
	}
	if err := s.repo.Create(ctx, dbModel); err != nil {
		log.Printf("Warning: Failed to persist decision to DB: %v\n", err)
	}

	return decisionResult, nil
}
