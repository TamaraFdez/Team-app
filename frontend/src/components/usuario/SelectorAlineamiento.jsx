const ALINEAMIENTOS = ["Héroe", "Neutral", "Villano"];

export default function SelectorAlineamiento({ valor, onCambiar, titulo = "Elige tu alineamiento" }) {
  return (
    <fieldset className="auth-alineamiento">
      <legend>{titulo}</legend>

      <div className="auth-grid-alineamiento">
        {ALINEAMIENTOS.map((item) => (
          <label
            key={item}
            className={`auth-opcion-alineamiento ${valor === item ? "seleccionado" : ""}`}
          >
            <input
              type="radio"
              name="alineamiento"
              value={item}
              checked={valor === item}
              onChange={() => onCambiar(item)}
              required
            />
            <span>{item}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
