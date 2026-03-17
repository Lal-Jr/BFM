package handlers

import (
	"net/http"

	"bfm/internal/insights"

	"github.com/gin-gonic/gin"
)

type InsightsHandler struct {
	service *insights.InsightsService
}

func NewInsightsHandler(service *insights.InsightsService) *InsightsHandler {
	return &InsightsHandler{service: service}
}

func (h *InsightsHandler) HandleGetHistory(c *gin.Context) {
	// Standard limit of 20 as requested
	decisions, err := h.service.GetHistory(c.Request.Context(), 20)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch history", "details": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"history": decisions})
}

func (h *InsightsHandler) HandleGetAnalytics(c *gin.Context) {
	analytics, err := h.service.GetAnalytics(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch insights", "details": err.Error()})
		return
	}

	c.JSON(http.StatusOK, analytics)
}
