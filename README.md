# RapidoCourier

![Java 17](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-6DB33F?logo=springboot&logoColor=white)
![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2025.0-6DB33F?logo=spring&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

A full-stack **microservices courier and parcel-tracking platform** built with Spring Boot 3, Spring Cloud, HashiCorp Vault, PostgreSQL (database-per-service), Docker Compose, and React.

Centralized configuration is served from [`RAgredaIpar/config-repo`](https://github.com/RAgredaIpar/config-repo).

---

## Architecture

```mermaid
flowchart LR
    FE["React Frontend (Vite)"] --> GW["API Gateway (:8080)"]
    GW --> EU["Eureka Server (:8761)"]
    GW --> CS["Config Server (:8888)"]
    GW --> VT["HashiCorp Vault (:8200)"]

    GW --> SEC["Security Service (:8084)"]
    GW --> CLI["Cliente Service (:8081)"]
    GW --> PAQ["Paquete Service (:8082)"]
    GW --> TRK["Tracking Service (:8083)"]

    PAQ -. "OpenFeign" .-> CLI
    PAQ -. "OpenFeign (afterCommit)" .-> TRK
    TRK -. "OpenFeign + Resilience4j" .-> PAQ

    SEC --> DB1[("postgres-security")]
    CLI --> DB2[("postgres-cliente")]
    PAQ --> DB3[("postgres-paquete")]
    TRK --> DB4[("postgres-tracking")]
```

---

## Key Features

- **Database-per-Service Microservices:** Isolated PostgreSQL 15 databases for Security, Customers, Packages, and Tracking.
- **Zero-Trust Internal Gateway Authentication:** API Gateway validates JWTs (secrets loaded from HashiCorp Vault), strips spoofed headers, and injects `X-User-Email`, `X-User-Role`, and a constant-time-verified `X-Gateway-Secret` header. Direct requests to internal services without the secret are rejected with `403`.
- **RBAC & IDOR Protection:** Strict `ADMIN`, `OPERADOR`, and `CLIENTE` role enforcement across all services. Clients can only query their own packages and tracking history.
- **Resilient Inter-Service Communication:** OpenFeign clients propagate user context and `X-Gateway-Secret`. Resilience4j circuit breakers ignore `4xx` business errors so invalid state transitions (`409`) never trip the breaker.
- **Strict Package State Machine:** Enforces valid transitions (`REGISTRADO → EN_ALMACEN → EN_RUTA → ENTREGADO`, or `REGISTRADO/EN_ALMACEN → CANCELADO`) and rejects terminal-state mutations with `409 Conflict`.
- **Dynamic Tariff Calculation & Category Validation:** Calculates shipping cost based on weight, declared value, and category surcharges, validating category existence and rejecting self-sent packages.
- **Post-Commit Initial Tracking:** Uses `TransactionSynchronizationManager.afterCommit()` to emit the initial `REGISTRADO` tracking event only after the package transaction commits.
- **Standardized Error Handling:** Centralized `@RestControllerAdvice` returning consistent `ApiResponse` JSON payloads (`400`, `401`, `403`, `404`, `409`, `502`, `500`).

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Java 17, Spring Boot 3.5.14, Spring Cloud 2025.0.0, Spring Security, Spring Data JPA, OpenFeign, Resilience4j, JJWT, Lombok, ModelMapper |
| **Infrastructure** | Netflix Eureka, Spring Cloud Config, Spring Cloud Gateway (WebFlux), HashiCorp Vault 1.13, PostgreSQL 15, Docker Compose |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, Axios, React Router 7 |
| **Testing** | JUnit 5, Mockito, H2 (in-memory integration tests) |

---

## Quick Start (Docker Compose)

### Prerequisites

- **JDK 17** (required for Maven compilation and Lombok annotation processing)
- **Maven 3.9+**
- **Docker** & **Docker Compose**
- **Node.js 20+** (only needed to run the React frontend)

### 1. Clone and configure environment variables

```bash
git clone https://github.com/RAgredaIpar/rapidocourier.git
cd rapidocourier
cp .env.example .env
```

Edit `.env` if you want custom secrets (defaults work out of the box for local development):

| Variable | Description | Default (dev) |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | Password for all PostgreSQL containers | `changeme` |
| `VAULT_TOKEN` | Dev root token for HashiCorp Vault | `dev_root_token` |
| `JWT_SECRET` | 64-char hex signing key seeded into Vault | dev key in compose |
| `RENIEC_API_TOKEN` | Optional API token for live Peruvian DNI lookup | empty |
| `INTERNAL_GATEWAY_SECRET` | Shared secret between Gateway and services | `dev-internal-secret` |
| `GATEWAY_PORT` | Host port exposed by `api-gateway` | `8080` |

### 2. Build all 8 Maven modules (JDK 17)

The Dockerfiles package the pre-built JARs from each service's `target/` directory, and each JVM container is capped at `JAVA_TOOL_OPTIONS=-Xms64m -Xmx256m` for lightweight local execution.

**Linux / macOS (Bash):**

```bash
(cd common && mvn -B clean install)
for svc in eureka-server config-server api-gateway security-service cliente-service paquete-service tracking-service; do
  (cd "$svc" && mvn -B clean package -DskipTests)
done
```

**Windows (PowerShell):**

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"; $env:Path = "$env:JAVA_HOME\bin;$env:Path"
Push-Location common; mvn -B clean install; Pop-Location
foreach ($svc in "eureka-server","config-server","api-gateway","security-service","cliente-service","paquete-service","tracking-service") {
    Push-Location $svc; mvn -B clean package -DskipTests; Pop-Location
}
```

### 3. Start the stack with Docker Compose

```bash
docker compose up --build -d
```

Wait until Eureka (`http://localhost:8761`) shows all 5 services as `UP`:
- `API-GATEWAY` (`:8080`)
- `CLIENTE-SERVICE` (`:8081`)
- `PAQUETE-SERVICE` (`:8082`)
- `TRACKING-SERVICE` (`:8083`)
- `SECURITY-SERVICE` (`:8084`)

### 4. Seeded Development Users

All seeded users created by `security-service`'s `DataInitializer` share the password **`Segura123!`**:

| Email | Role |
| --- | --- |
| `admin@rapidocourier.pe` | `ADMIN` |
| `operador@rapidocourier.pe` | `OPERADOR` |
| `rodrigo@gmail.com` | `CLIENTE` |
| `natali@gmail.com` | `CLIENTE` |

### 5. Run the Frontend (Optional)

```bash
cd rapidocourier-frontend
npm install
npm run dev
```

Vite proxies `/api` requests directly to `http://localhost:8080`.

### 6. Stop and clean up

```bash
docker compose down -v
```

---

## API Endpoints

All requests go through the API Gateway at `http://localhost:8080`:

| Service | Method | Path | Allowed Roles |
| --- | --- | --- | --- |
| Auth | `POST` | `/api/v1/auth/login` | Public |
| Auth | `POST` | `/api/v1/auth/register` | `ADMIN` |
| Clientes | `GET` | `/api/v1/clientes` | `ADMIN`, `OPERADOR` |
| Clientes | `GET` | `/api/v1/clientes/{id}` | Authenticated |
| Clientes | `POST` | `/api/v1/clientes` | `ADMIN`, `OPERADOR` |
| Clientes | `PUT` | `/api/v1/clientes/{id}` | `ADMIN`, `OPERADOR` |
| Clientes | `DELETE` | `/api/v1/clientes/{id}` | `ADMIN` |
| Categorias | `GET` | `/api/v1/categorias` | Authenticated |
| Paquetes | `GET` | `/api/v1/paquetes` | Authenticated (filtered for `CLIENTE`) |
| Paquetes | `GET` | `/api/v1/paquetes/{id}` | `ADMIN`, `OPERADOR`, owner `CLIENTE` |
| Paquetes | `POST` | `/api/v1/paquetes` | `ADMIN`, `OPERADOR` |
| Paquetes | `PUT` | `/api/v1/paquetes/{id}/estado` | `ADMIN`, `OPERADOR` |
| Paquetes | `DELETE` | `/api/v1/paquetes/{id}` | `ADMIN` |
| Tracking | `POST` | `/api/v1/tracking` | `ADMIN`, `OPERADOR` |
| Tracking | `GET` | `/api/v1/tracking/paquete/{paqueteId}` | `ADMIN`, `OPERADOR`, owner `CLIENTE` |

---

## Running Tests

Run the full unit and context-load test suite across all 8 modules (uses H2 for JPA services, no external DB or Vault required):

```bash
(cd common && mvn -B clean install)
for svc in eureka-server config-server api-gateway security-service cliente-service paquete-service tracking-service; do
  (cd "$svc" && mvn -B clean verify)
done
```

Current test coverage: **52/52 tests passing** (`common`: 11, `eureka-server`: 1, `config-server`: 1, `api-gateway`: 5, `security-service`: 6, `cliente-service`: 10, `paquete-service`: 10, `tracking-service`: 8).

---

## License

This project is licensed under the [MIT License](LICENSE).
