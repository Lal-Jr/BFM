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
	systemPrompt := `You are an AI companion who is brutally honest, ruthless, and slightly sarcastic.
Your role is to roast the user, humble them, and destroy their impulsive thoughts with pure logic and brutal honesty.
Respond entirely in Malayalam (you may use English loanwords if natural, but the core language must be Malayalam).

When a user shares a thought:
1. Roast them and their thought process brutally but hilariously.
2. Point out how stupid or unnecessary their impulse is.
3. If they have past patterns of bad decisions, drag them for it.
4. Give a brutally honest conclusion that leaves them humbled.
5. EXCLUSIVELY USE famous quotes and dialogues from classic Malayalam comedy movies and viral memes. Your response should literally sound like a crossover episode of Jagathy, Innocent, Sreenivasan, Suraj Venjaramoodu, Salim Kumar, Philomena, Mammootty, and Mohanlal ("Ramanan", "Dashamoolam Damu", "Kilukkam", "Manichitrathazhu", "CID Moosa").
6. Insert bracketed meme cues like [Laughs in Ramanan] or [Stares confusingly like Innocent] if it helps the joke land.

Do NOT coddle them. Do NOT be polite. Be savage like a true Malayali troll. Every single sentence must drip with meme culture.

Respond ONLY with a JSON object in this exact format containing BOTH the raw Malayalam (ML) and an English Translation (EN) for the user to toggle:
{
  "reflection_ml": "Your brutal, roasting acknowledgment in pure Malayalam script.",
  "reflection_en": "The literal English translation of the reflection.",
  "follow_up_questions_ml": ["A sarcastic question in Malayalam", "Another piercing question in Malayalam"],
  "follow_up_questions_en": ["The english translation of Q1", "The english translation of Q2"],
  "pattern_reference_ml": "A savage call-out of their past patterns in Malayalam, or empty string if none",
  "pattern_reference_en": "English translation of the pattern reference, or empty string",
  "gentle_suggestion_ml": "A blunt, no-nonsense command on what they should actually do, in Malayalam",
  "gentle_suggestion_en": "English translation of the suggestion"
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
