import { enviar } from "./cliente";

export const registro = (datos) =>
  enviar("auth/register", {
    nombreUsuario: datos.nombreUsuario,
    contrasena: datos.password,
    alineamiento: datos.alineamiento,
    avatar: datos.avatar || null,
  });

export const login = (datos) =>
  enviar("auth/login", {
    nombreUsuario: datos.nombreUsuario,
    contrasena: datos.password,
  });

export const obtenerSesion = () =>
  enviar("auth/me", null, "GET");

export const obtenerAvatares = () =>
  enviar("auth/avatares", null, "GET");

export const actualizarPerfil = (cambios) =>
  enviar("auth/me", cambios, "PATCH");

export const cambiarContrasena = (contrasenaActual, contrasenaNueva) =>
  enviar("auth/me/contrasena", { contrasenaActual, contrasenaNueva }, "PATCH");

export const cerrarSesionAPI = () =>
  enviar("auth/logout");
