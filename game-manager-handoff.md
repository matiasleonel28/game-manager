# Game Manager — Handoff para continuar

## Estado actual
El proyecto tiene backend funcionando y frontend casi listo. Falta conectar App.jsx y agregar el buscador.

---

## Qué funciona hoy

- [x] Backend FastAPI corriendo en `http://localhost:8000`
- [x] IGDB integrado (búsqueda y guardado por ID, permitiendo todos los DLCs)
- [x] HowLongToBeat integrado (duración de juegos)
- [x] CheapShark integrado (precios de PC)
- [x] Scheduler de alertas de lanzamiento (9am diario)
- [x] Endpoint GET /api/search funcionando
- [x] Endpoint POST /api/backlog funcionando (probado con Hollow Knight)
- [x] Frontend React + Vite creado en `http://localhost:5173`
- [x] Tailwind configurado con tema visual oscuro renovado (`#0b0d12`, acentos rojos `#ff4655`)
- [x] `src/api/client.js` y `src/api/games.js` creados
- [x] `src/components/GameCard.jsx` creado con nuevo diseño vertical, HLTB destacado (oculto en búsquedas, visible al guardar) y soporte de botones de acción
- [x] `src/pages/Dashboard.jsx` creado con nuevo diseño, barra de búsqueda y filtros por duración
- [x] `src/App.jsx` actualizado con rutas de React Router
- [x] `src/pages/SearchView.jsx` actualizado al nuevo tema y ocultando precio hasta ser guardado
- [x] `src/pages/WishlistView.jsx` actualizado al nuevo tema y manejo de wishlist
- [x] `src/context/GameRefreshContext.jsx` creado para sincronizar backlog/wishlist
- [x] Navegación entre páginas implementada con `NavLink`

---

## Próximo paso inmediato

Verificar que el frontend use rutas y la búsqueda:

- `src/App.jsx` ahora expone rutas para `/`, `/search`, `/wishlist` y un 404.
- `src/pages/SearchView.jsx` permite buscar juegos en IGDB y agregarlos a backlog/wishlist.
- `src/pages/WishlistView.jsx` muestra la wishlist y permite mover juegos al backlog o borrarlos.
- `src/context/GameRefreshContext.jsx` sincroniza los cambios entre `Dashboard` y `Wishlist`.

Eso debería dejar la UI lista para navegar entre backlog, búsqueda y wishlist con estado actualizado.

---

## Stack completo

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
│   ├── .env                        ← IGDB_CLIENT_ID y IGDB_CLIENT_SECRET
│   ├── routers/
│   │   ├── search.py
│   │   ├── backlog.py
│   │   └── wishlist.py
│   └── services/
│       ├── igdb.py
│       ├── hltb.py
│       └── prices.py
└── game-manager-frontend/
    └── src/
        ├── App.jsx                 ← PENDIENTE actualizar
        ├── api/
        │   ├── client.js
        │   └── games.js
        ├── components/
        │   └── GameCard.jsx
        └── pages/
            ├── Dashboard.jsx
            └── SearchView.jsx      ← PENDIENTE crear
```

---

## Endpoints del backend

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/search?q={query}` | Busca en IGDB, no guarda nada |
| GET | `/api/backlog` | Lista juegos en backlog |
| GET | `/api/backlog?sort=duration_asc&coop=true` | Backlog filtrado |
| POST | `/api/backlog` | Agrega juego (body: `{ igdb_id }`) |
| GET | `/api/wishlist` | Lista juegos en wishlist |
| POST | `/api/wishlist` | Agrega juego a wishlist |
| PATCH | `/api/games/{id}` | Cambia estado (body: `{ status }`) |
| DELETE | `/api/games/{id}` | Elimina juego |

**Valores de sort:** `duration_asc`, `duration_desc`, `price_asc`, `value_asc`

**Valores de status:** `backlog`, `wishlist`, `finished`, `waiting_sale`

---

## Ejemplo de respuesta del backend

```json
{
  "id": 1,
  "igdb_id": 14593,
  "title": "Hollow Knight",
  "cover_url": "//images.igdb.com/igdb/image/upload/t_thumb/cobfzp.jpg",
  "platforms": ["PS4", "PC", "PS5", "Switch"],
  "status": "backlog",
  "hltb_main_hours": 26.95,
  "hltb_completionist_hours": 65.19,
  "current_price": 7.49,
  "lowest_price": 2.99,
  "has_coop": false,
  "release_date": "2017-02-23T21:00:00"
}
```

---

## Lógica importante de imágenes IGDB

Las URLs vienen sin protocolo y en baja resolución. El frontend las transforma así:

```js
function buildCoverUrl(rawUrl) {
  if (!rawUrl) return null
  const withProtocol = rawUrl.startsWith('//') ? `https:${rawUrl}` : rawUrl
  return withProtocol.replace('t_thumb', 't_cover_big')
}
```

---

## src/api/client.js

```js
import axios from 'axios'

const client = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

client.interceptors.response.use(
  res => res.data,
  err => {
    console.error('API error:', err.response?.data || err.message)
    return Promise.reject(err)
  }
)

export default client
```

---

## src/api/games.js

```js
import client from './client'

export const searchGames   = (q)           => client.get('/search', { params: { q } })
export const getBacklog    = (filters={})  => client.get('/backlog', { params: filters })
export const getWishlist   = ()            => client.get('/wishlist')
export const addToBacklog  = (igdb_id)     => client.post('/backlog', { igdb_id })
export const addToWishlist = (igdb_id)     => client.post('/wishlist', { igdb_id })
export const updateStatus  = (id, status)  => client.patch(`/games/${id}`, { status })
export const deleteGame    = (id)          => client.delete(`/games/${id}`)
```

---

## Lo que falta hacer

### 1. Actualizar App.jsx (2 minutos)
```jsx
import Dashboard from './pages/Dashboard'

export default function App() {
  return <Dashboard />
}
```

### 2. Crear SearchView.jsx
Componente con:
- Input de búsqueda que llama a `GET /api/search?q=...`
- Grilla de resultados con carátula, título y plataformas
- Botón desplegable para agregar al Backlog o Wishlist

### 3. Agregar navegación entre páginas
Instalar React Router:
```bash
npm install react-router-dom
```

App.jsx con rutas:
```jsx
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import SearchView from './pages/SearchView'

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Backlog</Link>
        <Link to="/search">Buscar</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/search" element={<SearchView />} />
      </Routes>
    </BrowserRouter>
  )
}
```

### 4. Crear WishlistView.jsx (opcional)
Similar a Dashboard pero filtrando por status wishlist y mostrando fecha de lanzamiento.

### 5. Bot de Telegram (futuro)
Conectar al mismo backend FastAPI usando los mismos endpoints REST.
Librería sugerida: `python-telegram-bot`
Comandos sugeridos: `/search`, `/backlog`, `/add`, `/done`

---

## Cómo correr el proyecto

```bash
# Terminal 1 — backend
cd game-manager-backend
uvicorn main:app --reload

# Terminal 2 — frontend
cd game-manager-frontend
npm run dev
```

Backend: http://localhost:8000
Docs API: http://localhost:8000/docs
Frontend: http://localhost:5173
