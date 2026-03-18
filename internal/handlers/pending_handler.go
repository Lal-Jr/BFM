package handlers

import (
	"net/http"

	"bfm/internal/repository"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type PendingHandler struct {
	repo repository.DecisionRepository
}

func NewPendingHandler(repo repository.DecisionRepository) *PendingHandler {
	return &PendingHandler{repo: repo}
}

func (h *PendingHandler) HandleGetPending(c *gin.Context) {
	decisions, err := h.repo.GetPendingDecisions(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch pending decisions", "details": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"pending": decisions})
}

func (h *PendingHandler) HandleReconsider(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid decision ID"})
		return
	}

	err = h.repo.UpdateStatus(c.Request.Context(), id, "completed")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update decision status"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Decision reconsidered and completed"})
}
