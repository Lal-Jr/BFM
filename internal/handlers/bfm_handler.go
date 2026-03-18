package handlers

import (
	"net/http"

	"bfm/internal/models"
	"bfm/internal/services"

	"github.com/gin-gonic/gin"
)

type BFMHandler struct {
	service *services.BFMService
}

func NewBFMHandler(service *services.BFMService) *BFMHandler {
	return &BFMHandler{service: service}
}

func (h *BFMHandler) HandleChat(c *gin.Context) {
	var req models.ChatRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	if req.Message == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Message cannot be empty"})
		return
	}

	resp, err := h.service.ProcessChat(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process chat", "details": err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}
