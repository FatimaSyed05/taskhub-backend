# TaskHub Backend

Node.js + Express API for TaskHub application with PostgreSQL.

## Features
- CRUD operations for tasks
- Health check endpoint returning instance hostname
- PostgreSQL database with Docker
- CORS protection (restricted origins)

## Prerequisites
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 15+

## Environment Variables
Copy `.env.example` to `.env` and fill in the values:
- `DB_HOST` - PostgreSQL host
- `DB_PORT` - PostgreSQL port (default: 5432)
- `DB_USER` - Database user
- `DB_PASSWORD` - Database password
- `DB_NAME` - Database name
- `PORT` - Server port (default: 3000)
- `ALLOWED_ORIGINS` - Comma-separated frontend URLs

## Local Development

### Option 1: Docker Compose (Recommended)
```bash
docker-compose up
