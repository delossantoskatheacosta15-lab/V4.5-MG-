#!/bin/bash

# 1. Asegurarnos de que el script se ejecute desde la carpeta donde está guardado
# Esto evita que busque el Dockerfile en otro lado si lo lanzas desde fuera
cd "$(dirname "$0")"

echo "--------------------------------------------"
echo "🚀 Ejecutando despliegue forzado..."
echo "Carpeta actual: $(pwd)"
echo "--------------------------------------------"

# 2. El comando que confirmaste que funciona (unificado)
# Usamos --no-cache para garantizar que lea tus cambios de código
docker compose build --no-cache && docker compose up -d

# 3. Limpieza de imágenes basura (opcional pero recomendado)
echo "🧹 Limpiando imágenes intermedias..."
docker image prune -f

echo "--------------------------------------------"
echo "✅ ¡Despliegue finalizado!"
echo "--------------------------------------------"

# 4. Ver los logs para confirmar que el servidor Next.js arrancó
docker logs -f mg-local-2026 --tail 20