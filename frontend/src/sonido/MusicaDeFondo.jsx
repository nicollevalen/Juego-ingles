import { useEffect } from "react";
import { useLocation } from "react-router";
import { prepararSonido, musica } from "./sonido";

// Decide la música según la pantalla. Suena en el inicio de sesión, el registro y el mapa; en la
// lección (y su resultado) y en el panel del administrador, no. No dibuja nada.
const RUTAS_CON_MUSICA = new Set(["/ingresar", "/registro", "/"]);

export default function MusicaDeFondo() {
  const { pathname } = useLocation();
  useEffect(prepararSonido, []);
  useEffect(() => musica(RUTAS_CON_MUSICA.has(pathname)), [pathname]);
  return null;
}
