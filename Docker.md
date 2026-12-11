# Docker

Tenemos tres contenedores: el frontend, el backend y la base de datos (MariaDB).
`docker-compose.yml` los levanta juntos dentro de una red interna en la que cada uno
encuentra a los otros por su nombre (`backend`, `database`).

Desde fuera solo se entra por el frontend. El backend no tiene ningún puerto
abierto: las peticiones a `/api/...` le llegan a través de nginx en producción o de
Vite en desarrollo. Gracias a eso no hemos tenido que pelearnos con CORS y la cookie
de la sesión funciona a la primera.

## Antes de empezar

- Docker Desktop instalado y abierto. Si está cerrado, sale un error tipo
  `failed to connect to the docker API`.
- El `.env` en la raíz, copiado de `.env.example`.

## El menú

```bash
node docker.js
```

1. Desarrollo, en http://localhost:5173
2. Producción, en http://localhost:8081
3. Parar los contenedores
4. Pausarlos
5. Reanudarlos
6. Borrar los contenedores (los datos se quedan)
7. Borrar los contenedores y la base de datos (pide confirmación)

Si alguien prefiere los comandos a mano, desarrollo es:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

y producción:

```bash
docker compose up --build -d
```

`docker compose down` lo para y borra los contenedores, y con `-v` también se lleva
la base de datos.

## Desarrollo y producción

En desarrollo, la carpeta del proyecto está montada dentro de los contenedores, así
que cada vez que guardas se nota al momento: Vite refresca la página (HMR, viene de
serie con Vite) y nodemon reinicia el backend. Solo hay que reconstruir si se instala
una librería nueva o se toca un Dockerfile.

En Windows, Docker no avisa al contenedor cuando cambia un archivo de la carpeta
montada. Por eso Vite tiene `usePolling: true` en `vite.config.js` y nodemon arranca
con `-L`: los dos miran los archivos cada poco en vez de esperar el aviso. Sin eso,
el backend se queda con el código viejo hasta que lo reinicias.

En producción el frontend se compila y lo sirve nginx, y el código queda copiado
dentro de la imagen, así que cualquier cambio pide volver a construir.

`docker-compose.dev.yml` no repite todo el compose: solo cambia lo necesario (otro
Dockerfile, los volúmenes con el código y el puerto 5173).

## La base de datos

La base de datos en sí la crea MariaDB la primera vez que arranca, con los datos
del `.env`. Las tablas las crea el backend al arrancar aplicando las migraciones
(`backend/src/migrations/`), y justo después descarga los personajes si la tabla
está vacía.

Todo se guarda en el volumen `mariadb_data`, así que no se pierde aunque paremos o
borremos los contenedores.

Para cambiar una tabla **no se edita la migración que ya existe**: se crea otra
nueva. Cada migración se aplica una sola vez y queda apuntada en la tabla
`migraciones`, así que al hacer pull y arrancar, el backend aplica solo las que os
falten sin borrar ningún dato. Cómo se hace está en
[backend/README.md](backend/README.md#migraciones).

## Cuando algo falla

**`ports are not available`**: algún programa ya está usando el 8081 o el 5173. Se
cierra, o se cambia el número de la izquierda en el compose (`"8082:80"`).

**502 Bad Gateway al llamar a `/api`**: el backend se ha caído. `docker compose logs -f backend`
dice por qué.

**En Windows arranca y en Linux no**: casi siempre es un `import` con mayúsculas que
no coinciden con el nombre del archivo. A Windows le da igual, a Linux no. Nos pasó
con un archivo de la carpeta `config`.

**404 al recargar `/equipos` en producción**: nginx necesita
`try_files $uri $uri/ /index.html;`. Ya está en `frontend/nginx.conf`.

**`Cannot find package 'sequelize'` (o cualquier otra librería) en desarrollo**:
el contenedor está usando un `node_modules` viejo. La opción 1 del menú ya lo
renueva; a mano, añadid `-V` al `up`.

**Falla `npm ci` al construir**: `package.json` y `package-lock.json` no coinciden. Un
`npm install` en esa carpeta y a construir otra vez.
