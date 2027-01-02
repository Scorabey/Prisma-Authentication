# Stage dependencies: 01
FROM node:22-alpine AS deps
WORKDIR /opt/app
COPY package*.json ./
RUN npm ci

# Stage develop: 02:1
FROM node:22-alpine AS dev
WORKDIR /opt/app
COPY --chown=1000:1000 . .
COPY --from=deps /opt/app/node_modules ./node_modules

ENV PORT=4321
ENV HOSTNAME=0.0.0.0
ENV NODE_ENV=development

EXPOSE 4321
RUN chown 1000:1000 /opt/app
USER 1000:1000
RUN DATABASE_URL="postgresql://build:build@localhost:5432/db" npx prisma contract emit
CMD ["npm", "run", "dev"]

# Stage building: 02:2
FROM node:22-alpine AS build
WORKDIR /opt/app
COPY --from=deps /opt/app/node_modules ./node_modules
COPY . .
RUN DATABASE_URL="postgresql://build:build@localhost:5432/db" npx prisma contract emit && npm run build

# Stage production dependencies: 03
FROM node:22-alpine AS prod-deps
WORKDIR /opt/app
COPY package*.json ./
RUN npm ci --omit=dev --omit=peer && npm cache clean --force

# Stage test: 04
FROM node:22-alpine AS test
WORKDIR /opt/app
RUN chown 1000:1000 /opt/app
USER 1000:1000
COPY --chown=1000:1000 package*.json ./
RUN npm ci
COPY --chown=1000:1000 . .
RUN DATABASE_URL="postgresql://build:build@localhost:5432/db" npx prisma contract emit

# Stage running: 05
FROM node:22-alpine AS prod
WORKDIR /opt/app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=4321

COPY --from=build /opt/app/dist ./dist
COPY --from=prod-deps /opt/app/node_modules ./node_modules

EXPOSE 4321
USER 1000:1000
CMD ["node", "dist/server.mjs"]
