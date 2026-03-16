package models

// ImpulseRequest represents the incoming user request.
type ImpulseRequest struct {
	Impulse string `json:"impulse" binding:"required"`
}

// ImpulseResponse represents the final structured response from the API.
type ImpulseResponse struct {
	Impulse             string   `json:"impulse"`
	Category            string   `json:"category"`
	ReflectionQuestions []string `json:"reflection_questions"`
	AIReflection        string   `json:"ai_reflection"`
	DecisionScore       int      `json:"decision_score"`
	Recommendation      string   `json:"recommendation"`
}
