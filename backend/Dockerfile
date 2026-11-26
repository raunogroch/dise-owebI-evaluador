FROM node:24-bookworm-slim

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# El postinstall genera Prisma Client, por eso el esquema debe existir antes de npm ci.
COPY package.json package-lock.json ./
COPY prisma/schema.prisma prisma/schema.prisma
COPY scripts ./scripts
RUN npm ci

COPY tsconfig.json ./
COPY api ./api
COPY common ./common
COPY database ./database
COPY prisma ./prisma
COPY realtime ./realtime
COPY main.ts app.module.ts ./

RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000

CMD ["sh", "-c", "npm run prisma:push && node dist/main.js"]
