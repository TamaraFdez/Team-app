# Cómo hacer una petición al backend

En ningún componente usamos `fetch` directamente. Todo pasa por `enviar`, que está
en `src/api/cliente.js`. Lo hicimos así porque cada petición necesitaba lo mismo y
lo estábamos repitiendo:

- Le pone `/api/` delante a la ruta.
- Manda la cookie de la sesión (`credentials: "include"`). Sin eso el backend
  contesta 401 a todo.
- Pasa los datos a JSON y pone la cabecera.
- Si el backend tarda más de 8 segundos, corta y da error en vez de dejar la página
  colgada.
- Si llega un 401, avisa a `AuthProvider` y te manda al login.
- Si la respuesta es un error, lanza un `Error` con el `mensaje` del backend. Esto es
  importante porque `fetch` por sí solo no falla con un 404 o un 500.

Se usa así:

```js
enviar(ruta, datos = null, metodo = "POST")
```

La ruta va sin `/api/` (`"auth/me"`, `` `equipos/${id}` ``), los datos son el objeto
que va en el body (o `null`) y el método por defecto es POST. **Ojo con esto:** para
un GET hay que ponerlo, `enviar("auth/avatares", null, "GET")`. Si se te olvida, se
manda un POST y te da un 404 que no entiendes.

Hay dos casos: pedir datos al entrar en una pantalla, y mandar algo cuando el usuario
pulsa un botón. Los dos están ya en el código, así que se pueden abrir y ver
funcionando.

## Caso 1: pedir datos al entrar (los avatares)

El registro y el perfil enseñan los avatares que se pueden elegir, y la lista se la
piden al backend.

### En el backend

La ruta, en `backend/src/routes/auth.routes.js`:

```js
router.get('/avatares', listarAvatares)
```

Y la función, en `backend/src/controllers/auth.controller.js`:

```js
export function listarAvatares(req, res) {
  return res.json(AVATARES)
}
```

Esta no lleva `verificarToken` porque el registro la necesita antes de tener sesión.
Las del juego, en `routes/api.js`, sí: ese archivo lo pone en todas con
`router.use(verificarToken)`.

### La función en `src/api/`

Una por petición, en el archivo de su tema. Esta está en `src/api/auth.js`:

```js
export const obtenerAvatares = () =>
  enviar("auth/avatares", null, "GET");
```

### Pedirla con useEffect

Lo hace `src/components/usuario/SelectorAvatar.jsx` al montarse:

```jsx
const [avatares, setAvatares] = useState([]);
const [error, setError] = useState("");

useEffect(() => {
  let activo = true;

  async function cargarAvatares() {
    try {
      const lista = await obtenerAvatares();
      if (activo) setAvatares(lista);
    } catch (err) {
      if (activo) setError(err.message);
    }
  }

  cargarAvatares();

  return () => {
    activo = false;
  };
}, []);
```

- El `[]` hace que solo se pida una vez, al entrar.
- La función del `useEffect` no puede ser `async`, por eso creamos `cargarAvatares`
  dentro y la llamamos.
- Lo de `activo` es por si sales de la página antes de que llegue la respuesta: el
  `return` lo pone a `false` y así no tocamos el estado de un componente que ya no
  existe.
- Si falla, el componente enseña el `error`, que es el `mensaje` del backend.

## Caso 2: mandar algo al pulsar un botón (guardar el perfil)

### En el backend

La ruta, en `auth.routes.js`. Esta sí necesita sesión:

```js
router.patch('/me', verificarToken, actualizarPerfil)
```

La función, en `auth.controller.js` (resumida):

```js
export async function actualizarPerfil(req, res) {
  const cambios = {}

  if ('nombreUsuario' in req.body) {
    const error = validarNombre(req.body.nombreUsuario)
    if (error) return res.status(400).json({ mensaje: error })
    cambios.nombreUsuario = req.body.nombreUsuario.trim()
  }

  // ...igual con alineamiento y avatar

  try {
    const usuario = await Usuario.findByPk(req.user.id)
    await usuario.update(cambios)

    return res.json({
      mensaje: 'Ficha de comandante actualizada.',
      usuario: usuarioPublico(usuario)
    })
  } catch (error) {
    // ...409 si el nombre ya existe, 500 si falla otra cosa
  }
}
```

Dos cosas importantes:

- El usuario sale de `req.user.id`, que lo pone `verificarToken`, nunca del body ni de
  la URL. Si no, cualquiera podría cambiar el perfil de otro.
- Todo lo que llega se valida, y si algo está mal se responde un 400 con
  `{ mensaje: "..." }`, que es justo lo que verá el usuario.

### La función en `src/api/auth.js`

```js
export const actualizarPerfil = (cambios) =>
  enviar("auth/me", cambios, "PATCH");
```

### Llamarla desde el formulario

Aquí no hace falta `useEffect`: la petición va directamente en la función del
formulario. Es `guardarDatos`, de `src/pages/Perfil.jsx`:

```jsx
async function guardarDatos(e) {
  e.preventDefault();
  setErrorDatos("");
  setAvisoDatos("");
  setGuardandoDatos(true);

  try {
    const data = await actualizarPerfil(cambios);
    guardarUsuario(data.usuario);
    setNombreUsuario(data.usuario.nombreUsuario);
    setAvisoDatos(data.mensaje);
  } catch (err) {
    setErrorDatos(err.message);
  } finally {
    setGuardandoDatos(false);
  }
}
```

```jsx
<form className="auth-formulario" onSubmit={guardarDatos}>
  ...
  {errorDatos && <p className="auth-error">{errorDatos}</p>}
  {avisoDatos && <p className="auth-exito">{avisoDatos}</p>}

  <button type="submit" disabled={!hayCambios || guardandoDatos}>
    {guardandoDatos ? "Guardando..." : "Guardar cambios"}
  </button>
</form>
```

- El `preventDefault` evita que el formulario recargue la página.
- `guardandoDatos` desactiva el botón mientras se envía, para que un doble clic no lo
  mande dos veces. El `finally` lo vuelve a activar tanto si ha ido bien como si no.
- Con `guardarUsuario(data.usuario)` actualizamos el contexto, y por eso la barra de
  arriba cambia el nombre y el avatar sin recargar.

## Para equipos se haría igual

Equipos todavía no está hecho en el front, pero el backend ya tiene `GET` y `POST`
en `/api/equipos`. Siguiendo lo mismo, haría falta un `src/api/equipos.js`:

```js
import { enviar } from "./cliente";

export const listarEquipos = () => enviar("equipos", null, "GET");
export const crearEquipo = (datos) => enviar("equipos", datos);
```

Para la lista, el mismo `useEffect` que los avatares. Como la usarán varias
pantallas, se puede sacar a un hook en `src/hooks/useEquipos.js` (está creado pero
vacío) que devuelva `{ equipos, setEquipos, cargando, error }`. Y para crear uno, una
función como `guardarDatos` que, cuando el backend conteste, añada el equipo nuevo
a la lista con `setEquipos([...equipos, nuevo])` sin volver a pedirla.

## Fallos típicos

- Olvidar el `"GET"`: el backend devuelve 404.
- Poner `/api/equipos` en la ruta: se pide `/api/api/equipos`.
- Llamar a la API directamente en el cuerpo del componente: se ejecuta en cada
  render y entra en bucle. Siempre en un `useEffect` o en un evento.
- Sin `try/catch` el error no se ve en ningún sitio y la página se queda a medias.
- Hacer una ruta nueva sin sesión en `routes/api.js`: allí todas pasan por
  `verificarToken`, así que contesta 401. Si una ruta tiene que ser pública, va en
  `auth.routes.js`.
