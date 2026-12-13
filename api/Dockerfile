# harness-api — Node stdlib only, zero dependencies.
# Pin the base image by digest at deploy time, e.g.:
#   docker pull node:24-alpine && docker inspect --format='{{index .RepoDigests 0}}' node:24-alpine
# then replace the tag below with node:24-alpine@sha256:<digest>.
FROM node:24-alpine

ENV NODE_ENV=production

WORKDIR /app

# Copy only what runs. No npm install step: there are no dependencies.
COPY package.json ./
COPY src/ ./src/

# Run as the built-in unprivileged "node" user, never root.
USER node

EXPOSE 8791

# BusyBox wget ships with alpine; no extra packages needed.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8791/v1/health || exit 1

# Read-only-root-fs compatible: the service writes only under TMP_DIR
# (default /tmp/harness-api, provided as tmpfs by compose / PrivateTmp by systemd).
CMD ["node", "src/server.mjs"]
