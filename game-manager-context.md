# Game Manager — Contexto del Proyecto

## Qué es
Backend + Frontend para gestionar una lista personal de videojuegos.
Permite buscar juegos, agregarlos al Backlog o Wishlist, y priorizarlos por duración y precio.
Diseño **API-First**: la lógica de negocio vive en el backend. El frontend (y a futuro un bot de Telegram) solo consumen los endpoints REST.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Backend | Python + FastAPI |
| Base de datos | SQLite (via SQLAlchemy) |
| Frontend | React + Vite + Tailwind CSS |
| HTTP client | Axios |
| APIs externas | IGDB, HowLongToBeat, CheapShark |
| Scheduler | APScheduler |

---

## Estructura de carpetas

```
Proyecto/
├── game-manager-backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── scheduler.py
│   ├── .env
│   ├── routers/
│   │   ├── search.py
│   │   ├── backlog.py
│   │   └── wishlist.py
│   └── services/
│       ├── igdb.py
│       ├── hltb.py
│       └── prices.py
└── game-manager-frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── api/
    │   │   ├── client.js
    │   │   └── games.js
    │   ├── components/
    │   │   └── GameCard.jsx
    │   ├── context/
    │   │   └── GameRefreshContext.jsx
    │   └── pages/
    │       ├── Dashboard.jsx
    │       ├── SearchView.jsx
    │       ├── WishlistView.jsx
    │       └── NotFound.jsx
    └── vite.config.js
```

---

## Frontend rutas

| Ruta | Componente | Descripción |
|------|------------|-------------|
| `/` | `Dashboard.jsx` | Backlog principal con orden y filtro coop |
| `/search` | `SearchView.jsx` | Buscar juegos en IGDB y agregarlos a backlog/wishlist |
| `/wishlist` | `WishlistView.jsx` | Mostrar wishlist, mover juegos al backlog o eliminarlos |
| `*` | `NotFound.jsx` | Página 404 para rutas desconocidas |

## Contexto compartido

- `src/context/GameRefreshContext.jsx` expone `backlogVersion`, `wishlistVersion`, `refreshBacklog`, `refreshWishlist`.
- `Dashboard` y `WishlistView` vuelven a cargar datos cuando cambian estas versiones.
- `SearchView` dispara `refreshBacklog()` o `refreshWishlist()` al agregar un juego.

## Endpoints del backend

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/search?q={query}` | Busca en IGDB, devuelve resultados sin guardar |
| GET | `/api/backlog` | Lista juegos en backlog |
| GET | `/api/backlog?sort=duration_asc&coop=true` | Backlog filtrado y ordenado |
| POST | `/api/backlog` | Agrega juego al backlog (body: `{ igdb_id }`) |
| GET | `/api/wishlist` | Lista juegos en wishlist |
| POST | `/api/wishlist` | Agrega juego a wishlist (body: `{ igdb_id }`) |
| PATCH | `/api/games/{id}` | Cambia estado (body: `{ status }`) |
| DELETE | `/api/games/{id}` | Elimina un juego |

**Valores de `sort`:** `duration_asc`, `duration_desc`, `price_asc`, `value_asc` ($/hora)

**Valores de `status`:** `backlog`, `wishlist`, `finished`, `waiting_sale`

---

## Modelo de datos

### games
| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | Integer PK | |
| igdb_id | Integer UNIQUE | ID en IGDB |
| title | String | |
| cover_url | String | URL cruda de IGDB (sin https:) |
| release_date | DateTime | |
| status | String | backlog / wishlist / finished / waiting_sale |
| hltb_main_hours | Float | Horas historia principal (HowLongToBeat) |
| hltb_completionist_hours | Float | Horas 100% |
| has_coop | Boolean | |
| has_splitscreen | Boolean | |

### game_platforms
| Campo | Tipo |
|-------|------|
| id | Integer PK |
| game_id | FK → games.id |
| platform_name | String (PC / PS4 / PS5 / Switch) |

### game_prices
| Campo | Tipo |
|-------|------|
| id | Integer PK |
| game_id | FK → games.id |
| store_name | String (Steam / PSN / eShop) |
| current_price | Float |
| lowest_price | Float |
| currency | String |

---

## APIs externas

### IGDB
- Requiere cuenta en [dev.twitch.tv](https://dev.twitch.tv)
- Gratis, sin límite de requests (rate limit: 4 req/seg)
- Credenciales en `.env`:
  ```env
  IGDB_CLIENT_ID=...
  IGDB_CLIENT_SECRET=...
  ```
- Las imágenes vienen como `//images.igdb.com/.../t_thumb/...jpg`
- En el frontend: agregar `https:` y reemplazar `t_thumb` por `t_cover_big`

### HowLongToBeat
- Librería: `howlongtobeatpy`
- Sin API key, hace scraping
- Devuelve `main_story` y `completionist` en horas

### CheapShark
- Gratis, sin API key
- Solo cubre juegos de PC (Steam principalmente)
- Endpoint usado: `GET /api/1.0/games?title={nombre}`
- Para precio histórico: `GET /api/1.0/games?id={gameID}` → campo `cheapestPriceEver.price`

---

## Cómo correr el proyecto

### Backend
```bash
cd game-manager-backend
uvicorn main:app --reload
# Disponible en http://localhost:8000
# Documentación en http://localhost:8000/docs
```

### Frontend
```bash
cd game-manager-frontend
npm run dev
# Disponible en http://localhost:5173
```

---

## Lógica clave

### Motor de priorización del backlog
El backend ordena los juegos según el parámetro `sort`:
- `duration_asc`: juegos más cortos primero (ideal para fines de semana)
- `value_asc`: mejor relación $/hora primero
- `price_asc`: más baratos primero

El cálculo de $/hora es `current_price / hltb_main_hours`.

### Scheduler de alertas
Corre todos los días a las 9am. Detecta juegos en wishlist con `release_date` en los próximos 7 días y loguea una alerta. Se puede extender para enviar mensajes de Telegram.

### Transformación de imágenes IGDB (frontend)
```js
function buildCoverUrl(rawUrl) {
  if (!rawUrl) return null
  const withProtocol = rawUrl.startsWith('//') ? `https:${rawUrl}` : rawUrl
  return withProtocol.replace('t_thumb', 't_cover_big')
}
```

---

## Estado actual del proyecto
- [x] Backend completo y funcionando
- [x] IGDB integrado y testeado (búsqueda y guardado por ID)
- [x] HowLongToBeat integrado
- [x] CheapShark integrado
- [x] Scheduler de alertas activo
- [x] Frontend creado con Vite + React
- [ ] Tailwind configurado en el frontend
- [ ] Componentes React implementados
- [ ] Conexión frontend ↔ backend
- [ ] Bot de Telegram

---

## Próximos pasos
1. Configurar Tailwind en el frontend
2. Implementar `src/api/client.js` con Axios
3. Implementar `GameCard.jsx`, `Dashboard.jsx`, `SearchView.jsx`
4. Conectar el bot de Telegram a los mismos endpoints REST
