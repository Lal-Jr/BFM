package services

import (
	"context"
	"log"

	"bfm/internal/decision_engine"
	"bfm/internal/llm"
	"bfm/internal/models"
)

type ImpulseService struct {
	llmClient *llm.Client
}

func NewImpulseService(llmClient *llm.Client) *ImpulseService {
	return &ImpulseService{llmClient: llmClient}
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

	return &models.ImpulseResponse{
		Impulse:             req.Impulse,
		Category:            category,
		ReflectionQuestions: questions,
		AIReflection:        aiReflection,
		DecisionScore:       score,
		Recommendation:      recommendation,
	}, nil
}
