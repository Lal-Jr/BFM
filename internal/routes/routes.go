package routes

import (
	"bfm/internal/handlers"
	"bfm/internal/llm"
	"bfm/internal/services"

	"github.com/gin-gonic/gin"
)

// SetupRouter initializes the Gin router and sets up the routes
func SetupRouter() *gin.Engine {
	// Gin default includes logger and recovery middleware
	r := gin.Default()

	// Initialize dependencies
	llmClient := llm.NewClient()
	impulseService := services.NewImpulseService(llmClient)
	impulseHandler := handlers.NewImpulseHandler(impulseService)

	// Define routes
	r.POST("/impulse", impulseHandler.HandleProcessImpulse)

	// API Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "UP"})
	})

	return r
}
