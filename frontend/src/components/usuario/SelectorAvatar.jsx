import { useEffect, useState } from "react";
import { obtenerAvatares } from "../../api/auth";
import { rutaAvatar } from "../../data/avatares";

export default function SelectorAvatar({ valor, onCambiar, titulo = "Elige tu avatar (opcional)", inicial }) {
  const [avatares, setAvatares] = useState([]);
  const [error, setError] = useState("");
  const permitirNinguno = inicial !== undefined;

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

  return (
    <fieldset className="auth-avatares">
      <legend>{titulo}</legend>

      {error && <p className="auth-error">{error}</p>}

      <div className={`auth-grid-avatares ${permitirNinguno ? "con-ninguno" : ""}`}>
        {permitirNinguno && (
          <label className={`auth-opcion-avatar ${valor === null ? "seleccionado" : ""}`}>
            <input
              type="radio"
              name="avatar"
              checked={valor === null}
              onChange={() => onCambiar(null)}
              aria-label="Sin avatar"
            />
            <span className="auth-avatar-vacio" aria-hidden="true">{inicial}</span>
          </label>
        )}

        {avatares.map((id) => (
          <label
            key={id}
            className={`auth-opcion-avatar ${valor === id ? "seleccionado" : ""}`}
          >
            <input
              type="radio"
              name="avatar"
              value={id}
              checked={valor === id}
              onChange={() => onCambiar(id)}
            />
            <img src={rutaAvatar(id)} alt={`Avatar ${id}`} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
