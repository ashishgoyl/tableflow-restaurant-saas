# Production Multi-Stage Dockerfile for TableFlow Restaurant SaaS
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package.json and client package.json
COPY package.json ./
COPY client/package*.json ./client/

# Install client dependencies and build
RUN npm install --prefix client
COPY client ./client
RUN npm run build --prefix client

# Production runtime stage
FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5001
ENV HOST=0.0.0.0

# Copy root and server manifests
COPY package.json ./
COPY server/package*.json ./server/

# Install server production dependencies
RUN npm install --prefix server --production

# Copy server code and built client bundle
COPY server ./server
COPY --from=builder /app/client/dist ./client/dist

# Expose port
EXPOSE 5001

# Start production server
CMD ["node", "server/src/server.js"]
