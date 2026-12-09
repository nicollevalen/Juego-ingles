import { createContext, useContext, useState } from "react";

const SesionContexto = createContext(null);

export function ProveedorSesion({ children }) {
  const [usuario, setUsuario] = useState(() => JSON.parse(localStorage.getItem("usuario") || "null"));

  function entrar({ usuario, token }) {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(usuario));
    setUsuario(usuario);
  }

  function salir() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  }

  return (
    <SesionContexto.Provider value={{ usuario, entrar, salir }}>{children}</SesionContexto.Provider>
  );
}

export const useSesion = () => useContext(SesionContexto);
