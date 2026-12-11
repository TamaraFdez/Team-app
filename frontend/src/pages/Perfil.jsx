import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { actualizarPerfil, cambiarContrasena } from "../api/auth";
import { rutaAvatar } from "../data/avatares";
import SelectorAlineamiento from "../components/usuario/SelectorAlineamiento";
import SelectorAvatar from "../components/usuario/SelectorAvatar";
import "../styles/auth.css";
import "../styles/perfil.css";

function claseAlineamiento(alineamiento) {
  switch (alineamiento) {
    case "Héroe":
      return "heroe";
    case "Villano":
      return "villano";
    default:
      return "neutral";
  }
}

export default function Perfil() {
  const { usuario, guardarUsuario, salirConAviso } = useAuth();
  const inicial = usuario.nombreUsuario.charAt(0).toUpperCase();

  const [nombreUsuario, setNombreUsuario] = useState(usuario.nombreUsuario);
  const [alineamiento, setAlineamiento] = useState(usuario.alineamiento);
  const [avatar, setAvatar] = useState(usuario.avatar);
  const [errorDatos, setErrorDatos] = useState("");
  const [avisoDatos, setAvisoDatos] = useState("");
  const [guardandoDatos, setGuardandoDatos] = useState(false);

  const [contrasenaActual, setContrasenaActual] = useState("");
  const [contrasenaNueva, setContrasenaNueva] = useState("");
  const [contrasenaRepetida, setContrasenaRepetida] = useState("");
  const [errorContrasena, setErrorContrasena] = useState("");
  const [guardandoContrasena, setGuardandoContrasena] = useState(false);

  let cambios = {};
  if (nombreUsuario.trim() !== usuario.nombreUsuario) cambios.nombreUsuario = nombreUsuario.trim();
  if (alineamiento !== usuario.alineamiento) cambios.alineamiento = alineamiento;
  if (avatar !== usuario.avatar) cambios.avatar = avatar;
  let hayCambios = Object.keys(cambios).length > 0;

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

  async function guardarContrasena(e) {
    e.preventDefault();
    setErrorContrasena("");

    if (contrasenaNueva !== contrasenaRepetida) {
      setErrorContrasena("Las dos contraseñas nuevas no coinciden. Revisa la puntería.");
      return;
    }

    setGuardandoContrasena(true);

    try {
      const data = await cambiarContrasena(contrasenaActual, contrasenaNueva);
      salirConAviso(data.mensaje);
    } catch (err) {
      setErrorContrasena(err.message);
      setGuardandoContrasena(false);
    }
  }

  return (
    <div className="perfil">
      <section className="perfil-tarjeta perfil-resumen">
        <div className="perfil-avatar">
          {usuario.avatar
            ? <img src={rutaAvatar(usuario.avatar)} alt="" />
            : <span>{inicial}</span>}
        </div>

        <div>
          <span className="auth-etiqueta">FICHA DE COMANDANTE</span>
          <h2 className="perfil-nombre">{usuario.nombreUsuario}</h2>
          <span className={`perfil-alineamiento ${claseAlineamiento(usuario.alineamiento)}`}>
            {usuario.alineamiento}
          </span>
        </div>
      </section>

      <section className="perfil-tarjeta">
        <h2 className="perfil-titulo">Tu identidad</h2>

        <form className="auth-formulario" onSubmit={guardarDatos}>
          <label htmlFor="perfil-usuario">Nombre en clave</label>
          <input
            id="perfil-usuario"
            type="text"
            value={nombreUsuario}
            onChange={(e) => setNombreUsuario(e.target.value)}
            autoComplete="username"
            minLength={3}
            maxLength={50}
            required
          />

          <SelectorAlineamiento valor={alineamiento} onCambiar={setAlineamiento} titulo="Tu bando" />
          <SelectorAvatar valor={avatar} onCambiar={setAvatar} titulo="Tu avatar" inicial={inicial} />

          {errorDatos && <p className="auth-error">{errorDatos}</p>}
          {avisoDatos && <p className="auth-exito">{avisoDatos}</p>}

          <button type="submit" disabled={!hayCambios || guardandoDatos}>
            {guardandoDatos ? "Guardando..." : "Guardar cambios"}
          </button>
        </form>
      </section>

      <section className="perfil-tarjeta">
        <h2 className="perfil-titulo">Cambiar contraseña</h2>

        <form className="auth-formulario" onSubmit={guardarContrasena}>
          <label htmlFor="perfil-contrasena-actual">Contraseña actual</label>
          <input
            id="perfil-contrasena-actual"
            type="password"
            value={contrasenaActual}
            onChange={(e) => setContrasenaActual(e.target.value)}
            autoComplete="current-password"
            required
          />

          <label htmlFor="perfil-contrasena-nueva">Contraseña nueva</label>
          <input
            id="perfil-contrasena-nueva"
            type="password"
            value={contrasenaNueva}
            onChange={(e) => setContrasenaNueva(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />

          <label htmlFor="perfil-contrasena-repetida">Repite la contraseña nueva</label>
          <input
            id="perfil-contrasena-repetida"
            type="password"
            value={contrasenaRepetida}
            onChange={(e) => setContrasenaRepetida(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />

          {errorContrasena && <p className="auth-error">{errorContrasena}</p>}

          <button type="submit" disabled={guardandoContrasena}>
            {guardandoContrasena ? "Cambiando..." : "Cambiar contraseña"}
          </button>
        </form>
      </section>
    </div>
  );
}
