# ============================================================
# Stage 1: Build (Vite/React frontend)
# ============================================================
FROM node:20-alpine AS build
WORKDIR /app

# ── Build-time environment variables ──────────────────────────────────────────
# Vite replaces import.meta.env.VITE_* at BUILD time (not runtime).
# Pass the ALB URL when building for EKS:
#   docker build --build-arg VITE_API_BASE_URL=http://<ALB_URL> .
# Leave empty for local dev (falls back to localhost ports).
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
# ──────────────────────────────────────────────────────────────────────────────

# Install dependencies first (cached layer)
COPY package.json package-lock.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# ============================================================
# Stage 2: Runtime (nginx to serve static files)
# ============================================================
FROM nginx:1.27-alpine AS runtime

# Remove default nginx page
RUN rm -rf /usr/share/nginx/html/*

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Custom nginx config to handle React SPA routing (history API fallback)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
