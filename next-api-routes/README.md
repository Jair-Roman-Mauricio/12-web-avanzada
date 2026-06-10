# Biblioteca API Routes

Aplicacion full stack para gestionar autores y libros usando Next.js App Router, API Routes, Prisma ORM y PostgreSQL en Supabase. El laboratorio esta preparado para trabajar sin TablePlus: toda la conexion y sincronizacion se hace con Supabase CLI, Prisma y variables de entorno.

## Tecnologias

- Next.js 16+ con App Router
- TypeScript
- Tailwind CSS
- Prisma ORM 7
- PostgreSQL en Supabase
- Supabase CLI local
- pnpm

## Instalacion

```bash
pnpm install
npx supabase --version
pnpm prisma:generate
```

## Variables de entorno

Copia `.env.example` a `.env` y coloca tu cadena real de Supabase:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
SUPABASE_ACCESS_TOKEN=""
SUPABASE_PROJECT_REF=""
```

No subas `.env` al repositorio.

## Configuracion de Supabase sin TablePlus

Instala la CLI como dependencia local:

```bash
pnpm add -D supabase
npx supabase --version
```

Inicializa Supabase si no existe la carpeta `supabase/`:

```bash
npx supabase init
```

Conecta el proyecto remoto si tienes `SUPABASE_PROJECT_REF`:

```bash
npx supabase link --project-ref TU_PROJECT_REF
```

Valida y sincroniza la base de datos con Prisma:

```bash
pnpm prisma:push
pnpm prisma:generate
```

## Comandos

```bash
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm prisma:generate
pnpm prisma:push
pnpm prisma:studio
pnpm seed
```

## Endpoints

- `GET /api/authors`: lista autores con libros y conteo.
- `POST /api/authors`: crea autor.
- `GET /api/authors/:id`: obtiene autor con libros ordenados.
- `PUT /api/authors/:id`: actualiza autor.
- `DELETE /api/authors/:id`: elimina autor y sus libros.
- `GET /api/authors/:id/books`: libros de un autor.
- `GET /api/authors/:id/stats`: estadisticas del autor.
- `GET /api/books`: lista libros con filtros `genre` y `authorId`.
- `POST /api/books`: crea libro.
- `GET /api/books/:id`: obtiene libro con autor.
- `PUT /api/books/:id`: actualiza libro.
- `DELETE /api/books/:id`: elimina libro.
- `GET /api/books/search`: busqueda paginada.

## Ejemplos

Crear autor:

```bash
curl -X POST http://localhost:3000/api/authors \
  -H "Content-Type: application/json" \
  -d '{"name":"Gabriel Garcia Marquez","email":"gabo@example.com","nationality":"Colombiana","birthYear":1927}'
```

Crear libro:

```bash
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Cien anos de soledad","isbn":"978-0307474728","authorId":"AUTHOR_ID","genre":"Realismo magico","pages":417,"publishedYear":1967}'
```

Busqueda avanzada:

```bash
curl "http://localhost:3000/api/books/search?search=soledad&genre=Realismo%20magico&page=1&limit=10&sortBy=title&order=asc"
```

## Ejecutar localmente

```bash
pnpm install
pnpm prisma:generate
pnpm prisma:push
pnpm seed
pnpm dev
```

Luego abre `http://localhost:3000`.

## Capturas requeridas

Toma capturas de:

- Dashboard de autores en `/`
- Creacion/listado de autores en `/`
- Busqueda de libros en `/books`
- Detalle de autor en `/authors/:id`
- Endpoints funcionando con `curl` o cliente HTTP

## Deploy en Vercel

1. Sube el proyecto a GitHub.
2. Importa el repositorio en Vercel.
3. Agrega `DATABASE_URL` en Project Settings > Environment Variables.
4. Usa estos comandos:
   - Build Command: `pnpm build`
   - Install Command: `pnpm install`
5. Antes del primer deploy, ejecuta localmente o en CI:

```bash
pnpm prisma:push
pnpm prisma:generate
```

El proyecto no requiere TablePlus ni ningun gestor visual de base de datos.
