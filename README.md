# MG-LOCAL-WEB

Sistema interno de pedidos y operaciones de Miguel Gómez y Cía: pedidos,
cotizaciones, clientes, cartera, facturas (remisión y factura DIAN), guías,
caja e informes.

- **Frontend (este repositorio):** Next.js 16 + React 19 + Material UI 9 (JavaScript).
- **Backend:** API FastAPI "MG-WEB" en `http://172.20.20.3:8001` (otro repositorio).

## Requisitos

- Node.js 26 LTS (ver `.nvmrc`). Funciona también con Node 20, pero Docker usa la 26.
- Acceso de red al backend.
- Chromium (solo para las pruebas automáticas).

## Desarrollo

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>. Si se entra por la IP de la red (por ejemplo
`http://172.20.100.127:3000`), esa IP debe estar en `allowedDevOrigins` de
`next.config.mjs`; si no, la página falla y no deja iniciar sesión.

> `npm run dev` es **solo para programar**: es mucho más lento y muestra
> cuadros de error de desarrollo. Los usuarios deben usar la versión de producción.

## Configuración

| Variable | Uso | Valor por defecto |
|---|---|---|
| `API_URL` | URL del backend FastAPI | `http://172.20.20.3:8001` |

Copia `.env.example` como `.env` para cambiarla. En Docker se pasa en
`docker-compose.yml`.

## Producción

Con Docker (puerto 3001):

```bash
./deploy.sh
docker logs -f mg-local-2026
```

Sin Docker:

```bash
npm run build
npm start
```

## Pruebas

Abre todas las pantallas en un navegador sin interfaz y avisa si alguna falla:

```bash
npm run dev                                   # en otra terminal (o la app en producción)
npm run test:pantallas
BASE_URL=http://localhost:3001 npm run test:pantallas   # contra Docker
```

Las capturas de las pantallas con problemas quedan en `pruebas/resultados/`.

También: `npm run lint` (ESLint).

## Cómo está organizado

- `src/app/start/…` — pantallas (cada carpeta es una ruta).
- `src/app/components/…` — componentes compartidos (tablas, modales, PDFs).
- `src/app/api/…` — rutas del servidor Next con lógica propia (caché de
  pedidos y gestiones, validaciones).
- `src/app/internal-api/[...path]` — proxy hacia el backend. Todas las llamadas
  a `/api/*` sin ruta propia pasan por aquí (ver `next.config.mjs`); sigue en el
  servidor las redirecciones del backend para evitar errores de CORS.
- `src/lib/cacheBackend.js` — caché en memoria para listas pesadas del backend.
- `src/app/utils/` — utilidades comunes: formato de dinero, orden por fecha,
  selección de filas de Data Grid.
- `src/proxy.jsx` — protege las rutas `/start/*` (requiere sesión).

## Reglas de la app

- **Dinero:** sin signo `$` y sin decimales (`formatoDinero`). Porcentajes y
  cantidades pueden tener decimales.
- **Números:** formato colombiano con punto de miles (`7.337`).
- **Orden:** pedidos, facturas, cotizaciones y gestiones de la fecha más
  reciente a la más antigua (`ordenarPorFechaDesc`). **Cartera va ascendente.**
- **Pedidos FACTURADO / CANCELADO / ANULADO:** solo consulta.
  **BACKORDER:** no se edita; se permite DISP, imprimir, cancelar y cerrar.

## Pendientes conocidos del backend

- El login envía la contraseña en la URL y no hay token de sesión.
- Varios endpoints responden 500 cuando no hay resultados (en vez de `[]`):
  login con usuario inexistente, `/productos/pedidos/{articulo}`,
  `/clientes/cartera/{cliente}`.
- El backend atiende las consultas de una en una: una lista pesada demora a
  todos los usuarios. Conviene correrlo con varios procesos (`--workers`).
- Listas muy grandes sin filtros ni paginación (gestiones ~23 MB, pedidos ~6,5 MB).
