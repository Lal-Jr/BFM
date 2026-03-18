package decision_engine

import (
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

// CalculateDynamicScore evaluates the decision with dynamic penalties/bonuses
func CalculateDynamicScore(baseScore int, riskScore int) (int, string) {
	// final_score = base_score - risk_penalty + consistency_bonus
	
	// Risk penalty: subtract up to 20 points based on high risk score
	riskPenalty := (riskScore / 5) 
	
	// Consistency bonus: add 10 points if risk score is very low
	consistencyBonus := 0
	if riskScore < 20 {
		consistencyBonus = 10
	}

	finalScore := baseScore - riskPenalty + consistencyBonus
	if finalScore > 100 {
		finalScore = 100
	}
	if finalScore < 0 {
		finalScore = 0
	}

	var recommendation string
	if finalScore >= 80 {
		recommendation = "Buy"
	} else if finalScore >= 60 {
		recommendation = "Wait 24 hours"
	} else if finalScore >= 40 {
		recommendation = "Wait 7 days"
	} else {
		recommendation = "Avoid purchase"
	}

	return finalScore, recommendation
}

// GetDelayDuration returns a duration based on the score
func GetDelayDuration(score int) time.Duration {
	if score < 40 {
		return 7 * 24 * time.Hour
	} else if score < 60 {
		return 3 * 24 * time.Hour
	} else if score < 80 {
		return 24 * time.Hour
	}
	return 0
}
