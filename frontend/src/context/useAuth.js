import { useContext } from "react";
import { AuthContext } from "./authContextValue";

// me parece muy repetitivo añadirle todo el rato contexto asi que customhook 
export function useAuth() {
  const contexto = useContext(AuthContext);

  // asi si lo usamos fuera del componente AuthProvider se quejará
  if (!contexto) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  }

  return contexto;
}