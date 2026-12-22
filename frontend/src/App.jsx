import { Routes, Route, Navigate } from "react-router";
import RutaProtegida from "./componentes/RutaProtegida";
import Registro from "./paginas/Registro";
import Ingresar from "./paginas/Ingresar";
import Mapa from "./paginas/Mapa";
import Leccion from "./paginas/Leccion";
import AdminNiveles from "./paginas/admin/Niveles";
import AdminEjercicios from "./paginas/admin/Ejercicios";
import MusicaDeFondo from "./sonido/MusicaDeFondo";

export default function App() {
  return (
    <>
      <MusicaDeFondo />
      <Routes>
        <Route path="/registro" element={<Registro />} />
        <Route path="/ingresar" element={<Ingresar />} />
        <Route path="/" element={<RutaProtegida rol="estudiante"><Mapa /></RutaProtegida>} />
        <Route path="/leccion/:nivelId" element={<RutaProtegida rol="estudiante"><Leccion /></RutaProtegida>} />
        <Route path="/admin" element={<RutaProtegida rol="administrador"><AdminNiveles /></RutaProtegida>} />
        <Route path="/admin/niveles/:id" element={<RutaProtegida rol="administrador"><AdminEjercicios /></RutaProtegida>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
