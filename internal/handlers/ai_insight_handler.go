package handlers

import (
	"net/http"

	"bfm/internal/insights"

	"github.com/gin-gonic/gin"
)

type AIInsightHandler struct {
	service *insights.AIInsightService
}

func NewAIInsightHandler(service *insights.AIInsightService) *AIInsightHandler {
	return &AIInsightHandler{service: service}
}

func (h *AIInsightHandler) HandleGetAIInsights(c *gin.Context) {
	insights, err := h.service.GetAIInsights(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate AI insights", "details": err.Error()})
		return
	}

	c.JSON(http.StatusOK, insights)
}
