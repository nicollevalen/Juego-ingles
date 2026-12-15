const { z } = require("zod");

const id = z.coerce.number().int().positive("El id debe ser un número positivo");

const registro = z.object({
    nombre: z.string().trim().min(2, "Escribe tu nombre").max(80),
    correo: z.string().trim().toLowerCase().email("Correo no válido"),
    clave: z.string().min(8, "La contraseña debe tenernal menos 8 caracteres").max(70),
});

const login = z.object({
    correo: z.string().trim().toLowerCase().email("Correo no válido"),
    clave: z.string().min(1, "Escribe tu contraseña"),
});

const nivel = z.object({
    nombre: z.string().trim().min(1, "El nombre es obligatorio").max(60),
    descripcion: z.string().trim().max(200).default(""),
    orden: z.number().int().positive("El orden debe ser mayor que 0"),
    metaXp: z.number().int().positive("La meta de XP debe ser mayor que 0")
});

const ejercicioEscoger = z.object({
    nivelId: z.number().int().positive(),
    tipo: z.literal("escoger"),
    enunciado: z.string().trim().min(1, "El enunciado es obligatorio"),
    opciones: z.array(z.string().trim().min(1, "Ninguna opción puede ir vacia")).length(4, "Deben ser exactamente 4 opciones"),
    correcta: z.number().int().min(1).max(4),
}).refine((e) => new Set(e.opciones.map((o) => o.toLowerCase())).size === 4, {
    message: "Las opciones no pueden repetirse",
    path: ["opciones"],
});

const ejercicioArmar = z.object({
    nivelId: z.number().int().positive(),
    tipo: z.literal("armar"),
    enunciado: z.string().trim().min(1, "La frase en español es obligatoria"),
    fraseCorrecta: z.string().trim().refine((f) => f.split(/\s+/).length >=2, "La frase debe tener al menos 2 palabras"),
    relleno: z.array(z.string().trim().min(1)).max(2, "Maximo 2 palabras de relleno").default([]),
});

function validarEjercicio(datos){
    return datos && datos.tipo === "armar"
    ? ejercicioArmar.parse(datos)
    : ejercicioEscoger.parse(datos);
}

const respuesta = z.object({
    ejercicioId: z.number().int().positive(),
    respuesta: z.union([z.string(), z.array(z.string())]),
});

module.exports = {id, registro, login, nivel, validarEjercicio, respuesta}