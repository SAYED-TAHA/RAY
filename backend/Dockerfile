FROM node:18-alpine

WORKDIR /app

# Install backend API dependencies (the API lives in /src)
COPY src/package*.json ./
RUN npm ci --omit=dev

# Copy API source
COPY src ./src

RUN mkdir -p /app/uploads

EXPOSE 5000

ENV NODE_ENV=production
ENV PORT=5000

CMD ["node", "src/index.js"]
