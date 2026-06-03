---
title: "What is Docker?"
description: "Understand the problem Docker solves and the core concepts behind containerization."
xpReward: 80
order: 1
prerequisites: []
expectedOutput: "Running `docker --version` in your terminal returns a version string like `Docker version 24.x.x`."
quiz:
  - question: "What problem does Docker primarily solve?"
    options:
      - "Making code run faster by compiling it"
      - "Eliminating 'works on my machine' environment differences"
      - "Replacing virtual machines entirely in all use cases"
      - "Providing a GUI for server management"
    answer: 1
  - question: "What is a Docker image?"
    options:
      - "A running instance of an application"
      - "A screenshot of a container's filesystem"
      - "A read-only template used to create containers"
      - "A type of virtual machine disk"
    answer: 2
  - question: "How does a container differ from a virtual machine?"
    options:
      - "Containers include a full OS kernel; VMs do not"
      - "Containers share the host OS kernel; VMs have their own"
      - "Containers are slower than VMs"
      - "VMs use less memory than containers"
    answer: 1
  - question: "Which command checks if Docker is installed correctly?"
    options:
      - "docker status"
      - "docker ping"
      - "docker info"
      - "docker --version"
    answer: 3
---

## The Problem

You've finished building a feature locally. Tests pass. You push to staging — and it breaks. The error: a missing dependency, a different Python version, a config file in the wrong place. Your colleague says: *"works on my machine."*

This is the environment problem. Docker solves it by **packaging the application and its entire environment together**.

## What is a Container?

A **container** is a lightweight, isolated process that includes:

- Your application code
- Its runtime (Node.js, Python, Go, etc.)
- Dependencies and libraries
- Environment variables and configs

Containers share the **host operating system's kernel** — unlike virtual machines, which bundle an entire OS. This makes them fast to start (milliseconds) and cheap on memory.

```
┌─────────────────────────────────────┐
│             Your Machine            │
│  ┌─────────┐  ┌─────────┐          │
│  │ Container│  │ Container│          │
│  │  App A  │  │  App B  │          │
│  │  Node 18│  │  Python │          │
│  └─────────┘  └─────────┘          │
│         Linux Kernel                │
└─────────────────────────────────────┘
```

## Images vs. Containers

| Concept | What it is | Analogy |
|---|---|---|
| **Image** | Read-only template | A class definition |
| **Container** | Running instance from an image | An object instance |
| **Dockerfile** | Instructions to build an image | Source code for the class |

## Installing Docker

```bash
# macOS / Windows — install Docker Desktop
# https://www.docker.com/products/docker-desktop/

# Linux (Ubuntu/Debian)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker
```

Verify the install:

```bash
docker --version
# Docker version 24.0.5, build ced0996

docker run hello-world
# Should print: Hello from Docker!
```

## The Core Workflow

```bash
# 1. Pull an image from Docker Hub
docker pull nginx

# 2. Run a container from that image
docker run -p 8080:80 nginx

# 3. Visit http://localhost:8080 — nginx is running in a container
```

That's it. No installation of nginx on your machine. No version conflicts. Just a container.

---

## References

- [Docker Official Documentation — Get Started](https://docs.docker.com/get-started/) — Docker's own beginner guide covering installation and core concepts
- [Docker in 100 Seconds](https://www.youtube.com/watch?v=Gjnup-PuquQ) — Fireship's concise video explanation of what Docker is and why it matters
- [Containers vs VMs — IBM Technology](https://www.youtube.com/watch?v=cjXI-yxqGTI) — Visual explanation of the architectural difference between containers and virtual machines
