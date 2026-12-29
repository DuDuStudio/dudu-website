FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --maxsockets=4
COPY index.html vite.config.js ./
COPY src/ ./src/
COPY public/ ./public/
COPY scripts/prerender.mjs ./scripts/
RUN UV_THREADPOOL_SIZE=4 GOMAXPROCS=4 npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --maxsockets=4
COPY --from=build /app/dist/ ./dist/
COPY server/*.mjs ./server/
COPY public/waitlist-utm.js ./public/waitlist-utm.js
COPY src/gigra/waitlistActionPath.js ./src/gigra/waitlistActionPath.js
USER node
EXPOSE 8080
CMD ["node", "server/index.mjs"]
