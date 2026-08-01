# Cooperative Platform

Monorepo with a Next.js frontend and PHP MVC REST API.

```text
apps/
  frontend/  Next.js + TypeScript
  backend/   PHP 8.2 MVC API
```

## Frontend

```powershell
cd apps/frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

## Backend

```powershell
cd apps/backend
Copy-Item .env.example .env
composer install
composer serve
```

The API runs at `http://localhost:8000/api`.

## SQL Server / SSMS

This project is prepared for Microsoft SQL Server.

1. Open SQL Server Management Studio.
2. Connect to your local SQL Server instance.
3. Run:
   - `apps/backend/database/migrations/001_create_core_schema.sql`
   - `apps/backend/database/migrations/002_create_auth_tokens.sql`
   - `apps/backend/database/seeders/001_seed_core_data.sql`
4. Update `apps/backend/.env` if your SQL Server instance is not `localhost:1433`.

For Windows Authentication, keep `DB_USER` and `DB_PASSWORD` empty:

```env
DB_CONNECTION=sqlsrv
DB_HOST=localhost
DB_PORT=1433
DB_NAME=cooperative
DB_USER=
DB_PASSWORD=
DB_TRUST_SERVER_CERTIFICATE=true
```

For SQL Server Authentication, fill `DB_USER` and `DB_PASSWORD`.

Current endpoints:

- `GET /api/health` → backend status.
- `POST /api/auth/register` → create an admin or cooperative user.
- `POST /api/auth/login` → sign in and receive a bearer token.
- `GET /api/auth/me` → current authenticated user.
- `POST /api/auth/logout` → revoke current token.
- `GET /api/database/status` → confirms whether PHP is connected to SQL Server.
- `GET /api/exhibitions` → public agenda for cooperative exhibitions.
- `POST /api/exhibitions/applications` → receive a stand application.
- `GET /api/documents` → official cooperative document library.
- `GET /api/cooperative-requests` → latest cooperative creation requests.
- `POST /api/cooperative-requests` → submit a cooperative creation request.
- `GET /api/cooperative-requests/{id}` → request details for administrative review.
- `PUT /api/cooperative-requests/{id}/status` → update administrative status.
- `GET /api/cooperative-requests/{id}/documents` → request document checklist.
- `PUT /api/cooperative-requests/{id}/documents` → update one document checklist status.

Example stand application body:

```json
{
  "cooperativeName": "Coopérative Atlas Bio",
  "contactName": "Responsable commercial",
  "phone": "0600000000",
  "exhibitionSlug": "marche-produits-terroir-ouarzazate-2026"
}
```
