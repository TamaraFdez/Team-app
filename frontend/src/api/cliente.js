const TIEMPO_MAXIMO = 8000;
const RUTAS_SIN_SESION = ["auth/login", "auth/register"];

export async function enviar(ruta, datos = null, metodo = "POST") {
  const opciones = {
    method: metodo,
    credentials: "include",
    signal: AbortSignal.timeout(TIEMPO_MAXIMO),
  };

  if (datos !== null) {
    opciones.headers = {
      "Content-Type": "application/json",
    };
    opciones.body = JSON.stringify(datos);
  }

  let res;
  try {
    res = await fetch(`/api/${ruta}`, opciones);
  } catch (error) {
    if (error.name === "TimeoutError") {
      throw new Error("El cuartel general tarda demasiado en responder. Inténtalo en un rato.", { cause: error });
    }
    throw new Error("No hay señal con el cuartel general. Comprueba que el servidor está en marcha.", { cause: error });
  }

  const json = await res.json().catch(() => ({}));

  if (res.status === 401 && !RUTAS_SIN_SESION.includes(ruta)) {
    window.dispatchEvent(new Event("sesion-caducada"));
  }

  if (!res.ok) {
    throw new Error(json.mensaje || `El cuartel general ha respondido con un error (${res.status}).`);
  }

  return json;
}
