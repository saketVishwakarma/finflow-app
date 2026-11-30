# Build / Dependency Stage
FROM node:20-alpine AS builder
WORKDIR /app

# Install native compilation dependencies for packages like bcrypt
RUN apk add --no-cache python3 make g++

# Copy both package.json and package-lock.json
COPY package*.json ./

# Use modern npm flags with fallback to npm install if lockfile is out of sync
RUN npm ci --omit=dev || npm install --omit=dev

# Production Runtime
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

# Copy built node_modules and code
COPY --from=builder /app/node_modules ./node_modules
COPY . .

USER node
EXPOSE 5000
CMD ["node", "server.js"]