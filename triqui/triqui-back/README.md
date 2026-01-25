# Triqui Backend (BO3)

Backend para Triqui (tic-tac-toe) de 2 jugadores con salas por código y partida BO3 (Best of 3).

## Características

- Partida BO3 (Best of 3): Hasta 3 juegos por partida, gana el primero en ganar 2
- Sistema de salas con códigos de 6 caracteres
- Persistencia de datos completa (salas, jugadores, juegos, movimientos y resultados)
- Validación robusta con Zod
- Manejo de errores estructurado
- Pruebas unitarias e integradas
- Arquitectura limpia y escalable
- Transacciones de base de datos para evitar condiciones de carrera

## Tecnologías

- Node.js 20+
- TypeScript
- Express
- Prisma ORM
- SQLite (archivo local `dev.db`)
- Zod (validación)
- Vitest (tests)
- ESLint + Prettier

## Instalación

1. Clona el repositorio
2. Instala las dependencias:

```bash
npm install
```

3. Configura las variables de entorno:

```bash
cp .env.example .env
```

4. Genera los modelos de Prisma:

```bash
npx prisma generate
```

5. Ejecuta las migraciones:

```bash
npx prisma migrate dev
```

## Ejecución

### Desarrollo

```bash
npm run dev
```

### Producción

```bash
npm run build
npm start
```

## Endpoints

### Crear Sala (Jugador 1)

`POST /api/matches`

Body:
```json
{ "playerName": "Juan" }
```

Response:
```json
{
  "code": "A1B2C3",
  "matchId": "...",
  "player": { "id": "...", "symbol": "X" }
}
```

### Unirse a Sala (Jugador 2)

`POST /api/matches/join`

Body:
```json
{ "code": "A1B2C3", "playerName": "Ana" }
```

Response:
```json
{
  "matchId": "...",
  "players": [
    { "id": "...", "symbol": "X" },
    { "id": "...", "symbol": "O" }
  ],
  "currentGame": {
    "gameNumber": 1,
    "board": [null,null,null,null,null,null,null,null,null],
    "nextTurnPlayerId": "..."
  }
}
```

### Obtener Estado Actual

`GET /api/matches/:code`

### Hacer Movimiento

`POST /api/matches/:code/move`

Body:
```json
{ "playerId": "...", "position": 4 }
```

## Validaciones

- `playerName`: string opcional, min 1 si viene
- `code`: string length 6
- `position`: int 0..8
- `playerId`: string cuid

Errores 409:
- `ROOM_FULL`
- `NOT_YOUR_TURN`
- `CELL_OCCUPIED`
- `MATCH_FINISHED`
- `GAME_FINISHED`

Formato de error:
```json
{ "error": { "code": "NOT_YOUR_TURN", "message": "..." } }
```

## Pruebas

Ejecutar todas las pruebas:

```bash
npm test
```

Ejecutar pruebas en modo observador:

```bash
npm run test:watch
```

## Arquitectura

- `src/domain/`: Tipos y reglas de negocio
- `src/repositories/`: Acceso a datos
- `src/services/`: Lógica de negocio
- `src/controllers/`: Controladores de Express
- `src/routes/`: Definición de rutas
- `src/middlewares/`: Middleware de Express
- `src/utils/`: Funciones de utilidad
- `src/config/`: Configuración
- `tests/`: Pruebas unitarias e integradas

## Funcionamiento del Juego

1. **Creación de Sala**: El Jugador 1 crea una sala y recibe un código de 6 caracteres
2. **Unión a Sala**: El Jugador 2 se une usando el código compartido
3. **Inicio del Juego**: Comienza el Juego 1 con el jugador X iniciando
4. **Juego por Turnos**: Los jugadores hacen movimientos alternos
5. **Fin del Juego**:
   - Se detecta ganador (3 en línea) o empate (tablero lleno)
   - El ganador acumula una victoria
6. **Continuación de la Serie**:
   - Si nadie tiene 2 victorias, comienza el siguiente juego
   - Si alguien alcanza 2 victorias, la partida termina

## Seguridad y Validaciones

- Validación de turnos (solo el jugador activo puede mover)
- Verificación de celdas disponibles (no se puede sobrescribir un movimiento)
- Control de estado de juego (no se pueden hacer movimientos en juego terminado)
- Validación de códigos de sala y IDs de jugador
- Transacciones de base de datos para evitar condiciones de carrera concurrentes