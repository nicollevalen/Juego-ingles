const XP_POR_ACIERTO = 10;

function normalizarFrase(texto) {
    return String(texto).toLowerCase().replace(/[.,?!¿¡]/g, "").replace(/\s+/g, " ").trim();
}

function compararFrase(armada, correcta) {
    return normalizarFrase(armada) == normalizarFrase(correcta);
}

function palabras(frase) {
    return frase.replace(/[.,?!¿¡]/g, "").split(/\s+/).filter(Boolean);
}

//XP si termino con vidas
function calcularXp(vidas, aciertos) {
    return vidas > 0 ? aciertos * XP_POR_ACIERTO : 0;
}

function nivelesConEstado(niveles, xpPorNivel) {
    let anteriorSuperado = true;
    return niveles
        .filter((n) => n.totalEjercicios > 0)
        .map((n) => {
            const xp = xpPorNivel[n.id] || 0;
            let estado = "bloqueado";
            if (anteriorSuperado) estado = xp >= n.metaXp ? "superado" : "abierto";
            anteriorSuperado = estado === "superado";
            return { ...n, xp, estado };
        });
}

function barajar(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j]], copia[[i]];
    }
    return copia;
}

module.exports = {
    XP_POR_ACIERTO, normalizarFrase, compararFrase, palabras, calcularXp, nivelesConEstado, barajar,
};