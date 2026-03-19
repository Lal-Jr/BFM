package models

// ChatRequest represents an incoming user thought/message
type ChatRequest struct {
	Message string `json:"message"`
}

// ChatResponse is the structured LLM response functioning as the conversational AI
type ChatResponse struct {
	ReflectionML         string   `json:"reflection_ml"`
	ReflectionEN         string   `json:"reflection_en"`
	FollowUpQuestionsML  []string `json:"follow_up_questions_ml"`
	FollowUpQuestionsEN  []string `json:"follow_up_questions_en"`
	PatternReferenceML   string   `json:"pattern_reference_ml"`
	PatternReferenceEN   string   `json:"pattern_reference_en"`
	GentleSuggestionML   string   `json:"gentle_suggestion_ml"`
	GentleSuggestionEN   string   `json:"gentle_suggestion_en"`
}
