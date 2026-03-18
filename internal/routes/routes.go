package routes

import (
	"bfm/internal/handlers"
	"bfm/internal/insights"
	"bfm/internal/llm"
	"bfm/internal/patterns"
	"bfm/internal/repository"
	"bfm/internal/services"
	"database/sql"

	"github.com/gin-gonic/gin"
)

// SetupRouter initializes the Gin router and sets up the routes
func SetupRouter(dbConn *sql.DB) *gin.Engine {
	// Gin default includes logger and recovery middleware
	r := gin.Default()

	// Initialize dependencies
	llmClient := llm.NewClient()
	decisionRepo := repository.NewPostgresDecisionRepo(dbConn)
	
	patternService := patterns.NewPatternService(decisionRepo)
	patternHandler := handlers.NewPatternHandler(patternService)

	aiInsightService := insights.NewAIInsightService(llmClient, decisionRepo, patternService)
	aiInsightHandler := handlers.NewAIInsightHandler(aiInsightService)

	impulseService := services.NewImpulseService(llmClient, decisionRepo, patternService)
	impulseHandler := handlers.NewImpulseHandler(impulseService)

	insightsService := insights.NewInsightsService(decisionRepo)
	insightsHandler := handlers.NewInsightsHandler(insightsService)

	pendingHandler := handlers.NewPendingHandler(decisionRepo)

	bfmService := services.NewBFMService(llmClient, decisionRepo, patternService)
	bfmHandler := handlers.NewBFMHandler(bfmService)

	// Define routes
	r.POST("/impulse", impulseHandler.HandleProcessImpulse) // Deprecated mostly
	r.POST("/bfm/chat", bfmHandler.HandleChat)
	r.GET("/history", insightsHandler.HandleGetHistory)
	r.GET("/insights", insightsHandler.HandleGetAnalytics)
	r.GET("/patterns", patternHandler.HandleGetPatterns)
	r.GET("/ai-insights", aiInsightHandler.HandleGetAIInsights)
	r.GET("/pending-decisions", pendingHandler.HandleGetPending)
	r.POST("/reconsider/:id", pendingHandler.HandleReconsider)

	// API Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "UP"})
	})

	return r
}
