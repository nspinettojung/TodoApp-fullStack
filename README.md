# TodoApp (full stack)

Aplicación de lista de tareas con **Angular 18** (SPA, client-side rendering) y **Spring Boot 3.3.2** (Java 17). Permite crear, listar, editar y eliminar tareas.

## Estructura

```
server/            API REST (Spring Boot, JPA, H2/MySQL)
cliente/TodoApp/   Frontend (Angular 18)
```

## Requisitos

- JDK 17 o superior (el proyecto compila con `release 17`; verificado con JDK 25).
- Node.js 20+ y npm.
- MySQL solo si quieres usar el perfil `prod` (el perfil por defecto usa H2 en memoria).

## Arranque rápido

### 1. Backend

```powershell
cd server
.\mvnw.cmd spring-boot:run
```

En macOS/Linux: `./mvnw spring-boot:run`.

Arranca con el perfil `dev` y H2 en memoria (no necesitas MySQL):

- API: http://localhost:8080/api/tasks
- Consola H2: http://localhost:8080/h2-console (JDBC URL `jdbc:h2:mem:todoapp`, usuario `sa`, sin contraseña)

### 2. Frontend

```powershell
cd cliente/TodoApp
npm ci
npm start
```

Abre http://localhost:4200. El backend debe estar levantado antes, porque el frontend consume la API en `http://localhost:8080`.

## Perfil de MySQL (opcional)

```powershell
$env:SPRING_PROFILES_ACTIVE = "prod"
$env:DB_URL = "jdbc:mysql://localhost:3306/todoapp?useSSL=false&serverTimezone=UTC"
$env:DB_USER = "root"
$env:DB_PASSWORD = "tu-password"
cd server
.\mvnw.cmd spring-boot:run
```

Variables disponibles:

| Variable | Por defecto | Uso |
|---|---|---|
| `SPRING_PROFILES_ACTIVE` | `dev` | `dev` (H2) o `prod` (MySQL) |
| `DB_URL` / `DB_USER` / `DB_PASSWORD` | — | Conexión MySQL en `prod` |
| `DB_DDL_AUTO` | `update` | Estrategia Hibernate en `prod` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200` | Orígenes permitidos por la API |

Si despliegas el frontend en otra URL, cambia `apiBaseUrl` en `cliente/TodoApp/src/environments/environment.production.ts`.

## API REST

Base: `/api/tasks`

| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| `GET` | `/api/tasks` | — | `200` con `[{ "id": 1, "task": "Comprar leche" }]` |
| `POST` | `/api/tasks` | `{ "task": "Comprar leche" }` | `201` con la tarea creada y cabecera `Location` |
| `PUT` | `/api/tasks/{id}` | `{ "task": "Nuevo texto" }` | `200` con la tarea actualizada |
| `DELETE` | `/api/tasks/{id}` | — | `204` sin contenido |

Errores:

- `404` si el id no existe: `{ "status": 404, "message": "Task with id 99 not found", "fieldErrors": {} }`
- `400` si el campo `task` está vacío o supera 255 caracteres: `{ "status": 400, "message": "Validation failed", "fieldErrors": { "task": "..." } }`

Las respuestas usan DTOs (`TaskRequest` / `TaskResponse`); la entidad JPA no se expone.

## Tests y build

```powershell
# Backend (14 tests, H2, sin MySQL)
cd server
.\mvnw.cmd test

# Frontend (14 tests)
cd cliente/TodoApp
npx ng test --watch=false --browsers=ChromeHeadless
npm run build
```

`npm run build` genera solo archivos estáticos en `cliente/TodoApp/dist/todo-app/browser` (índice, JS, CSS y assets), sin bundle de servidor. Para previsualizarlos, sírvelos con cualquier servidor estático, por ejemplo:

```powershell
cd cliente/TodoApp
npx serve dist/todo-app/browser
```

El backend se empaqueta con `.\mvnw.cmd package`.

## Notas de diseño

- El servicio valida existencia antes de editar/borrar y lanza `TaskNotFoundException`, traducida a `404` por `ApiExceptionHandler`.
- Las escrituras usan `@Transactional`; las lecturas `@Transactional(readOnly = true)` y `spring.jpa.open-in-view=false`.
- El frontend mantiene el estado de edición por fila (`editingTaskId`) y un borrador local, por lo que una petición fallida no altera la fila mostrada.
- Los tests del frontend simulan HTTP (`HttpTestingController`) y los del backend usan MockMvc y Mockito.
