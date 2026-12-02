# ============================
# 1️⃣ Build Stage
# ============================
FROM node:22-alpine AS builder
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copiar archivos de configuración de dependencias
COPY package.json package-lock.json* ./
RUN npm ci

# Copiar el resto del código y compilar
COPY . .

# URL del backend (se usa en el build para los rewrites de /api)
ARG API_URL=http://172.20.20.3:8001
ENV API_URL=$API_URL

# Desactivar telemetría durante el build
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ============================
# 2️⃣ Runtime Stage
# ============================
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3001
# Importante para que el servidor escuche correctamente en contenedores
ENV HOSTNAME="0.0.0.0"
ARG API_URL=http://172.20.20.3:8001
ENV API_URL=$API_URL

# Crear usuario de sistema para no correr como root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar archivos necesarios con los permisos correctos
COPY --from=builder /app/public ./public

# Configurar permisos para la carpeta .next (necesario para cache de imágenes)
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Aprovechar el output standalone (https://nextjs.org/docs/advanced-features/output-file-tracing)
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3001

CMD ["node", "server.js"]