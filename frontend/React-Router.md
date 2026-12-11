# Rutas con React Router

Queríamos que cada pantalla tuviera su propia URL, que el botón de atrás del
navegador funcionara y que al recargar no volvieras al inicio. Para eso usamos
React Router (`react-router-dom`), que cambia el componente que se ve según la URL
sin recargar la página.

## Cómo está montado

`main.jsx` envuelve la app en `BrowserRouter`. Las rutas están todas en `App.jsx`, y
lo hemos dividido en dos grupos:

```jsx
<Route element={<PublicRoute />}>
  <Route path="/sesion" element={<Login />} />
  <Route path="/registro" element={<Registro />} />
</Route>

<Route element={<ProtectedRoute />}>
  <Route path="/" element={<Layout />}>
    <Route index element={<Dashboard />} />
    <Route path="misiones" element={<Misiones />} />
    ...
    <Route path="*" element={<NoEncontrado />} />
  </Route>
</Route>
```

Las públicas son el login y el registro. Si ya has iniciado sesión, `PublicRoute` te
manda al panel, porque no tiene sentido volver a ver el login.

Las privadas van dentro de `ProtectedRoute`, que hace lo contrario: si no hay sesión
te manda a `/sesion`. Mientras `AuthProvider` todavía está preguntando al backend si
hay sesión, enseña el `Cargando` para que no parpadee el login.

Dentro de las privadas está `Layout`, que pinta el menú lateral y la barra de
arriba. Donde pone `<Outlet />` es donde aparece la página de la ruta en la que
estás.

Un par de detalles que nos costaron:

- `index` es la página que sale cuando la URL es justo la del padre (`/`).
- En las rutas hijas el `path` va sin barra delante: `"misiones"`, no `"/misiones"`.
- `path="*"` es el 404 y tiene que ir al final.

## Las páginas

| URL | Archivo | Estado |
|---|---|---|
| `/sesion` | `Login.jsx` | Hecha |
| `/registro` | `Registro.jsx` | Hecha |
| `/` | `Dashboard.jsx` | Diseño hecho, con datos de prueba |
| `/reclutar` | `Reclutar.jsx` | Diseño hecho, falta guardar la decisión |
| `/reclutas` | `Reclutas.jsx` | Por hacer |
| `/equipos` | `Equipos.jsx` | Por hacer |
| `/misiones` | `Misiones.jsx` | Por hacer |
| `/historial` | `Historial.jsx` | Por hacer |
| `/perfil` | `Perfil.jsx` | Hecha |

## Añadir una página nueva

1. Crear el componente en `src/pages/`. Aunque esté vacío tiene que tener un
   `export default`, si no, la app no compila.
2. Añadir su `<Route>` en `App.jsx`, dentro del `Layout` si es privada.
3. Añadir el enlace al array `enlaces` de `components/layout/Navbar.jsx`.
4. Añadir su título y subtítulo en el objeto `paginas` de `components/layout/Topbar.jsx`.

## Cosas que conviene saber

Usamos `NavLink` o `Link` en vez de `<a href>`. Un `<a>` recarga la página entera y
se pierde todo lo que hay en memoria, sesión incluida.

El enlace a `/` lleva `end`. Sin él siempre sale marcado como activo, porque todas
las rutas empiezan por `/`.

Para cambiar de página desde el código (por ejemplo después de guardar) está
`useNavigate`:

```jsx
const navigate = useNavigate();
navigate("/equipos");
navigate(-1);
navigate("/sesion", { replace: true });
```

Con `replace` la página actual no se queda en el historial, así que darle a atrás no
vuelve a ella. Es lo que hacen `ProtectedRoute` y `PublicRoute` con `<Navigate replace />`.

Los parámetros de la URL (`/equipos/:id`) se leen con `useParams()` y llegan siempre
como texto. Si se van a comparar con un número, hay que pasarlos con `Number(id)`.

## Si algo no va

- **Pantalla en blanco**: falta un archivo que se importa o hay un error en consola.
- **Se ve el menú pero no la página**: falta el `<Outlet />` en el `Layout`.
- **`Failed to resolve import`**: la ruta del import está mal o las mayúsculas no
  coinciden con el nombre del archivo.
- **Un `console.log` sale dos veces**: es `StrictMode`, solo pasa en desarrollo.
- **404 al recargar en producción**: falta `try_files` en `nginx.conf` (ya está puesto).
