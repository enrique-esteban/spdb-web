# Save Point DB — Web

Frontend de **Save Point DB**, un catálogo de videojuegos con estética arcade/synthwave donde los jugadores pueden explorar el catálogo, buscar y filtrar juegos, y valorarlos y reseñarlos.

Esta web **no funciona sola**: todos los datos (juegos, taxonomías, usuarios y reseñas) vienen de la API **[spdb-api](https://github.com/enrique-esteban/spdb-api)** (Laravel). Tienes que instalar y arrancar la API antes que la web.

## Funcionalidades

- **Portada**: carrusel de juegos destacados, filas desplazables (lanzamientos recientes, mejor valorados…), plataformas y géneros.
- **Búsqueda** (`/buscar`): texto libre con autocompletado en la cabecera, filtros por plataforma, género, años, tipo y número de votos, y ordenación.
- **Ficha de juego** (`/juego/:slug`): portada, datos, valoraciones, reseñas de otros jugadores y juegos relacionados.
- **Listados por taxonomía**: `/plataforma/:slug`, `/genero/:slug`, `/saga/:slug`, `/tema/:slug` y `/modo/:slug`.
- **Cuentas** (`/registro`, `/entrar`): registro e inicio de sesión. Con la sesión iniciada puedes escribir, editar y borrar tu propia reseña de cada juego.
- **Ajustes** (`/ajustes`): color de acento y color del neón. Se guardan en una cookie, así que la página se pinta con tus colores desde el primer momento.

> Las secciones de **noticias** y **tráileres** de la portada son contenido de ejemplo (`app/data/placeholders.ts`): la API todavía no los ofrece.

## Stack

| Componente | Versión |
| --- | --- |
| Node.js | 24 (imagen `node:24-alpine`) |
| Nuxt | 4 |
| Vue | 3.5 |
| Pinia | 4 |
| Tailwind CSS | 4 |
| TypeScript | 6 |
| Vitest + @nuxt/test-utils | 5 / 4 |

Todo se ejecuta dentro de Docker: **no hace falta tener Node ni npm instalados en tu máquina**.

---

## Requisitos previos

- **Git**
- **Docker** con el plugin **Docker Compose v2** (`docker compose version` debe funcionar).
  - En Linux, tu usuario debe poder usar Docker sin `sudo` (estar en el grupo `docker`).
- **[spdb-api](https://github.com/enrique-esteban/spdb-api) instalada y en marcha** con Sail (`vendor/bin/sail up -d`). Sigue su README: base de datos migrada y, para tener juegos que mostrar, el catálogo cargado desde IGDB.
- El puerto **3000** libre (se puede cambiar, ver [Configuración](#configuración)).
- Conexión a internet: las portadas y capturas se cargan desde el CDN de IGDB (`images.igdb.com`) y las fuentes desde Google Fonts.

### Cómo se conectan la web y la API

```
Navegador ──► Nuxt (localhost:3000) ──/api/*──► Laravel (laravel.test, red Docker de Sail)
```

- El contenedor de Nuxt se une a la red Docker que crea Sail (`spdb-api_sail`) y habla con Laravel por el nombre de su servicio, `laravel.test`.
- Nuxt hace de **proxy de `/api/*`** (`server/api/[...path].ts`). Para el navegador todo está en el mismo origen, así que **no hace falta CORS**, y la sesión de Laravel (Sanctum en modo SPA, cookie `HttpOnly` + token CSRF) funciona sin más.
- Durante el renderizado en el servidor (SSR), Nuxt reenvía las cookies del navegador para saber quién ha iniciado sesión.

> ⚠️ El nombre de la red sale del nombre de la carpeta de la API: Docker Compose la llama `<carpeta>_sail`. Si clonas la API con otro nombre que no sea `spdb-api`, cambia `networks.sail.name` en `compose.yaml`.

---

## Instalación

### 1. Arrancar la API

En la carpeta de **spdb-api**:

```bash
vendor/bin/sail up -d
```

Comprueba que responde en <http://localhost:8000/api/games>.

### 2. Clonar este repositorio

```bash
git clone https://github.com/enrique-esteban/spdb-web.git
cd spdb-web
```

### 3. Crear el fichero de entorno

```bash
cp .env.example .env
```

Los valores por defecto ya funcionan con la API de Sail (ver [Configuración](#configuración)).

### 4. Instalar las dependencias

```bash
docker compose run --rm web npm ci
```

> El contenedor se ejecuta con tu usuario (`WWWUSER`/`WWWGROUP`, por defecto `1000:1000`), así que `node_modules/` y `.nuxt/` quedan a tu nombre. Si tu UID no es 1000, exporta `WWWUSER=$(id -u)` y `WWWGROUP=$(id -g)` o añádelos a `.env`.

### 5. Arrancar la web

```bash
docker compose up -d
```

Abre <http://localhost:3000>. La primera carga tarda unos segundos mientras Nuxt compila.

Para entrar puedes registrarte o usar los usuarios que crean los seeders de la API (por ejemplo `test@example.com` / `password`).

---

## Configuración

Variables de `.env`:

| Variable | Valor por defecto | Para qué sirve |
| --- | --- | --- |
| `NUXT_API_BASE` | `http://laravel.test` | URL de la API **vista desde el servidor de Nuxt**. Con Docker es el nombre del servicio de Sail. El navegador nunca la usa: siempre pasa por `/api`. |
| `WEB_PORT` | `3000` | Puerto de la web en tu máquina |
| `WWWUSER` / `WWWGROUP` | `1000` | Usuario y grupo con los que corre el contenedor |

Si cambias `WEB_PORT`, añade el nuevo origen (por ejemplo `localhost:3100`) a `SANCTUM_STATEFUL_DOMAINS` en el `.env` de la API. Si no, Laravel no abrirá sesión y el inicio de sesión fallará.

### Sin Docker (opcional)

Con Node.js 24 instalado puedes ejecutar la web directamente en tu máquina, apuntando a la API publicada por Sail:

```bash
npm ci
NUXT_API_BASE=http://localhost:8000 npm run dev
```

---

## Uso diario

```bash
docker compose up -d                  # arrancar (la API debe estar en marcha)
docker compose logs -f web            # ver los logs de Nuxt
docker compose stop                   # parar
docker compose exec web npm run lint  # cualquier comando npm dentro del contenedor
```

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga en caliente (lo lanza `docker compose up`) |
| `npm run build` | Compila para producción en `.output/` |
| `npm run preview` | Sirve localmente la compilación de producción |
| `npm run lint` / `npm run lint:fix` | ESLint (configuración de `@nuxt/eslint`) |
| `npm run typecheck` | Comprobación de tipos con `vue-tsc` |
| `npm test` | Tests unitarios con Vitest |

### Producción

```bash
npm run build
NUXT_API_BASE=http://<host-de-la-api> node .output/server/index.mjs
```

- El dominio público de la web tiene que estar en `SANCTUM_STATEFUL_DOMAINS` de la API.
- La IP del servidor de Nuxt tiene que estar en `TRUSTED_PROXIES` de la API. Nuxt envía la IP real del visitante en `X-Forwarded-For`, y Laravel la usa para sus límites de peticiones. Solo es fiable en la compilación de producción: en `nuxt dev` un cliente podría falsearla.

---

## Estructura del proyecto

```
app/
├── assets/css/main.css   Tema (variables CSS, efectos neón, glint, cristal…)
├── components/
│   ├── auth/             Pantalla común de registro / inicio de sesión
│   ├── game/             Tarjetas, filas, rejillas, ficha y reseñas de juegos
│   ├── home/             Carrusel de la portada
│   ├── layout/           Cabecera, pie y buscador con autocompletado
│   └── ui/               Componentes base (botones, paneles, marcos neón…)
├── composables/useApi.ts Llamadas a la API (useFetch para lecturas, CSRF para escrituras)
├── middleware/           Redirección de usuarios ya identificados en /entrar y /registro
├── pages/                Rutas de la aplicación
├── plugins/auth.ts       Carga el usuario de la sesión durante el SSR
├── stores/               Pinia: sesión, filtros de búsqueda y tema
├── types/api.ts          Tipos de las respuestas de la API
└── utils/                Formato, imágenes de IGDB, taxonomías, helpers de auth
server/
├── api/[...path].ts      Proxy de /api/* hacia Laravel
└── middleware/           Fija X-Forwarded-For con la IP real del visitante
test/unit/                Tests de Vitest
```

## Proyectos relacionados

- **[spdb-api](https://github.com/enrique-esteban/spdb-api)**: API REST, panel de administración (Filament) y sincronización con IGDB.

Los datos de los juegos y las imágenes proceden de [IGDB](https://www.igdb.com/).
