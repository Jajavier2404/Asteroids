# Triqui Frontend (Tic-Tac-Toe)

Frontend para el juego Triqui (Tic-Tac-Toe) en formato Best of 3 (BO3) que se conecta con el backend correspondiente.

## Características

- Interfaz web intuitiva para jugar Triqui
- Conexión con backend API REST
- Soporte para juego multijugador en tiempo real
- Vista de tablero 3x3 interactivo
- Seguimiento de puntajes y estado de juego
- Diseño responsive adaptable a dispositivos móviles

## Requisitos

- Node.js instalado (para correr el servidor de desarrollo)
- Backend de Triqui corriendo (ver instrucciones en el repositorio del backend)

## Instalación

1. Asegúrate de tener el backend corriendo en `http://localhost:3000` (o en la IP correspondiente)
2. Instala las dependencias:

```bash
npm install
```

## Configuración del Backend

Por defecto, el frontend intenta conectarse al backend en `http://localhost:3000`. Para conectar a un backend remoto o en otra IP:

1. Abre el archivo `js/config.js`
2. Modifica la constante `API_BASE_URL` para apuntar a tu servidor backend
3. Por ejemplo: `API_BASE_URL: 'http://192.168.1.100:3000/api'`

Alternativamente, puedes editar directamente el archivo `js/app.js` y cambiar la línea donde se define `API_BASE_URL`.

## Ejecución

### Desarrollo

Para iniciar el servidor de desarrollo:

```bash
node server.js
```

Luego abre tu navegador en `http://localhost:8080`

### Producción

Para producción, simplemente sirve los archivos estáticos con cualquier servidor web (Apache, Nginx, etc.)

## Cómo Jugar

1. **Crear Partida**: Ingresa tu nombre y haz clic en "Crear Partida". Recibirás un código de sala de 6 caracteres.
2. **Compartir Código**: Comparte este código con otro jugador.
3. **Unirse a Partida**: El segundo jugador ingresa el código de sala y su nombre, luego hace clic en "Unirse a Partida".
4. **Jugar**: Los jugadores se turnan para hacer movimientos en el tablero 3x3.
5. **Ganar**: El primer jugador en conseguir 3 en línea gana el juego. La partida termina cuando un jugador gana 2 juegos (BO3).

## Conexión Multi-dispositivo

Para jugar entre diferentes dispositivos en la misma red:

1. Asegúrate que el backend esté corriendo en una máquina accesible por la red
2. Encuentra la dirección IP de la máquina que corre el backend (por ejemplo, `192.168.1.100`)
3. Actualiza la URL del backend en `js/config.js` con la IP correcta (ej. `http://192.168.1.100:3000/api`)
4. Asegúrate que el puerto 3000 esté abierto en el firewall del servidor
5. Desde otros dispositivos, accede al frontend usando la IP del servidor frontend

## Configuración para diferentes entornos

### Desarrollo local
- Backend: `http://localhost:3000/api` (predeterminado)
- Frontend: `http://localhost:8080`

### Entorno local en red
- Backend: `http://[IP_DEL_SERVIDOR]:3000/api` (ej. `http://192.168.1.100:3000/api`)
- Frontend: `http://[IP_DEL_SERVIDOR_FRONTEND]:8080`

### Producción
- Backend: `https://tu-dominio.com/api`
- Actualiza `js/config.js` con la URL de producción

## API Endpoints Usados

- `POST /api/matches` - Crear nueva partida
- `POST /api/matches/join` - Unirse a partida existente
- `POST /api/matches/:code/move` - Hacer un movimiento
- `GET /api/matches/:code` - Obtener estado actual de la partida

## Solución de Problemas

- **Error de conexión**: Verifica que el backend esté corriendo y accesible
- **CORS errors**: Asegúrate que el backend tenga CORS habilitado para tu dominio
- **Código de sala inválido**: Verifica que el código ingresado sea correcto
- **Turnos incorrectos**: El sistema valida automáticamente los turnos

## Prueba de Conexión

Se incluye un archivo `test-connection.html` para verificar que el frontend puede comunicarse con el backend antes de jugar:

1. Abre `test-connection.html` en tu navegador
2. Ingresa la URL de tu backend (por ejemplo, `http://localhost:3000/api`)
3. Haz clic en "Probar Conexión"
4. El sistema te indicará si la conexión es exitosa o si hay errores

## Tecnologías

- HTML5
- CSS3
- JavaScript ES6+
- Express.js (para servidor de desarrollo)
- Fetch API (para comunicación con backend)