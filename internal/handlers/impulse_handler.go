package handlers

import (
	"net/http"

	"bfm/internal/models"
	"bfm/internal/services"

	"github.com/gin-gonic/gin"
)

type ImpulseHandler struct {
	service *services.ImpulseService
}

func NewImpulseHandler(service *services.ImpulseService) *ImpulseHandler {
	return &ImpulseHandler{service: service}
}

func (h *ImpulseHandler) HandleProcessImpulse(c *gin.Context) {
	var req models.ImpulseRequest
	
	// JSON Validation
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request format", "details": err.Error()})
		return
	}

	resp, err := h.service.ProcessImpulse(c.Request.Context(), req)
	if err != nil {
		// Log errors internally structured logic if needed
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process impulse", "details": err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}
