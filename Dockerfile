# Stage dependencies: 01
FROM node:22-alpine AS deps
WORKDIR /opt/app
COPY package*.json ./
RUN npm ci

# Stage develop: 02:1
FROM node:22-alpine AS dev
WORKDIR /opt/app
COPY . .
COPY --from=deps /opt/app/node_modules ./node_modules
RUN npx prisma contract emit
ENV PORT=4321
ENV HOSTNAME=127.0.0.1
ENV NODE_ENV=development
CMD ["npm", "run", "dev"]

# Stage building: 02:2
FROM node:22-alpine AS build
WORKDIR /opt/app
COPY --from=deps /opt/app/node_modules ./node_modules
COPY . .
RUN npx prisma contract emit
RUN npm run build

# Stage production dependencies: 03
FROM node:22-alpine AS prod-deps
WORKDIR /opt/app
COPY package*.json ./
RUN npm ci --omit=dev --omit=peer && npm cache clean --force

# Stage running: 04
FROM node:22-alpine AS run
WORKDIR /opt/app

ENV NODE_ENV=production
ENV HOSTNAME=127.0.0.1
ENV PORT=4321

COPY --from=build /opt/app/dist ./dist
COPY --from=prod-deps /opt/app/node_modules ./node_modules

EXPOSE 4321
CMD ["node", "dist/server.mjs"]

