# Placeholder Dockerfile for the Angular app testbed.
# TODO: Replace with a proper multi-stage Angular build once the real app exists:
#   Stage 1 — build: node:20-alpine  →  npm ci && ng build --configuration production
#   Stage 2 — serve: nginx:alpine    →  copy dist/ and nginx.conf

FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY server.js ./
EXPOSE 4200
CMD ["node", "server.js"]
