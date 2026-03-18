# Task Management Microservices

This project is a small Node.js microservices setup for managing users and tasks, with event-driven notification handling. The services run together through Docker Compose and communicate through MongoDB and RabbitMQ.

## Overview

The stack contains five containers:

| Service | Port | Role |
| --- | --- | --- |
| `user-service` | `3001` | Creates and lists users from MongoDB |
| `task-service` | `3003` | Creates and lists tasks, then publishes `task_created` events |
| `notification-service` | `3002` | Consumes `task_created` events from RabbitMQ |
| `mongo` | `27017` | Stores users and tasks |
| `rabbitmq` | `5672`, `15672` | Message broker and management UI |

## How The System Works

1. A client creates a user through `user-service`.
2. A client creates a task through `task-service`.
3. `task-service` saves the task in MongoDB.
4. `task-service` publishes a `task_created` event to RabbitMQ.
5. `notification-service` listens to that queue and processes the message.

This means task creation is not only saved to the database, it also triggers an asynchronous workflow. The notification service is event-driven, so it does not need to be called directly by the client when a task is created.

## Project Screenshot

![Task Management Microservices Screenshot](assets/Screenshot%202026-03-18%20164827.png)

The image above is included from the `assets` folder as a quick visual reference for the project running locally. Use it as a companion to the sections below: the README explains what each service does, while the screenshot gives a fast overview of the project in action.

## API Summary

### User Service

Base URL: `http://localhost:3001`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Simple service check |
| `GET` | `/User` | List all users |
| `POST` | `/User` | Create a new user |

Example request body:

```json
{
  "name": "Alice",
  "email": "alice@example.com"
}
```

### Task Service

Base URL: `http://localhost:3003`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Simple service check |
| `GET` | `/Task` | List all tasks |
| `POST` | `/Task` | Create a new task and publish an event |
| `GET` | `/health` | Shows whether RabbitMQ is connected |

Example request body:

```json
{
  "title": "Finish documentation",
  "description": "Update the README and verify the services"
}
```

### Notification Service

Base URL: `http://localhost:3002`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Simple service check |
| `GET` | `/health` | Shows whether RabbitMQ is connected |

The notification service does not expose task creation endpoints. Its main job is to consume `task_created` messages from RabbitMQ and log the notification payload.

## Run The Project

### Prerequisites

- Docker Desktop
- Docker Compose

### Start everything

```bash
docker compose up -d --build
```

### Check container status

```bash
docker compose ps
```

### Stop everything

```bash
docker compose down
```

## Quick Test

Create a user:

```powershell
$body = @{ name = "Alice"; email = "alice@example.com" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3001/User -ContentType 'application/json' -Body $body
```

Create a task:

```powershell
$body = @{ title = "Write docs"; description = "Document the microservices project" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3003/Task -ContentType 'application/json' -Body $body
```

Check task service health:

```powershell
Invoke-RestMethod -Method Get -Uri http://localhost:3003/health
```

Check notification service health:

```powershell
Invoke-RestMethod -Method Get -Uri http://localhost:3002/health
```

## Notes

- `task-service` and `notification-service` retry their RabbitMQ connection until the broker becomes available.
- MongoDB data is stored in the `mongo_data` Docker volume.
- `notification-service` currently logs notifications to the console. It can later be extended to send email, SMS, or push notifications.
- This project is a good starting point for learning service separation, container orchestration, and asynchronous messaging with RabbitMQ.
