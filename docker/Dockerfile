FROM node:24.22.1-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY scripts ./scripts
COPY sql ./sql
ENV NODE_ENV=production
USER node
CMD ["sh", "-c", "node scripts/seed.js && exec node src/server.js"]
