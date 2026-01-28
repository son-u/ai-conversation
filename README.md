# AI Conversation & Sales Intelligence Platform

![AI CRM Dashboard](docs/assets/ai-crm.gif)

An AI-powered CRM system that analyzes customer conversations, provides real-time agent assistance, and delivers sales intelligence.

## Features

### Core Modules
- **AI Conversation Intelligence**: Real-time intent detection, sentiment analysis
- **AI Reply Assistance**: Smart reply suggestions with confidence scoring
- **Customer Management**: Profile tracking and conversation history

### Tech Stack
- **Frontend**: React + Vite + TailwindCSS + Shadcn/ui
- **Backend**: Node.js + Express + Socket.io
- **AI Service**: Python + FastAPI + HuggingFace Transformers
- **Database**: MongoDB + Redis + ChromaDB
- **AI Models**: Ollama (local LLMs) + HuggingFace

## Prerequisites

- Node.js 20+
- Python 3.10+
- Docker Desktop
- Ollama

## Quick Setup

```bash
# 1. Install Ollama and pull models
curl -fsSL https://ollama.ai/install.sh | sh
ollama pull llama3.2
ollama pull mistral

# 2. Start databases
docker-compose up -d

# 3. Setup & start AI service
cd ai-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 4. Setup & start backend
cd ../backend
npm install
npm run dev

# 5. Setup & start frontend
cd ../frontend
npm install
npm run dev
```

## Access

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- AI Service: http://localhost:8000
- Ollama: http://localhost:11434

## Project Structure

```
ai-conversation/
├── frontend/          # React application
├── backend/           # Node.js API server
├── ai-service/        # Python AI/ML service
├── docker-compose.yml # Database services
└── README.md
```

## License

MIT
