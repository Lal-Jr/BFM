# ഞാൻ എല്ലാം പച്ചയ്ക്ക് പറയാം (Njn Elaam Pachak Paryaam)

**The brutally honest, roasting Malayalam AI sibling.**

“Njn Elaam Pachak Paryaam” (I will tell the real truth) is a conversational AI companion designed to mock, roast, and humble you out of making terrible impulsive decisions. Powered by a rich diet of iconic South Indian meme culture and classic Mollywood dialogues, this isn't just a basic chatbot; it’s your unapologetically loud Malayali sibling screaming at you to save your money.

![The Reality Check Vibe](frontend/public/bg.png)

## What it does

Instead of giving you a gentle "Is this a good idea?" response, this app feeds your latest impulsive thought to an LLM running a strict set of rules:
- **No politeness.** It is explicitly instructed to be savage.
- **Pure Malayalam Mockery.** It responds entirely in Malayalam, heavily utilizing dialogues from comedy legends like Jagathy Sreekumar, Suraj Venjaramoodu, Salim Kumar, Innocent, Mohanlal, and Mammootty.
- **Bilingual Support.** Don't read Malayalam fast enough? Hit the `Translate (EN)` toggle at the top to instantly view the direct English translation of the AI's roasting.
- **Constant Memory & Pattern Recognition.** Under the hood, a Go web-backend stores all of your past mistakes in PostgreSQL and exposes them to the LLM. If you regularly buy stupid things, the AI will *drag* you for it based on your historical patterns.

## The Tech Stack

This project originally started as a strict, clean decision-engine called "Buy Filter Machine (BFM)" before mutating into this unhinged Malayalam meme companion. 

### Backend (Go + Gin)
- **Gin Framework**: Exposes REST APIs to process impulses and serve insights.
- **PostgreSQL Database**: Persists your entire conversation and decision history for historical roasting.
- **OpenAI Integration**: The `go-openai` library strictly instructs GPT models to channel Ramanan, Dashamoolam Damu, and other Mollywood icons while delivering structured JSON output.
- **Behavioral Intelligence**: Advanced pattern-detection services monitor your impulse behavior to detect high-risk spending times and favorite wasteful categories.

### Frontend (Next.js + TailwindCSS)
- **Next.js 15 (App Router)**: Powerful full-stack React framework.
- **Vibrant Sarcastic UI**: A chaotic 90s meme-page aesthetic featuring deep cyan, hot pink, and vivid rose styling with sharp black dropshadows.
- **State Management**: Fluidly changes from pure Malayalam mode to full bilingual English fallback with a single state toggle.
- **Framer Motion**: Smooth entry animations so you can watch getting roasted in real-time.

---

## 🚀 Running It Locally

### 1. Backend Setup (Go)
```bash
# Navigate to the root directory
cd bfm

# Initialize dependencies
go mod tidy

# Set up environment variables
export DATABASE_URL="postgres://user:password@localhost:5432/bfm_db?sslmode=disable"
export OPENAI_API_KEY="sk-your-openai-key"

# Run the Go Server
go run cmd/server/main.go
```
*The server will boot up and start listening on `localhost:8080`.*

### 2. Frontend Setup (Next.js)
```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```
*The app will be available on `http://localhost:3000`.*

---

## 🎨 Design Vision

Everything from the custom generated Malayalam meme backgrounds to the jagged, brightly-colored Message Bubbles was specifically engineered to induce a sense of chaotic honesty. When you type in "I want to buy a new iPhone," the UI should feel like an immediate reality check before the AI even finishes typing.

The `ReflectionCard` component structures the incoming LLM roast into chunks:
1. **The Brutal Truth (Reflection)**: The raw, no-nonsense acknowledgment.
2. **Subtle Pattern Hint**: Calls out your historical behavior.
3. **Follow-Up Interrogation**: Questions your logic in the most condescending way possible.
4. **The Final Command**: A blunt suggestion to go do something productive instead.

> *"Do not coddle them. Do not be polite. Be savage like a true Malayali troll."* - Core System Prompt
