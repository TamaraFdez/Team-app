# Team App

Toda ciudad necesita a alguien que reúna a los héroes… o a los villanos. En Team App
ese alguien eres tú: un comandante que recluta personajes, los organiza en equipos y
los manda a misiones, a ver si vuelven victoriosos o hechos polvo.

Es nuestro proyecto de Entorno Cliente (DAW). Los 563 personajes salen de la
[Superhero API de Akabab](https://github.com/akabab/superhero-api), que el backend
descarga y guarda en la base de datos la primera vez que arranca.

Por dentro: React con Vite en el frontend, Node con Express en el backend, MariaDB
para los datos (a través de Sequelize) y todo levantado con Docker.

## Cómo se juega

1. **Te alistas.** Creas tu cuenta y eliges bando: Héroe, Neutral o Villano. Si
   quieres, también un avatar.
2. **Reclutas.** Te van saliendo personajes con sus estadísticas (inteligencia,
   fuerza, velocidad...) y decides si entran en tu ejército o no.
3. **Formas equipos.** Agrupas a tus reclutas como mejor te parezca.
4. **Los mandas a misiones.** Según las estadísticas del equipo tendrán más o menos
   probabilidades de éxito. El resultado puede ir desde *Catástrofe* hasta *Perfecto*,
   pasando por el siempre honroso *Regulinchi*.
5. **Lo apuntas todo.** El historial guarda cada misión, para presumir o para
   aprender.

## El cuartel general por dentro

```mermaid
flowchart LR
    U(["Navegador"])

    subgraph docker["Docker (red interna)"]
        direction LR
        subgraph front["frontend"]
            N["nginx :80<br/>(dev: Vite :5173)"]
            R["React<br/>páginas, AuthProvider, cliente.js"]
        end
        subgraph back["backend (Express :3000)"]
            RT["rutas<br/>/api/auth y /api"]
            MW["verificarToken"]
            C["controladores"]
            M["modelos Sequelize"]
        end
        DB[("MariaDB<br/>volumen mariadb_data")]
    end

    AK["Superhero API<br/>(Akabab)"]

    U -- "localhost:8081 / :5173" --> N
    N -- "sirve la app" --> R
    N -- "/api/* (proxy)" --> RT
    RT --> MW --> C --> M --> DB
    back -. "1ª vez: descarga personajes" .-> AK
```

Desde fuera solo se ve la puerta principal, el frontend. Las peticiones a `/api` las
reenvía nginx (o Vite en desarrollo) al backend, que nunca está expuesto hacia fuera.
En la entrada del backend está el guardia, `verificarToken`, que mira la cookie de
sesión. Si te deja pasar, los controladores hacen su trabajo con los modelos de
Sequelize y guardan todo en MariaDB. Al arrancar, el backend aplica las migraciones
que falten y, si no hay personajes, se los trae de la Superhero API.

## Entrar en acción

Antes de nada, copia `.env.example` a `.env` y rellénalo: el usuario y la contraseña
de la base de datos y el secreto con el que se firman los tokens. Después, con
Docker Desktop abierto:

```bash
node docker.js
```

Sale un menú. Para trabajar usamos la opción 1 (desarrollo) y entramos en
http://localhost:5173. La 2 levanta la versión de producción en http://localhost:8081.
Todo lo demás está en [Docker.md](Docker.md).

## El mapa de la base

```
Team-app/
├── backend/
│   ├── index.js          conecta, aplica migraciones, carga personajes y arranca
│   └── src/
│       ├── routes/        qué URL va a qué función
│       ├── controllers/   lo que hace cada petición
│       ├── middleware/    verificarToken, que comprueba la sesión
│       ├── config/        conexión, migraciones, personajes y avatares
│       ├── models/        un modelo de Sequelize por tabla
│       ├── migrations/    los cambios de la base de datos, en orden
│       └── utils/         las validaciones del usuario
├── frontend/
│   └── src/
│       ├── api/            las peticiones al backend (todas pasan por cliente.js)
│       ├── context/        la sesión del usuario
│       ├── routes/         ProtectedRoute y PublicRoute
│       ├── pages/          una por pantalla
│       ├── components/
│       └── styles/         los CSS; colores y medidas en variables.css
├── docker-compose.yml
├── docker-compose.dev.yml
└── docker.js                el menú, para no tener que recordar comandos
```

## El pase de comandante (la sesión)

Cuando alguien hace login, el backend comprueba la contraseña con bcrypt y le da su
pase: un token (JWT) guardado en una cookie `httpOnly`. Como JavaScript no puede leer
esa cookie, ningún script malicioso puede robarla.

A partir de ahí el navegador enseña el pase solo en cada petición, y en el backend
`verificarToken` lo comprueba y deja el usuario en `req.user`. En React,
`AuthProvider` pregunta a `/api/auth/me` al cargar la app para saber si seguimos
dentro, y `ProtectedRoute` manda al login a quien no tenga pase. Si el token caduca,
la siguiente petición recibe un 401 y la app vuelve al login sola. Y si cambias la
contraseña, todos tus pases antiguos dejan de valer, en todos tus dispositivos.

## Estado de la misión

- [x] Docker con frontend, backend y MariaDB, y el menú `docker.js`
- [x] Backend con Sequelize y migraciones
- [x] Carga de los personajes de la Superhero API
- [x] API de personajes, equipos, reclutas y misiones (listar y crear)
- [x] Registro con bando y avatar
- [x] Login y logout con cookie `httpOnly`
- [x] Rutas protegidas y vuelta al login si caduca la sesión
- [x] Mi perfil: nombre, bando, avatar y contraseña (cambiarla cierra todas las sesiones)
- [x] Menú lateral y barra superior, también en móvil
- [x] Temas comic y ciber
- [ ] Panel de mando, en proceso: el diseño está, falta conectarlo con datos reales
- [ ] Reclutar, en proceso: el diseño y la carga de personajes están, falta guardar si aceptas o rechazas
- [ ] Reclutas: lista de los que has aceptado
- [ ] Equipos: crearlos y asignarles reclutas
- [ ] Misiones: elegir misión, porcentaje de éxito y temporizador
- [ ] Historial de misiones
- [ ] Backend: editar y borrar equipos, asignar reclutas y resolver misiones

## Archivos clasificados

- [Docker.md](Docker.md): levantar el proyecto y qué hacer cuando falla.
- [backend/README.md](backend/README.md): las rutas de la API.
- [frontend/README.md](frontend/README.md): cómo está montado el frontend.
- [frontend/React-Router.md](frontend/React-Router.md): las rutas, las páginas y los hooks de React Router.
- [frontend/Peticiones.md](frontend/Peticiones.md): cómo añadir una petición nueva.
- [frontend/Hooks.md](frontend/Hooks.md): los hooks de React que usamos y nuestro `useAuth`.
