package models

type PatternAnalysis struct {
	TopCategories        []CategoryCount `json:"top_categories"`
	HighRiskTimes        []string        `json:"high_risk_times"`
	RepeatImpulsePatterns []string        `json:"repeat_impulse_patterns"`
	RiskScore            int             `json:"risk_score"`
}

type CategoryCount struct {
	Category string `json:"category"`
	Count    int    `json:"count"`
}
