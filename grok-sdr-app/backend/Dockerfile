FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY backend/. .
ENV PORT=8080
EXPOSE 8080
CMD ["node","src/server.js"]
