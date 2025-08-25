
# Grok‑powered SDR (React + Node + MongoDB)

最小可运行骨架，涵盖：
- Grok API 集成 `/api/grok/chat`（无 KEY 时提供 mock）
- 线索管理（MongoDB：leads/interactions/evals）
- 轻量 Eval（长度/个性化/PII 正则）
- React 前端（Lead 列表 + AI 外联）
- Dockerfile + docker-compose

## 运行

```bash
cp backend/.env.example backend/.env   # 可填 GROK_API_KEY/MONGO_URL
docker compose up --build
```

- 前端：http://localhost:5173
- 后端：http://localhost:8080
- MongoDB：mongodb://mongo:27017/grok_sdr (容器内)
```

## API 速览

- `GET    /api/health`
- `GET    /api/leads` | `POST /api/leads` | `PUT /api/leads/:id` | `DELETE /api/leads/:id`
- `GET    /api/interactions?leadId=...` | `POST /api/interactions`
- `POST   /api/grok/chat`  body: `{ message, leadId, persona? }`
- `POST   /api/evals/run`  body: `{ text, leadId }`
