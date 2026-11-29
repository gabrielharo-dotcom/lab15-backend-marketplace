FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY scripts ./scripts
COPY sql ./sql
ENV NODE_ENV=production
USER node
ENTRYPOINT ["/bin/sh", "-ec"]
CMD ["node --version && node scripts/seed.js && exec node src/server.js"]
