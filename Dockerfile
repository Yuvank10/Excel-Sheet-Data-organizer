# Multi-stage build: build Vite frontend, then serve with Nginx

# 1) Build stage
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies
COPY frontend/package*.json ./frontend/
COPY package-lock.json ./
RUN cd frontend && npm ci

# Copy source
COPY frontend ./frontend

# Build
RUN cd frontend && npm run build

# 2) Run stage
FROM nginx:1.27-alpine
# Copy built assets
COPY --from=builder /app/frontend/dist /usr/share/nginx/html

# Basic nginx config (gzip on, try_files)
COPY ./nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
