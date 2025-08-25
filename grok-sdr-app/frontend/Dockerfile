FROM node:18-alpine
WORKDIR /app

COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund

COPY frontend/. .

RUN node -e "require('fs').accessSync('node_modules/vite')"

EXPOSE 5173
ENV HOST=0.0.0.0
CMD ["npm","run","dev","--","--host"]
