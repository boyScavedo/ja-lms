---
title: "Writing Dockerfiles"
description: "Learn how to write a Dockerfile to containerize any application."
xpReward: 100
order: 2
prerequisites: ["docker-fundamentals/01-what-is-docker"]
expectedOutput: "A `Dockerfile` in a project directory that successfully builds with `docker build -t myapp .` and runs with `docker run -p 3000:3000 myapp`."
quiz:
  - question: "What does the `FROM` instruction do in a Dockerfile?"
    options:
      - "Copies files from your machine into the image"
      - "Sets the base image to build on top of"
      - "Defines the command to run when the container starts"
      - "Exposes a port to the outside world"
    answer: 1
  - question: "Why should `COPY package.json .` appear BEFORE `COPY . .` in a Node.js Dockerfile?"
    options:
      - "It doesn't matter — order has no effect on the final image"
      - "To leverage Docker's layer cache so npm install only re-runs when dependencies change"
      - "Because package.json is smaller and copies faster"
      - "Docker requires alphabetical ordering of COPY instructions"
    answer: 1
  - question: "What is the difference between `CMD` and `ENTRYPOINT`?"
    options:
      - "They are identical — use either one"
      - "CMD provides defaults that can be overridden at runtime; ENTRYPOINT sets the fixed executable"
      - "ENTRYPOINT provides defaults; CMD sets the fixed executable"
      - "CMD only works with shell scripts; ENTRYPOINT works with any binary"
    answer: 1
  - question: "What does `.dockerignore` do?"
    options:
      - "Prevents specific containers from being deleted"
      - "Hides Docker from certain network interfaces"
      - "Excludes files/directories from the build context sent to the Docker daemon"
      - "Marks files as read-only inside the container"
    answer: 2
  - question: "Which base image variant should you prefer for production Node.js apps?"
    options:
      - "node:latest — always the most up to date"
      - "node:20 — full Debian image, most compatible"
      - "node:20-alpine — smaller attack surface and image size"
      - "node:slim — identical to alpine"
    answer: 2
---

## What is a Dockerfile?

A `Dockerfile` is a plain text file containing a sequence of instructions that Docker executes to build an image. Think of it as a recipe — each instruction adds a **layer** to the image.

## Anatomy of a Dockerfile

```dockerfile
# Base image — what we build on top of
FROM node:20-alpine

# Set working directory inside the container
WORKDIR /app

# Copy dependency manifests first (cache optimization)
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application source
COPY . .

# Expose the port the app listens on (documentation only — doesn't publish it)
EXPOSE 3000

# Default command to run when container starts
CMD ["node", "server.js"]
```

## Layer Caching — The Key Optimization

Docker caches each instruction as a layer. If a layer's inputs haven't changed, Docker reuses the cached version. This makes rebuilds fast.

**Wrong order (slow):**
```dockerfile
COPY . .           # Invalidates cache on ANY file change
RUN npm install    # Re-runs every time
```

**Correct order (fast):**
```dockerfile
COPY package.json package-lock.json ./  # Only changes when deps change
RUN npm ci                              # Uses cache unless deps changed
COPY . .                                # Source can change freely
```

## A Real-World Node.js Dockerfile

```dockerfile
FROM node:20-alpine AS base

WORKDIR /app

# Dependencies stage
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# Build stage  
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production stage — smallest possible image
FROM base AS runner
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=deps /app/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

This is called a **multi-stage build** — the final image only includes what's needed to run, not the tools used to build.

## The .dockerignore File

Like `.gitignore` for Docker. Prevents unnecessary files from being sent to the Docker daemon:

```
node_modules
.git
.env
.env.local
*.log
dist
.next
coverage
```

## Building and Running

```bash
# Build the image and tag it
docker build -t myapp:latest .

# Run the container
docker run -p 3000:3000 myapp:latest

# Run detached (background)
docker run -d -p 3000:3000 --name my-running-app myapp:latest

# Check running containers
docker ps

# Stop the container
docker stop my-running-app
```

## Common Dockerfile Instructions

| Instruction | Purpose |
|---|---|
| `FROM` | Set base image |
| `WORKDIR` | Set working directory |
| `COPY` | Copy files from build context |
| `RUN` | Execute command during build |
| `ENV` | Set environment variable |
| `EXPOSE` | Document a port (doesn't publish) |
| `CMD` | Default command (overridable) |
| `ENTRYPOINT` | Fixed executable (CMD becomes args) |

---

## References

- [Dockerfile Reference — Docker Docs](https://docs.docker.com/reference/dockerfile/) — Complete reference for every Dockerfile instruction with examples
- [Docker Best Practices for Node.js](https://snyk.io/blog/10-best-practices-to-containerize-nodejs-web-applications-with-docker/) — Snyk's guide covering security, layer caching, and production-ready patterns
- [Multi-Stage Builds — Docker Docs](https://docs.docker.com/build/building/multi-stage/) — Official guide to reducing image size with multi-stage builds
- [Docker Layer Caching Explained](https://www.youtube.com/watch?v=_nMpndIyaBU) — Visual walkthrough of how layer caching works and how to optimize it
