package insights

import (
	"context"

	"bfm/internal/models"
	"bfm/internal/repository"
)

type InsightsService struct {
	repo repository.DecisionRepository
}

func NewInsightsService(repo repository.DecisionRepository) *InsightsService {
	return &InsightsService{repo: repo}
}

func (s *InsightsService) GetHistory(ctx context.Context, limit int) ([]*models.Decision, error) {
	return s.repo.GetRecentHistory(ctx, limit, 0)
}

func (s *InsightsService) GetAnalytics(ctx context.Context) (*models.Insights, error) {
	return s.repo.GetInsights(ctx)
}
