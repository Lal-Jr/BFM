package decision_engine

import (
	"math/rand"
	"strings"
	"time"
)

// ClassifyImpulse determines the category of the user's impulse.
func ClassifyImpulse(impulse string) string {
	lower := strings.ToLower(impulse)
	if strings.Contains(lower, "buy") || strings.Contains(lower, "purchase") || strings.Contains(lower, "spend") || strings.Contains(lower, "phone") {
		return "purchase"
	} else if strings.Contains(lower, "habit") || strings.Contains(lower, "stop") || strings.Contains(lower, "start") {
		return "habit change"
	} else if strings.Contains(lower, "work") || strings.Contains(lower, "app") || strings.Contains(lower, "tool") {
		return "productivity decision"
	}
	return "lifestyle decision"
}

// GenerateQuestions returns structured reflection questions.
func GenerateQuestions(category string) []string {
	// Standard holistic questions for most impulses
	return []string{
		"Need vs Want: Is this something you truly need right now?",
		"Financial impact: How does this fit into your current budget?",
		"Delay tolerance: Can you wait 48 hours to make this decision?",
		"Existing alternatives: Do you already have something that solves this problem?",
		"Emotional trigger: Are you feeling stressed, bored, or anxious right now?",
	}
}

// CalculateScore evaluates the decision and assigns a score (0-100) and recommendation.
func CalculateScore(impulse string) (int, string) {
	// In a complete system, this would use actual user signals (like budget %, etc.)
	// Here, we provide a basic mock implementation for the foundation.
	rand.Seed(time.Now().UnixNano())
	score := rand.Intn(101) // 0 to 100

	var recommendation string
	if score >= 80 {
		recommendation = "Buy"
	} else if score >= 60 {
		recommendation = "Wait 24 hours"
	} else if score >= 40 {
		recommendation = "Wait 7 days"
	} else {
		recommendation = "Avoid purchase"
	}

	return score, recommendation
}
