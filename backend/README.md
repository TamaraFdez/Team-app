# Backend

API hecha con Express que habla con MariaDB a través de Sequelize. Se levanta con
Docker (ver [Docker.md](../Docker.md)) y dentro del contenedor escucha en el puerto 3000.

Para saber si está vivo basta con abrir `/api/health`
(http://localhost:5173/api/health en desarrollo).

## Qué pasa al arrancar

`index.js` comprueba que llega a MariaDB, aplica las migraciones que falten
(`src/migrations/`), descarga los personajes si todavía no hay ninguno
(`src/config/seedCharacters.js`) y se pone a escuchar.

## Modelos

Cada tabla tiene su modelo en `src/models/`: `Usuario`, `Personaje`, `Equipo`,
`Recluta` y `Mision` (esta última es la tabla `historial_misiones`). En el código
usamos los nombres en camelCase (`nombreUsuario`, `usuarioId`) y Sequelize los
traduce solo a las columnas de la base de datos (`nombre_usuario`, `usuario_id`)
porque en `config/database.js` está puesto `underscored: true`. Las relaciones
(`belongsTo`, `hasMany`) están en el mismo archivo de cada modelo.

```js
const equipos = await Equipo.findAll({ where: { usuarioId: req.user.id } })
const equipo = await Equipo.create({ usuarioId: req.user.id, nombre, size })
await usuario.update({ avatar })
```

## Migraciones

Las tablas no las crea `sequelize.sync()`, sino las migraciones de
`src/migrations/`. Las ejecuta Umzug al arrancar el backend y apunta las que ya ha
hecho en la tabla `migraciones`, así que cada una se aplica una sola vez.

Para cambiar algo de la base de datos:

1. Crear un archivo nuevo en `src/migrations/` con la fecha delante, para que se
   ordenen solas (por ejemplo `20261220-01-experiencia-equipo.js`).
2. Exportar `up` (lo que cambia) y `down` (cómo deshacerlo):

   ```js
   import { DataTypes } from 'sequelize'

   export async function up(queryInterface) {
     await queryInterface.addColumn('equipo', 'experiencia', {
       type: DataTypes.INTEGER.UNSIGNED,
       allowNull: false,
       defaultValue: 0
     })
   }

   export async function down(queryInterface) {
     await queryInterface.removeColumn('equipo', 'experiencia')
   }
   ```

3. Añadir el campo también en el modelo.
4. Reiniciar el backend. Al compañero le basta con hacer pull y arrancar.

Nunca se edita una migración que ya está subida: quien ya la tenga aplicada no la
volvería a ejecutar. Para ver o deshacer migraciones a mano:

```bash
docker compose exec backend npm run migrar -- executed
docker compose exec backend npm run migrar -- down
```

## Rutas

Todo va en JSON. Cuando algo sale mal respondemos con `{ "mensaje": "..." }`, que es
justo lo que el frontend le enseña al usuario, por eso los mensajes van en el tono de
la app.

### Sesión, en `/api/auth`

| Método | Ruta | Para qué |
|---|---|---|
| POST | `/register` | Crear cuenta con `nombreUsuario`, `contrasena`, `alineamiento` y, si quiere, `avatar` |
| POST | `/login` | Entrar con `nombreUsuario` y `contrasena` |
| GET | `/avatares` | La lista de avatares que se pueden elegir |
| GET | `/me` | Saber quién ha iniciado sesión |
| PATCH | `/me` | Cambiar el nombre, el bando o el avatar (solo lo que se mande) |
| PATCH | `/me/contrasena` | Cambiar la contraseña con `contrasenaActual` y `contrasenaNueva`. Cierra todas las sesiones |
| POST | `/logout` | Salir |

`/me` y sus PATCH necesitan sesión; `/avatares` no, porque se usa en el registro. Registro, login y cambio de contraseña además
tienen un límite de 10 intentos cada 15 minutos para que nadie se ponga a probar
contraseñas a lo bruto.

### Juego, en `/api`

Todas necesitan sesión y cada usuario solo ve y toca lo suyo.

| Método | Ruta | Para qué |
|---|---|---|
| GET | `/personajes` | Todos los personajes |
| GET, POST | `/equipos` | Tus equipos / crear uno (`nombre`, `descripcion`, `size`) |
| GET, POST | `/reclutas` | Tus reclutas / aceptar o rechazar un personaje (`personajeId`, `estado`) |
| GET, POST | `/misiones` | Tu historial / guardar una misión |

## Cerrar sesión al cambiar la contraseña

Cada usuario tiene un número, `version_token`, que empieza en 0. Cuando se crea un
token se guarda dentro la versión que tenía el usuario en ese momento, y
`verificarToken` comprueba que sigue siendo la misma. Al cambiar la contraseña la
versión sube en uno, así que todos los tokens anteriores dejan de valer, también
los de otros navegadores o móviles donde hubiera sesión abierta. El frontend te
lleva al login con el aviso de que entres con la contraseña nueva.

## Normas que seguimos

- El usuario sale siempre de `req.user.id`, que lo pone `verificarToken`, y nunca de
  lo que mande el navegador. Si no, cualquiera podría tocar los datos de otro.
- Las consultas van por los modelos, que escapan los valores solos. Si alguna vez
  hace falta SQL a mano (como en las migraciones), los valores nunca van pegados al texto.
- Lo que llega en `req.body` se valida antes de usarlo.
- Las contraseñas se guardan cifradas con bcrypt y nunca se devuelven.

## Archivos que más se tocan

- `src/app.js`: monta Express y las rutas.
- `src/config/database.js`: la conexión de Sequelize.
- `src/config/migraciones.js`: Umzug, el que ejecuta las migraciones.
- `src/middleware/auth.middleware.js`: `verificarToken`, el que decide quién pasa.
- `src/controllers/auth.controller.js`: registro, login, perfil y logout.
- `src/controllers/api.controller.js`: personajes, equipos, reclutas y misiones.
- `src/utils/validacionesUsuario.js`: reglas del nombre, la contraseña, el bando y el avatar.
- `src/config/avatares.js`: la lista de avatares. Es la única que hay: el frontend se
  la pide a `/api/auth/avatares`. Para añadir uno, se pone su `.svg` en
  `frontend/public/avatares/` y su nombre en esta lista.
