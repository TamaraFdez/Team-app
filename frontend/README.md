# Frontend

App de React con Vite. Normalmente la levantamos con Docker (ver
[Docker.md](../Docker.md)), aunque para mirar solo la parte visual también vale:

```bash
npm install
npm run dev
```

Eso sí, sin el backend no se pasa del login.

## Cómo está montado

`main.jsx` mete la app dentro de `BrowserRouter`, y `App.jsx` tiene todas las rutas
(lo contamos en [React-Router.md](React-Router.md)).

La sesión vive en `context/`: `AuthProvider` envuelve toda la app y cualquier
componente puede saber quién ha entrado con `useAuth()`. Los hooks que usamos
(`useState`, `useEffect`, `useContext` y el nuestro, `useAuth`) están explicados en
[Hooks.md](Hooks.md).

Las llamadas al backend están en `api/`. No usamos `fetch` a pelo en ningún
componente, todo pasa por `enviar` de `cliente.js`. Cómo añadir una nueva está en
[Peticiones.md](Peticiones.md).

`components/layout/` es el marco que comparten todas las páginas privadas: el menú
lateral, la barra de arriba y el `<Outlet />`, que es el hueco donde se pinta cada
página.

Los estilos están en `styles/`, uno por zona. Colores, fuentes y medidas están
todos en `variables.css`; si hay que cambiar un tamaño, se cambia ahí y no en cada
archivo.

## Diseño

Hay dos temas, comic (el que sale por defecto) y ciber, y se cambia con el botón
"Estilo" de la barra de arriba. Usamos Rajdhani para títulos y números, Figtree para
el texto y JetBrains Mono para datos y estadísticas. Por debajo de 900px el menú
lateral se esconde y se abre con el botón ☰.

## Recursos que nos han servido

- [Material UI](https://mui.com/material-ui/), para coger ideas de componentes.
- [Superhero API](https://akabab.github.io/superhero-api/), de donde salen los personajes.
- [Codepen](https://codepen.io/trending), para coger más ideas y cosas bonitas.
- [React tutorial](https://es.react.dev/learn), para aprender como se usa react.(Nuestra academia para ser un heroe o villano)

