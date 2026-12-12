FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY server.js schema.sql ./
COPY config ./config
COPY services ./services
USER node
EXPOSE 5000
CMD ["node", "server.js"]
