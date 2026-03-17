package routes

import (
	"bfm/internal/handlers"
	"bfm/internal/insights"
	"bfm/internal/llm"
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
	
	impulseService := services.NewImpulseService(llmClient, decisionRepo)
	impulseHandler := handlers.NewImpulseHandler(impulseService)

	insightsService := insights.NewInsightsService(decisionRepo)
	insightsHandler := handlers.NewInsightsHandler(insightsService)

	// Define routes
	r.POST("/impulse", impulseHandler.HandleProcessImpulse)
	r.GET("/history", insightsHandler.HandleGetHistory)
	r.GET("/insights", insightsHandler.HandleGetAnalytics)

	// API Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "UP"})
	})

	return r
}
