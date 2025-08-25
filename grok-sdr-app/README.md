
# Grok-powered SDR (React + Node + MongoDB)

This is a minimal starter skeleton for a **Sales Development Representative (SDR) system** powered by Grok.  
It demonstrates how to integrate Grok into a sales prospecting workflow with lead management, evaluations, and an AI-driven outreach tool.

---

## Features
- **Grok API Integration**  
  `/api/grok/chat` (returns a mocked response if no API key is configured)  
- **Lead Management**  
  MongoDB collections for `leads`, `interactions`, and `evals`  
- **Lightweight Evaluation**  
  Basic checks for message length, personalization, and PII  
- **Frontend**  
  React + Vite app for managing leads and composing AI-driven outreach  
- **Deployment**  
  Dockerfile + docker-compose for reproducible local setup  

---

## Quick Start

```bash
# 1. Clone and unzip the repo
# 2. Setup environment variables
frontend and backend folders use npm install

# (Optional) Add your Grok API key and MongoDB URL to .env
# GROK_API_KEY=your_api_key
# MONGO_URL=mongodb://mongo:27017/grok_sdr

# 3. Start with docker-compose
docker compose up --build
```

### Services
- Frontend: http://localhost:5173  
- Backend: http://localhost:8080  
- MongoDB: `mongodb://localhost:27017/grok_sdr`

---

## API Endpoints

### Health
- `GET /api/health`

### Leads
- `GET    /api/leads`
- `POST   /api/leads`
- `PUT    /api/leads/:id`
- `DELETE /api/leads/:id`

### Interactions
- `GET    /api/interactions?leadId=...`
- `POST   /api/interactions`

### Grok Integration
- `POST   /api/grok/chat`  
  **Body**: `{ "message": "text", "leadId": "optionalId", "persona": "optionalPersona" }`

### Evaluations
- `POST   /api/evals/run`  
  **Body**: `{ "text": "message text", "leadId": "optionalId" }`

---

## Data Models

- **Lead**
  - `name`, `email`, `company`, `title`
  - `score`, `weights (JSON)`, `notes`
  - timestamps

- **Interaction**
  - `leadId`, `role (user|assistant|system)`, `content`
  - timestamps

- **Eval**
  - `leadId`, `dimension`, `score`, `notes`
  - timestamps

---

## Development Notes
- Grok API integration defaults to a **mock response** if no `GROK_API_KEY` is provided.  
- Prompt templates are stored in `backend/prompts/`.  
- Extendable architecture: add more evaluation criteria, scoring logic, and pipeline stages.  
- Suitable for experimentation or as a foundation for a production-grade SDR assistant.  
