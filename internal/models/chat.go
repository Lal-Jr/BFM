package models

// ChatRequest represents an incoming user thought/message
type ChatRequest struct {
	Message string `json:"message"`
}

// ChatResponse is the structured LLM response functioning as the conversational AI
type ChatResponse struct {
	Reflection         string   `json:"reflection"`
	FollowUpQuestions  []string `json:"follow_up_questions"`
	PatternReference   string   `json:"pattern_reference"`
	GentleSuggestion   string   `json:"gentle_suggestion"`
}
