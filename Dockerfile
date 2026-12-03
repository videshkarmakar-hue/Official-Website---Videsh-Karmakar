# Node host image for the portfolio server (static build + owner management API).
# The persistent disk is mounted at /data; DATA_DIR points at it.
FROM node:22-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0
ENV DATA_DIR=/data

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build:all && npm prune --omit=dev

VOLUME ["/data"]
EXPOSE 3000

CMD ["node", "dist-server/server.js"]
