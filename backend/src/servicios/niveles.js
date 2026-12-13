const { consulta } = require("../db");
const { nivelesConEstado } = require("../reglas/juego");

async function todosLosNiveles() {
    const { rows } = await consulta(
        'SELECT n.id, n.nombre, n.descripcion, n.orden, n.meta_xp AS "metaXp", COUNT(e.id)::int AS "totalEjercicios" FROM niveles n LEFT JOIN ejercicios e ON e.nivel_id = n.id GROUP BY n.id ORDER BY n.orden'
    );
    return rows;
}

async function nivelesDelEstudiante(usuarioId){
    const niveles = await todosLosNiveles();
    const { rows } = await consulta("SELECT nivel_id, xp FROM progreso WHERE usuario_id = $1", [usuarioId]);
    const xpPorNivel = Object.fromEntries(rows.map((p) => [p.nivel_id, p.xp]));
    return nivelesConEstado(niveles, xpPorNivel);
}

module.exports = { todosLosNiveles, nivelesDelEstudiante};

