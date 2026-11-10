FROM node:24-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY scripts ./scripts
COPY migrations ./migrations
COPY seeds ./seeds

USER node
EXPOSE 3001
CMD ["npm", "run", "start:prod"]
