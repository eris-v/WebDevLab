# syntax=docker/dockerfile:1

ARG NODE_VERSION=22.21.0
FROM node:${NODE_VERSION}-alpine

# Use production node environment by default
ENV NODE_ENV=production

WORKDIR /usr/src/app

# Copy package manifests first to leverage Docker layer caching
COPY package.json package-lock.json ./

# Install production dependencies cleanly
RUN npm ci --omit=dev

# Copy application source files with non-root ownership
COPY --chown=node:node . .

# Run the application as a non-root user
USER node

# Document the port the application listens on
EXPOSE 5000

# Run the application
CMD ["node", "server.js"]
