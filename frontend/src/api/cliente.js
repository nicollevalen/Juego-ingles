// Todas las llamadas a la API pasan por aquí. Qué envía y qué responde cada ruta: docs/api.md
const BASE = import.meta.env.VITE_API_URL || "/api";

export async function api(ruta, { metodo = "GET", cuerpo } = {}) {
  const token = localStorage.getItem("token");
  let respuesta;
  try {
    respuesta = await fetch(`${BASE}${ruta}`, {
      method: metodo,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    // Sin red o con el backend apagado, fetch falla antes de recibir respuesta
    const error = new Error("No hay conexión con el servidor, intenta de nuevo");
    error.estado = 0;
    error.detalles = [];
    throw error;
  }
  const datos = await respuesta.json().catch(() => ({}));

  // Sesión vencida: limpiar y mandar a iniciar sesión
  if (respuesta.status === 401 && token) {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    window.location.href = "/ingresar";
  }
  if (!respuesta.ok) {
    const error = new Error(datos.error || "Algo salió mal, intenta de nuevo");
    error.estado = respuesta.status;
    error.detalles = datos.detalles || [];
    throw error;
  }
  return datos;
}
