package patterns

import (
	"context"
	"fmt"
	"sort"
	"time"

	"bfm/internal/models"
	"bfm/internal/repository"
)

type PatternService struct {
	repo repository.DecisionRepository
}

func NewPatternService(repo repository.DecisionRepository) *PatternService {
	return &PatternService{repo: repo}
}

func (s *PatternService) GetPatternAnalysis(ctx context.Context) (*models.PatternAnalysis, error) {
	// Fetch last 100 decisions for a robust pattern analysis
	decisions, err := s.repo.GetHistoryForAnalysis(ctx, 100)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch history for patterns: %w", err)
	}

	if len(decisions) == 0 {
		return &models.PatternAnalysis{RiskScore: 0}, nil
	}

	analysis := &models.PatternAnalysis{}

	// 1. Analyze Top Categories
	catMap := make(map[string]int)
	for _, d := range decisions {
		catMap[d.Category]++
	}
	var catCounts []models.CategoryCount
	for cat, count := range catMap {
		catCounts = append(catCounts, models.CategoryCount{Category: cat, Count: count})
	}
	sort.Slice(catCounts, func(i, j int) bool {
		return catCounts[i].Count > catCounts[j].Count
	})
	if len(catCounts) > 5 {
		analysis.TopCategories = catCounts[:5]
	} else {
		analysis.TopCategories = catCounts
	}

	// 2. High Risk Times (clusters of impulsive decisions by hour)
	hourClusters := make(map[int]int)
	for _, d := range decisions {
		if d.DecisionScore < 50 {
			hourClusters[d.ImpulseTime.Hour()]++
		}
	}
	for hr, count := range hourClusters {
		if count > 2 { // Simple threshold for "risk" cluster
			analysis.HighRiskTimes = append(analysis.HighRiskTimes, fmt.Sprintf("%02d:00", hr))
		}
	}

	// 3. Repeat Triggers (same category within short window)
	// Simple logic: if > 3 same category within 12 hours
	for _, cat := range analysis.TopCategories {
		count := 0
		recent := time.Now().Add(-24 * time.Hour)
		for _, d := range decisions {
			if d.Category == cat.Category && d.ImpulseTime.After(recent) {
				count++
			}
		}
		if count >= 3 {
			analysis.RepeatImpulsePatterns = append(analysis.RepeatImpulsePatterns, fmt.Sprintf("Multiple %s impulses in last 24h", cat.Category))
		}
	}

	// 4. Risk Score calculation
	// Formula: (impulsive_ratio * 40) + (low_score_cluster * 30) + (repeat_trigger_penalty * 30)
	impulsiveCount := 0
	for _, d := range decisions {
		if d.DecisionScore < 50 {
			impulsiveCount++
		}
	}
	ratio := float64(impulsiveCount) / float64(len(decisions))
	
	score := int(ratio * 60) // Base frequency score
	if len(analysis.HighRiskTimes) > 0 {
		score += 20
	}
	if len(analysis.RepeatImpulsePatterns) > 0 {
		score += 20
	}
	if score > 100 {
		score = 100
	}
	analysis.RiskScore = score

	return analysis, nil
}
