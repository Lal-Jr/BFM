package repository

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"time"

	"bfm/internal/models"

	"github.com/google/uuid"
)

type DecisionRepository interface {
	Create(ctx context.Context, decision *models.Decision) error
	GetRecentHistory(ctx context.Context, limit int) ([]*models.Decision, error)
	GetInsights(ctx context.Context) (*models.Insights, error)
}

type postgresDecisionRepo struct {
	db *sql.DB
}

func NewPostgresDecisionRepo(db *sql.DB) DecisionRepository {
	return &postgresDecisionRepo{db: db}
}

func (r *postgresDecisionRepo) Create(ctx context.Context, d *models.Decision) error {
	if r.db == nil {
		log.Println("Database connection is nil. Skipping decision persistence.")
		return nil
	}
	query := `
		INSERT INTO decisions (id, impulse, category, decision_score, recommendation, created_at)
		VALUES ($1, $2, $3, $4, $5, $6)
	`
	
	if d.ID == uuid.Nil {
		d.ID = uuid.New()
	}
	if d.CreatedAt.IsZero() {
		d.CreatedAt = time.Now()
	}

	_, err := r.db.ExecContext(ctx, query, d.ID, d.Impulse, d.Category, d.DecisionScore, d.Recommendation, d.CreatedAt)
	if err != nil {
		return fmt.Errorf("could not insert decision: %w", err)
	}
	return nil
}

func (r *postgresDecisionRepo) GetRecentHistory(ctx context.Context, limit int) ([]*models.Decision, error) {
	if r.db == nil {
		return []*models.Decision{}, nil
	}
	
	query := `
		SELECT id, impulse, category, decision_score, recommendation, created_at
		FROM decisions
		ORDER BY created_at DESC
		LIMIT $1
	`
	rows, err := r.db.QueryContext(ctx, query, limit)
	if err != nil {
		return nil, fmt.Errorf("could not query recent history: %w", err)
	}
	defer rows.Close()

	var decisions []*models.Decision
	for rows.Next() {
		var d models.Decision
		if err := rows.Scan(&d.ID, &d.Impulse, &d.Category, &d.DecisionScore, &d.Recommendation, &d.CreatedAt); err != nil {
			return nil, fmt.Errorf("row scan error: %w", err)
		}
		decisions = append(decisions, &d)
	}
	
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("rows iteration error: %w", err)
	}
	
	return decisions, nil
}

func (r *postgresDecisionRepo) GetInsights(ctx context.Context) (*models.Insights, error) {
	if r.db == nil {
		return &models.Insights{}, nil
	}

	insights := &models.Insights{}

	// Aggregation Query
	query := `
		WITH overall AS (
			SELECT 
				COUNT(*) as total,
				COALESCE(AVG(decision_score), 0) as avg_score,
				SUM(CASE WHEN decision_score < 50 THEN 1 ELSE 0 END) as impulsive_count
			FROM decisions
		),
		top_cat AS (
			SELECT category
			FROM decisions
			GROUP BY category
			ORDER BY COUNT(*) DESC
			LIMIT 1
		)
		SELECT 
			o.total,
			CASE WHEN o.total > 0 THEN (CAST(o.impulsive_count AS FLOAT) / o.total) * 100 ELSE 0 END as impulsive_percentage,
			o.avg_score,
			COALESCE(tc.category, 'None') as top_category
		FROM overall o
		LEFT JOIN top_cat tc ON true
	`

	err := r.db.QueryRowContext(ctx, query).Scan(
		&insights.TotalDecisions,
		&insights.ImpulsivePercentage,
		&insights.AverageScore,
		&insights.TopCategory,
	)

	if err != nil && err != sql.ErrNoRows {
		return nil, fmt.Errorf("could not query insights: %w", err)
	}

	return insights, nil
}
