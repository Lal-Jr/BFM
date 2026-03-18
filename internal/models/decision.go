package models

import (
	"time"

	"github.com/google/uuid"
)

// Decision represents a single impulse event stored in the database.
type Decision struct {
	ID              uuid.UUID  `json:"id"`
	Impulse         string     `json:"impulse"`
	Category        string     `json:"category"`
	DecisionScore   int        `json:"decision_score"`
	Recommendation  string     `json:"recommendation"`
	Status          string     `json:"status"`
	ReconsiderAfter *time.Time `json:"reconsider_after,omitempty"`
	ImpulseTime     time.Time  `json:"impulse_time"`
	CreatedAt       time.Time  `json:"created_at"`
}

// Insights represents the aggregated analytical view of the user's history
type Insights struct {
	TotalDecisions      int     `json:"total_decisions"`
	ImpulsivePercentage float64 `json:"impulsive_percentage"`
	TopCategory         string  `json:"top_category"`
	AverageScore        float64 `json:"avg_score"`
}
