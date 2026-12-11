# Hooks de React

Un hook es una función de React que empieza por `use` y que le da a un componente
algo que por sí solo no tiene: memoria entre renders, poder hacer cosas al montarse,
leer el contexto... Lo explicamos con trozos de nuestro propio código.

Dos normas que hay que cumplir siempre:

1. Los hooks se llaman **arriba del componente**, nunca dentro de un `if`, un bucle
   o una función interna. React los identifica por el orden en que se llaman, y si
   un render se salta uno, se lía.
2. Solo se pueden usar **dentro de componentes o de otros hooks**, no en funciones
   normales.

ESLint nos avisa si nos saltamos alguna.

## useState: que el componente se acuerde de algo

Una variable normal se pierde en cada render. `useState` guarda el valor y, cuando
lo cambias, React vuelve a pintar el componente.

```jsx
const [menuAbierto, setMenuAbierto] = useState(false)
```

Esto es de la `Topbar`. `menuAbierto` es el valor y `setMenuAbierto` la única forma
de cambiarlo. Si hiciéramos `menuAbierto = true` a mano, React no se enteraría y el
menú no se abriría.

En el login tenemos uno por cada cosa que cambia: lo que escribes en cada campo, el
error y si está cargando.

```jsx
const [nombreUsuario, setNombreUsuario] = useState("");
const [error, setError] = useState("");
const [cargando, setCargando] = useState(false);
```

Y los inputs están "controlados": lo que se ve es el estado, y cada tecla lo
actualiza.

```jsx
<input value={nombreUsuario} onChange={(e) => setNombreUsuario(e.target.value)} />
```

No todo tiene que ser estado. En el perfil, saber si has cambiado algo se puede
calcular con lo que ya hay, así que es una variable normal que se recalcula en cada
render:

```jsx
let hayCambios = Object.keys(cambios).length > 0;
```

Si lo guardáramos en otro `useState`, habría que acordarse de actualizarlo cada vez
que cambia un campo, y es fácil que se desincronice.

## useEffect: hacer algo "por fuera" de React

Sirve para lo que no es pintar: pedir datos al backend, escuchar eventos del
navegador, temporizadores... Se ejecuta después de pintar el componente.

```jsx
useEffect(() => {
  // lo que quieres hacer
  return () => {
    // limpieza (opcional)
  };
}, [dependencias]);
```

El array del final dice cuándo se vuelve a ejecutar:

- `[]`: solo una vez, al montar el componente.
- `[algo]`: al montar y cada vez que `algo` cambia.
- Sin array: después de cada render (casi nunca es lo que quieres).

### El return: limpiar lo que has dejado montado

Lo que devuelve el efecto se ejecuta cuando el componente desaparece, o justo antes
de volver a ejecutar el efecto. Es para deshacer lo que el efecto haya montado.

En `Layout` escuchamos la tecla Escape para cerrar el menú del móvil, pero solo
mientras está abierto:

```jsx
useEffect(() => {
  if (!menuLateralAbierto) return

  function alPulsarTecla(e) {
    if (e.key === 'Escape') setMenuLateralAbierto(false)
  }

  window.addEventListener('keydown', alPulsarTecla)
  return () => window.removeEventListener('keydown', alPulsarTecla)
}, [menuLateralAbierto])
```

Lo que pasa:

1. Abres el menú → `menuLateralAbierto` pasa a `true` → el efecto se ejecuta y
   empieza a escuchar el teclado.
2. Pulsas Escape → se cierra → `menuLateralAbierto` cambia otra vez.
3. Antes de volver a ejecutar el efecto, React llama al `return`, que quita el
   listener. Como ahora está cerrado, el efecto sale en el `if` y no pone otro.

Sin el `return`, cada vez que abrieras el menú se añadiría un listener nuevo y se
irían acumulando.

### Pedir datos al cargar

En `AuthContext`, al arrancar la app preguntamos al backend si hay sesión:

```jsx
useEffect(() => {
  let activo = true;

  async function inicializarSesion() {
    try {
      const data = await obtenerSesion();
      if (activo) setUsuario(data.usuario);
    } catch {
      if (activo) setUsuario(null);
    } finally {
      if (activo) setCargando(false);
    }
  }

  inicializarSesion();

  return () => {
    activo = false;
  };
}, []);
```

- El `[]` hace que solo se pregunte una vez.
- La función del efecto no puede ser `async`, por eso creamos `inicializarSesion`
  dentro y la llamamos.
- Lo de `activo`: la respuesta tarda un poco. Si mientras tanto el componente
  desaparece, el `return` pone `activo = false` y, cuando por fin llega la
  respuesta, no tocamos el estado de algo que ya no existe.

En desarrollo vemos que este efecto se ejecuta dos veces. Es `StrictMode`, que lo
monta, lo desmonta y lo vuelve a montar a propósito para comprobar que la limpieza
está bien hecha. En producción solo pasa una vez.

### Cuándo NO hace falta

Si algo pasa porque el usuario ha pulsado un botón, va en la función del botón, no
en un `useEffect`. Por ejemplo, guardar el perfil está en `guardarDatos`, que se
llama desde el `onSubmit` del formulario.

## useContext: compartir datos sin pasarlos de mano en mano

Casi todos los componentes necesitan saber quién ha iniciado sesión. Pasarlo por
props de padre a hijo a nieto es un maldito rollo, así que lo metemos en un contexto.

1. Se crea el contexto vacío (`context/authContextValue.js`):

   ```jsx
   export const AuthContext = createContext(null);
   ```

2. `AuthProvider` envuelve toda la app y mete dentro lo que queremos compartir:

   ```jsx
   <AuthContext.Provider
     value={{ usuario, cargando, aviso, guardarUsuario: setUsuario, cerrarSesion, salirConAviso }}
   >
     {children}
   </AuthContext.Provider>
   ```

3. Cualquier componente de dentro lo lee con `useContext(AuthContext)`.

Cuando cambia el `usuario` del provider, todos los componentes que lo leen se
vuelven a pintar solos. Por eso al cerrar sesión desaparece el menú y salta el login
sin que tengamos que avisar a nadie.

## Los hooks de React Router

También usamos `useNavigate` y `useLocation`, que son de React Router. Están
explicados en [React-Router.md](React-Router.md#los-hooks-de-react-router), junto con
`useParams` y `useSearchParams`, que usaremos más adelante.

## Nuestro hook personalizado: useAuth

Un hook personalizado es una función nuestra que empieza por `use` y usa otros
hooks dentro. Sirve para no repetir código.

Cada vez que un componente quería el usuario tenía que importar `useContext` y
`AuthContext`. Así que lo juntamos en `context/useAuth.js`:

```jsx
export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  }

  return contexto;
}
```

Y ahora en cualquier componente basta con:

```jsx
const { usuario, cerrarSesion } = useAuth()
```

Y de paso nos protege de un despiste: si alguien lo usa en un componente que no está
dentro de `AuthProvider`, en vez de recibir `null` y fallar más tarde con un error
raro, salta un mensaje que dice qué pasa.

### Por qué el nombre tiene que empezar por `use`

Así React y ESLint saben que dentro hay hooks y comprueban
las normas del principio. Si se llamara `obtenerAuth`, nadie nos avisaría si lo
metemos dentro de un `if`.

### Los siguientes: useEquipos y useReclutas

En `src/hooks/` están preparados `useEquipos.js` y `useReclutas.js`, todavía vacíos.
La idea es la misma: sacar del componente el `useState` + `useEffect` que pide los
datos al backend, para que la página solo tenga que hacer:

```jsx
const { equipos, cargando, error } = useEquipos();
```

El código completo debería quedar parecido a como está explicado en [Peticiones.md](Peticiones.md), en el
apartado "Cargar datos al entrar en la página".

Cada componente que usa un hook personalizado tiene su propio estado. Si dos
páginas llaman a `useEquipos()`, cada una hace su petición y guarda su lista. Para
compartir el mismo dato entre varios componentes hace falta un contexto, como con
la sesión.

## Hooks que aún no usamos

React trae unos cuantos más. Estos son los que creemos que nos van a hacer falta
cuando hagamos equipos y misiones. Ninguno está en el código todavía.

### useRef

Guarda un valor entre renders igual que `useState`, pero cambiarlo no vuelve a pintar
el componente. Lo usaremos para el temporizador de las misiones, para guardar el id
del `setInterval` y poder pararlo al salir:

```jsx
const intervalo = useRef(null);

useEffect(() => {
  intervalo.current = setInterval(() => setSegundos((s) => s - 1), 1000);
  return () => clearInterval(intervalo.current);
}, []);
```

También sirve para coger un elemento del HTML, por ejemplo para poner el cursor en
un campo con `campo.current.focus()`.

### useMemo

Guarda el resultado de un cálculo y solo lo repite si cambia algo de lo que depende.
Para filtrar los 563 personajes con un buscador:

```jsx
const visibles = useMemo(
  () => personajes.filter((p) => p.nombre.toLowerCase().includes(busqueda)),
  [personajes, busqueda]
);
```

Sin él se filtraría en cada render, aunque solo se haya abierto un menú. Para
cálculos pequeños no compensa.

`useCallback` es lo mismo pero para funciones. Solo hace falta si una función va en
las dependencias de un `useEffect`.

### useReducer

Para cuando hay muchos `useState` que cambian a la vez. Los cambios se escriben en una
función aparte y el componente solo dice qué ha pasado. Pensamos que encaja con las
misiones, que pasan por varias fases:

```jsx
function misionReducer(estado, accion) {
  switch (accion.tipo) {
    case "empezar":
      return { ...estado, fase: "en-curso", inicio: Date.now() };
    case "terminar":
      return { ...estado, fase: "terminada", resultado: accion.resultado };
    default:
      return estado;
  }
}

const [mision, despachar] = useReducer(misionReducer, { fase: "preparando" });
despachar({ tipo: "empezar" });
```

### useActionState

Es nuevo de React 19 y hace de golpe lo que nosotros escribimos a mano en cada
formulario: el error, el "cargando" y el `try/catch`.

```jsx
const [error, guardar, guardando] = useActionState(async (errorAnterior, datos) => {
  try {
    await crearEquipo({ nombre: datos.get("nombre"), size: 4 });
    return "";
  } catch (err) {
    return err.message;
  }
}, "");

<form action={guardar}>
  <input name="nombre" />
  {error && <p className="auth-error">{error}</p>}
  <button disabled={guardando}>Crear equipo</button>
</form>
```

El login y el perfil están hechos con `useState`, pero para los formularios de
equipos podríamos probarlo.

### Y el resto

Hay más (`useId`, `useOptimistic`, `useTransition`, `useLayoutEffect`...), pero para lo
que nos queda no creemos que los necesitemos. El único con el que nos hemos cruzado
es `useTransition`: React Router lo usa por dentro al cambiar de página, y por eso el
aviso de "contraseña cambiada" no llegaba al login cuando lo pasábamos por la URL.
Acabamos guardándolo en el contexto.
