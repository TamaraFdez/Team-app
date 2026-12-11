import { useEffect, useState } from "react";
import { AuthContext } from "./authContextValue";
import { obtenerSesion, cerrarSesionAPI } from "../api/auth";

// guarda estado, llama a /me al arrancar, crea cerrar sesion 
// y usa provider de react para pasar todo
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState("");

  async function cerrarSesion() {
    try {
      await cerrarSesionAPI();
    } finally {
      setAviso("");
      setUsuario(null);
    }
  }

  function salirConAviso(mensaje) {
    setAviso(mensaje);
    setUsuario(null);
  }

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

  useEffect(() => {
    function alCaducar() {
      setAviso("");
      setUsuario(null);
    }
    window.addEventListener("sesion-caducada", alCaducar);
    return () => window.removeEventListener("sesion-caducada", alCaducar);
  }, []);

  return (
    // solo pasa lo que le pongas en value
    <AuthContext.Provider
      value={{ usuario, cargando, aviso, guardarUsuario: setUsuario, cerrarSesion, salirConAviso }}
    >
      {children}
    </AuthContext.Provider>
  );
}