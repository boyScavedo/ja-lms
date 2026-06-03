---
title: "Docker Compose"
description: "Orchestrate multi-container applications with a single YAML file."
xpReward: 120
order: 3
prerequisites: ["docker-fundamentals/02-dockerfiles"]
expectedOutput: "A `docker-compose.yml` that starts your app + a Postgres database with `docker compose up`. Both containers connect to each other via the compose network."
quiz:
  - question: "What is the main purpose of Docker Compose?"
    options:
      - "To deploy containers to cloud providers"
      - "To define and run multi-container applications with a single command"
      - "To replace Dockerfiles for building images"
      - "To monitor container performance metrics"
    answer: 1
  - question: "In Docker Compose, what does `depends_on` do?"
    options:
      - "Guarantees the dependent service is healthy before starting the next"
      - "Controls start order but does not wait for the service to be ready"
      - "Prevents a service from starting if the dependency fails"
      - "Sets environment variables from the dependency service"
    answer: 1
  - question: "What is the difference between a named volume and a bind mount?"
    options:
      - "Named volumes are managed by Docker; bind mounts link to a host directory path"
      - "Bind mounts are managed by Docker; named volumes link to a host directory"
      - "They are identical — just different syntax"
      - "Named volumes only work on Linux; bind mounts work everywhere"
    answer: 0
  - question: "How do services in the same Docker Compose file communicate?"
    options:
      - "Via localhost and the published port"
      - "Via the service name as a hostname on the shared default network"
      - "They cannot communicate — you need a separate network setup"
      - "Via IP addresses manually assigned in the compose file"
    answer: 1
---

## The Multi-Container Problem

Real applications aren't a single process. A typical web app needs:
- The app server (Node.js, Python, etc.)
- A database (Postgres, MySQL)
- A cache (Redis)
- Maybe a background worker

Running all of these with individual `docker run` commands, wiring up networks, managing volumes — that gets complex fast. **Docker Compose** solves this with a single YAML file.

## docker-compose.yml Structure

```yaml
version: "3.9"

services:
  # Your application
  app:
    build: .                    # Build from local Dockerfile
    ports:
      - "3000:3000"             # host:container
    environment:
      DATABASE_URL: postgres://postgres:secret@db:5432/mydb
      NODE_ENV: development
    depends_on:
      - db
    volumes:
      - .:/app                  # Bind mount for hot reload
      - /app/node_modules       # Anonymous volume to protect node_modules

  # Database
  db:
    image: postgres:16-alpine   # Use official image directly
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: mydb
    volumes:
      - postgres_data:/var/lib/postgresql/data  # Named volume = persistent

volumes:
  postgres_data:                # Declare named volume
```

## How Services Find Each Other

Services in a Compose file share a default network. The **service name becomes the hostname**.

Your app connects to the database at `db:5432` — not `localhost:5432`. This works because Docker's internal DNS resolves `db` to the database container's IP.

```javascript
// ✅ Correct — uses service name
const db = postgres("postgres://user:pass@db:5432/mydb");

// ❌ Wrong — localhost is the app container itself
const db = postgres("postgres://user:pass@localhost:5432/mydb");
```

## Essential Commands

```bash
# Start all services (build if needed)
docker compose up

# Start in background
docker compose up -d

# Rebuild images before starting
docker compose up --build

# Stop and remove containers (keeps volumes)
docker compose down

# Stop and remove EVERYTHING including volumes
docker compose down -v

# View logs for a specific service
docker compose logs -f app

# Run a one-off command in a service
docker compose exec app sh

# Check status
docker compose ps
```

## Environment Variables with .env

Compose automatically loads a `.env` file:

```bash
# .env
POSTGRES_PASSWORD=supersecret
REDIS_URL=redis://cache:6379
```

```yaml
# docker-compose.yml
services:
  db:
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}  # From .env
```

## Production vs. Development Compose Files

Use multiple compose files for different environments:

```bash
# Development (hot reload, debug tools)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up

# Production (optimized, no bind mounts)
docker compose -f docker-compose.yml -f docker-compose.prod.yml up
```

---

## References

- [Docker Compose Official Docs](https://docs.docker.com/compose/) — Complete reference for the Compose spec with all configuration options
- [Docker Compose in 12 Minutes](https://www.youtube.com/watch?v=Qw9zlE3t8Ko) — TechWorld with Nana's practical intro to Compose with a real multi-service app
- [Docker Networking Overview](https://docs.docker.com/engine/network/) — How Docker's internal networking and DNS resolution works
- [Production Docker Compose Patterns](https://nickjanetakis.com/blog/docker-tip-10-project-structure-with-multiple-docker-compose-files) — Real patterns for managing dev/staging/prod compose configurations
