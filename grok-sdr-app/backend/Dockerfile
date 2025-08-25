
FROM node:18-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --silent || true
COPY src ./src
COPY prompts ./prompts
ENV PORT=8080
EXPOSE 8080
CMD ["node","src/server.js"]
