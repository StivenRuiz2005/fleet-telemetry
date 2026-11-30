# Fleet Telemetry: sistema de monitoreo de flotas GPS

Prototipo funcional de un sistema que recibe coordenadas GPS de vehículos, calcula su estado en tiempo real (**En movimiento**, **Detenido** o **Sin señal**) y lo muestra en un panel web con mapa.

Hecho para la prueba técnica de JUNIOR Fullstack Developer.

- **Video de sustentación:** https://youtu.be/wjYxvdATo0o
- **Repositorio:** https://github.com/StivenRuiz2005/fleet-telemetry

---

## Qué incluye

| Pieza                   | Tecnología                   | Carpeta          |
| ----------------------- | ---------------------------- | ---------------- |
| API REST                | NestJS (TypeScript)          | `apps/api`       |
| Panel de control        | Angular + Leaflet            | `apps/web`       |
| Simulador de telemetría | Node.js + TypeScript (`tsx`) | `apps/simulator` |

Todo vive en un único repositorio (monorepo con npm workspaces).

---

## Cómo correrlo

### Opción 1: con Docker (un solo comando)

```bash
docker compose up --build
```

Levanta la API, el panel web y el simulador. Después abre **http://localhost:4200**.

Al arrancar, VH-002 aparece como "Detenido" desde el primer dato, porque repite siempre la misma coordenada. VH-003 deja de transmitir a propósito, así que el estado "Sin señal" aparece pasados unos 3 minutos desde que arrancó el simulador.

### Opción 2: sin Docker

Requiere Node 24.9 o superior (`nvm use` lo selecciona con el `.nvmrc` incluido). Con Docker no hace falta instalar Node.

```bash
npm install
npm run api:dev      # terminal 1: API en http://localhost:3000
npm run web:dev      # terminal 2: panel en http://localhost:4200
npm run simulator    # terminal 3: envía datos GPS simulados
```

Cada `run` va en su propia terminal porque son procesos que quedan corriendo.

### Otros comandos útiles

```bash
npm run api:test        # tests unitarios del backend
npm run api:test:e2e    # tests e2e de los endpoints
```

Los tests de Jest muestran un `ExperimentalWarning` sobre "VM Modules". Es normal: NestJS 12 es solo ESM y Jest necesita ese modo para cargarlo.

---

## API

| Método   | Ruta            | Respuesta                                               |
| -------- | --------------- | ------------------------------------------------------- |
| `POST`   | `/gps`          | `201` si es válido, `400` con mensaje descriptivo si no |
| `GET`    | `/vehicles`     | `200` con la lista (puede ser `[]`)                     |
| `GET`    | `/vehicles/:id` | `200`, o `404` si no existe                             |
| `DELETE` | `/vehicles/:id` | `204`, o `404` si no existe                             |

Ejemplo:

```bash
curl -X POST http://localhost:3000/gps \
  -H "Content-Type: application/json" \
  -d '{"vehicle_id":"VH-001","lat":4.7110,"lng":-74.0721,"timestamp":"2026-01-01T10:00:00Z"}'
```

### Cómo se calcula el estado

| Estado        | Condición                                                        |
| ------------- | ---------------------------------------------------------------- |
| Sin señal     | No se recibe nada del vehículo hace más de 2 minutos             |
| En movimiento | Llegaron coordenadas distintas en los últimos 60 segundos        |
| Detenido      | Hay señal, pero la coordenada no cambió durante el último minuto |

> **Simplificación conocida:** el enunciado define "Detenido" como la misma coordenada durante más de 1 minuto. Mi implementación lo aproxima como "no hubo cambios de coordenada en el último minuto", así que un vehículo recién creado aparece como Detenido sin haber esperado un minuto. Una versión más estricta guardaría desde cuándo lleva quieto.

---

## Arquitectura y por qué la elegí

### Monorepo

Backend, frontend y simulador están en un solo repositorio con npm workspaces. Así se instalan las dependencias con un solo `npm install`, el historial cuenta toda la historia del proyecto y quien lo evalúa clona una sola vez.

### Backend: arquitectura limpia por capas

```
apps/api/src/
├── domain/          Entidades y reglas de negocio (Vehicle, Position, estados).
│                    No importa nada de NestJS.
├── application/     Casos de uso (registrar posición, listar, consultar, eliminar).
├── infrastructure/  Implementación del almacenamiento (repositorio en memoria).
└── presentation/    Controllers, DTOs de validación y filtros HTTP.
```

La regla que seguí es que **las dependencias solo apuntan hacia adentro**: el dominio no sabe que existe NestJS ni HTTP. La capa de aplicación depende de una _interfaz_ (`VehicleRepository`) y no de la implementación concreta; NestJS decide cuál inyectar en `AppModule`.

Por qué la elegí: la lógica importante de esta prueba (calcular estados) queda aislada y se puede probar sin levantar un servidor, y cambiar el almacenamiento no obliga a tocar las reglas.

### Decisiones concretas del backend

- **El estado se calcula al consultar, no se guarda.** Si se guardara, un vehículo que deja de transmitir quedaría "En movimiento" para siempre, porque nada dispararía la actualización. Calcularlo en cada `GET` siempre es correcto.
- **La hora actual se pasa como parámetro (`now`)** en vez de llamar a `new Date()` dentro de la lógica. Así los tests prueban el paso de minutos sin esperarlos.
- **Uso la hora en que el servidor recibió el dato (`receivedAt`)** para decidir "sin señal", y no el `timestamp` que manda el cliente. El reloj del cliente puede estar mal o traer fechas antiguas, como el ejemplo del enunciado, que es de 2025.
- **`Vehicle` es el agregado raíz.** Las posiciones solo se manipulan a través de él, así que las reglas de estado viven en un único lugar.
- **Solo conservo las posiciones de los últimos 2 minutos** por vehículo. Guardar más no cambia ningún estado y haría crecer la memoria sin límite.
- **Un error de dominio (`VehicleNotFoundError`) y un filtro** traducen "no encontrado" a HTTP 404. Los casos de uso no dependen de excepciones HTTP.

### Almacenamiento: en memoria

Usé un `Map` en memoria. El enunciado lo permite y encaja con este prototipo: los datos son posiciones simuladas y efímeras, y no obliga a quien evalúa a instalar una base de datos.

**Limitación que acepto conscientemente:** al reiniciar la API se pierden todos los vehículos, y reaparecen cuando el simulador vuelve a enviar datos. Gracias al patrón repositorio, pasar a SQLite o Postgres implicaría crear una nueva implementación de `VehicleRepository` y cambiar una línea en `AppModule`.

### Frontend

- **Servicio y componentes separados.** `VehicleApiService` es la única pieza que conoce HTTP y la URL. `VehicleStore` guarda el estado con signals. Los componentes de lista y mapa solo reciben datos por `input` y no saben de dónde vienen.
- **Polling cada 5 segundos** con `exhaustMap` (no se acumulan peticiones si la API tarda) y `catchError` dentro del flujo (un error de red no detiene el polling). Si falla, se conservan los últimos datos y se muestra un aviso, en vez de vaciar la pantalla.
- **Mapa con Leaflet y marcadores `divIcon`.** Evité los iconos por defecto, que se rompen con el bundler de Angular, y de paso el color del marcador refleja el estado. Los marcadores se reutilizan entre refrescos para que no parpadeen.
- **El popup se construye con `textContent`**, no con HTML concatenado, para que un `vehicle_id` malicioso no pueda inyectar código.
- **El estado se muestra con color y texto**, no solo con color.

### Por qué polling y no SSE/WebSockets

Elegí polling por simplicidad y robustez. Hay un matiz que pesó en la decisión: el estado depende del paso del tiempo (un vehículo pasa a "Sin señal" sin que llegue ningún dato), así que con SSE el servidor igual tendría que emitir periódicamente. SSE sería la evolución natural, y como el polling está aislado en `VehicleStore`, cambiarlo no afectaría a los componentes.

### Simulador

Script independiente que solo habla HTTP, como lo haría un dispositivo real. No comparte código con la API.

- 4 vehículos simultáneos, cada uno con su propio temporizador (intervalo aleatorio de 3 a 5 segundos).
- `VH-002` se queda estático para mostrar el estado "Detenido".
- `VH-003` deja de transmitir a propósito durante 3 de cada 4 minutos para mostrar "Sin señal". En esos periodos no cumple la frecuencia de 3 a 5 segundos, y es intencional.
- Cerca del 10 % de los requests se corrompen, eligiendo al azar entre 6 tipos de error (campo faltante, latitud o longitud fuera de rango, fecha inválida, id vacío, latitud no numérica). Es probabilístico: en muestras cortas el porcentaje varía, y en muestras largas se acerca al 10 %.
- Si la API no responde, registra el error y sigue; no se cae.

---

## Tests

40 tests en total: 22 en el backend y 18 en el frontend.

### Backend (22)

La lógica de negocio vive aquí, así que es donde más pruebas hay.

- **8 unitarios del dominio (`Vehicle`):** los tres estados, el borde exacto de los 2 minutos y el descarte de posiciones antiguas. La hora se pasa como parámetro, así que no hay que esperar minutos reales.
- **7 unitarios de casos de uso:** crear, listar, consultar y eliminar, incluyendo los errores. Usan el repositorio en memoria real, sin mocks.
- **7 e2e:** los códigos HTTP de la tabla del enunciado (201, 400 en tres variantes, 200, 404 y 204).

### Frontend (18)

- **`VehicleStore` (4):** guarda los datos, repite la consulta cada 5 segundos, sobrevive a un error del servidor conservando los últimos datos y no lanza una petición nueva mientras otra sigue pendiente.
- **`VehicleList` (5):** mensaje de lista vacía, una tarjeta por vehículo y la clase de color correcta para cada estado.
- **`VehicleMap` (3):** un marcador por vehículo, reutilización del marcador cuando se mueve y eliminación cuando el vehículo deja de reportar.
- **`LastUpdate` (4):** estado "Cargando", conteo de segundos, singular de "1 segundo" y aviso de pérdida de conexión.
- **`App` (2):** inicia el polling al crearse y muestra el título y la lista.

### Cómo correrlos

```bash
npm run api:test                         # unitarios del backend
npm run api:test:e2e                     # e2e del backend
npm test --workspace=apps/web -- --watch=false   # frontend
```

Los tests del backend requieren Node 24.9 o superior, porque NestJS 12 es solo ESM y Jest necesita cargarlo con `require(esm)`. También muestran un `ExperimentalWarning` sobre "VM Modules", que es normal.

### Qué no está cubierto

El simulador no tiene tests propios: se valida ejecutándolo contra la API y observando las respuestas (201 y 400).

---

## Pregunta de reflexión: eliminar un vehículo con caché y base de datos

> Si existiera tanto un caché (Redis) como una base de datos persistente, ¿qué debería garantizar al eliminar un vehículo para evitar inconsistencias entre ambos?

Lo que hay que garantizar es que, después de eliminarlo, **ninguna lectura pueda devolver el vehículo**, venga del caché o de la base de datos. Lo pensaría así:

1. **El orden importa.** Borraría primero en la base de datos, que es la fuente de verdad, y después invalidaría el caché. Si lo hago al revés, una lectura que llegue en medio ve el caché vacío, consulta la base de datos (donde el vehículo aún existe) y vuelve a cachearlo, con lo que el dato "revive".
2. **Pueden fallar a medias.** No existe una transacción real que cubra a Redis y a la base de datos a la vez. Si borro en la base de datos y falla la invalidación del caché, el vehículo seguiría apareciendo. Por eso haría reintentos de la invalidación y le pondría un TTL (tiempo de expiración) corto al caché como red de seguridad: aunque algo falle, el dato viejo desaparece solo.
3. **Hay que aceptar una ventana corta de inconsistencia** (consistencia eventual) y reducirla. Para que no se pierda la intención de invalidar si el proceso se cae justo después de borrar, se puede guardar esa tarea pendiente (patrón _outbox_) y procesarla después.
4. **Hay condiciones de carrera.** Una lectura concurrente puede volver a cachear el dato justo antes de que lo invalide. Un TTL corto o una marca de "borrado" que las lecturas respeten ayudan a evitarlo.
5. **No basta con la clave del vehículo.** También hay que invalidar lo derivado, por ejemplo la lista completa de vehículos si está cacheada, o seguiría mostrando el eliminado.

---

## Reporte de IA

### 1. ¿Qué herramientas de IA usé?

Usé **Claude (de Anthropic)** a través de su chat web como asistente durante todo el proyecto. No usé otras herramientas de IA.

### 2. ¿Para qué tareas me apoyé en la IA?

- **Arquitectura:** proponer las capas de la arquitectura limpia y basado en eso elegir mi esquema de trabajo.
- **Código base:** primeras versiones del backend, el simulador, el frontend y los Dockerfiles, que luego fui probando y ajustando.
- **Tests:** estructura de los tests unitarios y e2e del backend, y los specs del frontend.
- **Diagnóstico de errores:** interpretar mensajes de compilación, de Jest y del navegador. Este fue el punto donde mas me aporto la IA, en interpretacion de errores y encontrar algunos fallos logicos.
- **Diseño visual:** el CSS del panel final.

Fui avanzando paso a paso, pidiendo que me explicara cada decisión que me recomendara, y probé cada paso antes de pasar al siguiente. Las decisiones de qué usar (por ejemplo, almacenamiento en memoria o polling en lugar de SSE) las tomé yo después de discutir las alternativas.

### 3. Errores de la IA que encontré y cómo los corregí

**Error principal: el script de tests rompió Jest.**
Al correr `npm run api:test` me salió un error de ruta (`jest/bin/jest.js` no existía en `apps/api/node_modules`), porque con workspaces las dependencias se instalan en la raíz. La IA me sugirió cambiar el script a `"test": "jest"`. Eso eliminó el error de ruta, pero también quitó el flag `--experimental-vm-modules`, y al ejecutarlo aparecieron fallos nuevos: _"Must use import to load ES Module"_.

El problema de fondo era que NestJS 12 se publica solo como ESM, y Jest necesita ese modo para cargarlo. Lo corregí volviendo al script original con la ruta ajustada: `node --experimental-vm-modules ../../node_modules/jest/bin/jest.js`. Los 22 tests pasaron. La lección fue que "arreglar el error que se ve" puede esconder el error real, y que hay que ejecutar y leer la salida completa antes de dar algo por resuelto.

**Segundo error: el panel no se refrescaba aunque el polling funcionaba.**
La IA me dio los cambios del polling repartidos entre `app.ts` y `app.html`, y en mi `app.html` quedó una línea de la versión anterior (`[vehicles]="vehicles()"`) en lugar de `store.vehicles()`. El contador de actualización sí se reiniciaba (usaba `store`), pero la tabla y el mapa se quedaban congelados porque leían una señal vieja que consultaba la API una sola vez. Lo encontré con una prueba de aislamiento: puse un bloque temporal que mostraba el JSON del store y comparé con lo que recibían los componentes hijos.
**Otros ajustes menores:**

- El asistente de creación de NestJS instaló paquetes opcionales que no necesitaba (`@nestjs/observe` y `@nestjs/mau`). Detecté que no se usaban en `src` y los desinstalé.
- Un archivo de caché de TypeScript (`tsbuildinfo`) quedó versionado. Lo agregué al `.gitignore` y lo saqué del repositorio.
- Las instrucciones asumían que el frontend se llamaba "AngularJS", que es la versión 1.x y está descontinuada. Usé Angular moderno.

---

## Mejoras futuras

- Sustituir el polling por **SSE**, con la salvedad del estado calculado por tiempo.
- Persistencia real (SQLite o Postgres) con una segunda implementación del repositorio.
- URL de la API configurable por entorno en el frontend (hoy está fija en `localhost:3000`).
- Tests del simulador.
- Hacer que los tests del backend funcionen también en Node 20 y 22 (hoy requieren Node 24.9).
- Autenticación del endpoint `POST /gps`.
