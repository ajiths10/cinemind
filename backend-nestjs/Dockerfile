# ── Stage 1: Builder ──────────────────────────────────────
FROM node:26-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./

# Install dependencies
RUN npm ci

COPY . .

RUN npm run build


# ── Stage 2: Production ───────────────────────────────────
FROM node:26-alpine AS production

WORKDIR /usr/src/app

# Create non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy only what's needed
COPY --from=builder --chown=appuser:appgroup /usr/src/app/dist ./dist
COPY --from=builder --chown=appuser:appgroup /usr/src/app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appgroup /usr/src/app/package.json ./package.json

# Switch to non-root
USER appuser

EXPOSE 4000

CMD ["node", "dist/main"]
