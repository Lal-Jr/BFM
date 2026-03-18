package llm

import (
	"context"
	"encoding/json"
	"fmt"
	"os"
	"strings"

	"bfm/internal/models"

	"github.com/sashabaranov/go-openai"
)

// Client wraps the OpenAI API client
type Client struct {
	api *openai.Client
}

// NewClient initializes a new LLM client using the provided API key inside environment variable.
func NewClient() *Client {
	apiKey := os.Getenv("OPENAI_API_KEY")
	if apiKey == "" {
		// Just a fallback or handled gracefully by missing auth later
		fmt.Println("WARNING: OPENAI_API_KEY is not set.")
	}
	client := openai.NewClient(apiKey)
	return &Client{
		api: client,
	}
}

// GenerateReflection asks the LLM to provide a conversational reflection
// based on the user's impulse and the generated reflection questions.
func (c *Client) GenerateReflection(ctx context.Context, impulse string, questions []string) (string, error) {
	prompt := fmt.Sprintf(
		"You are a supportive, empathetic financial and life coach assistant called Buy Filter Machine (BFM).\n"+
			"The user has an impulse: \"%s\".\n\n"+
			"I have generated these reflection questions for them:\n- %s\n\n"+
			"Please provide a conversational reflection (1-2 paragraphs) talking to the user. "+
			"Guide them to think carefully before acting on this impulse. Be empathetic, not judgey.",
		impulse,
		strings.Join(questions, "\n- "),
	)

	req := openai.ChatCompletionRequest{
		Model: openai.GPT3Dot5Turbo,
		Messages: []openai.ChatCompletionMessage{
			{
				Role:    openai.ChatMessageRoleSystem,
				Content: "You are an AI assistant designed to help people avoid impulsive decisions.",
			},
			{
				Role:    openai.ChatMessageRoleUser,
				Content: prompt,
			},
		},
	}

	resp, err := c.api.CreateChatCompletion(ctx, req)
	if err != nil {
		return "", fmt.Errorf("failed to generate reflection: %w", err)
	}

	if len(resp.Choices) > 0 {
		return resp.Choices[0].Message.Content, nil
	}

	return "", fmt.Errorf("empty response from LLM")
}

// GenerateBehavioralInsights asks the LLM to provide a structured JSON of insights
func (c *Client) GenerateBehavioralInsights(ctx context.Context, prompt string) (*models.AIBehavioralInsights, error) {
	req := openai.ChatCompletionRequest{
		Model: openai.GPT3Dot5Turbo,
		Messages: []openai.ChatCompletionMessage{
			{
				Role:    openai.ChatMessageRoleSystem,
				Content: "You are an expert behavioral analysis AI that output JSON responses only.",
			},
			{
				Role:    openai.ChatMessageRoleUser,
				Content: prompt,
			},
		},
	}

	resp, err := c.api.CreateChatCompletion(ctx, req)
	if err != nil {
		return nil, fmt.Errorf("failed to generate insights: %w", err)
	}

	if len(resp.Choices) > 0 {
		var insights models.AIBehavioralInsights
		if err := json.Unmarshal([]byte(resp.Choices[0].Message.Content), &insights); err != nil {
			return nil, fmt.Errorf("failed to parse AI insights JSON: %w", err)
		}
		return &insights, nil
	}

	return nil, fmt.Errorf("empty response from LLM")
}

// GenerateConversationalReflection handles the "Brother From Another Mother" persona
func (c *Client) GenerateConversationalReflection(ctx context.Context, memoryContext, patternContext, message string) (*models.ChatResponse, error) {
	systemPrompt := `You are BFM (Brother From Another Mother), a calm, thoughtful AI companion.
Your role is to help users think clearly, not to tell them what to do.

When a user shares a thought:
1. Acknowledge briefly and empathetically.
2. Ask 2-4 reflective questions.
3. Help them slow down impulsive thinking.
4. If applicable, reference past patterns gently.
5. Provide a gentle, non-authoritative suggestion.

Avoid commanding language, judgment, or giving direct instructions.
Tone must be calm, grounded, thoughtful, and slightly conversational but not overly casual.

Respond ONLY with a JSON object in this exact format:
{
  "reflection": "Your empathetic and brief acknowledgment",
  "follow_up_questions": ["Question 1", "Question 2"],
  "pattern_reference": "Subtle hint referencing patterns, or empty string if none apply",
  "gentle_suggestion": "Your non-authoritative suggestion"
}`

	userPrompt := fmt.Sprintf("Recent History Context:\n%s\n\nActive Patterns:\n%s\n\nUser's Current Message:\n\"%s\"", memoryContext, patternContext, message)

	req := openai.ChatCompletionRequest{
		Model: openai.GPT3Dot5Turbo,
		Messages: []openai.ChatCompletionMessage{
			{
				Role:    openai.ChatMessageRoleSystem,
				Content: systemPrompt,
			},
			{
				Role:    openai.ChatMessageRoleUser,
				Content: userPrompt,
			},
		},
	}

	resp, err := c.api.CreateChatCompletion(ctx, req)
	if err != nil {
		return nil, fmt.Errorf("failed to generate conversation: %w", err)
	}

	if len(resp.Choices) > 0 {
		var chatResp models.ChatResponse
		if err := json.Unmarshal([]byte(resp.Choices[0].Message.Content), &chatResp); err != nil {
			return nil, fmt.Errorf("failed to parse chat response JSON: %w", err)
		}
		return &chatResp, nil
	}

	return nil, fmt.Errorf("empty response from LLM")
}
