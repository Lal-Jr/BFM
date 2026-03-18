package models

type AIBehavioralInsights struct {
	InsightSummary string   `json:"insight_summary"`
	BehavioralRisks []string `json:"behavioral_risks"`
	Recommendations []string `json:"recommendations"`
}
