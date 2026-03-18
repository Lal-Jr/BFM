package handlers

import (
	"net/http"

	"bfm/internal/patterns"

	"github.com/gin-gonic/gin"
)

type PatternHandler struct {
	service *patterns.PatternService
}

func NewPatternHandler(service *patterns.PatternService) *PatternHandler {
	return &PatternHandler{service: service}
}

func (h *PatternHandler) HandleGetPatterns(c *gin.Context) {
	analysis, err := h.service.GetPatternAnalysis(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to analyze patterns", "details": err.Error()})
		return
	}

	c.JSON(http.StatusOK, analysis)
}
