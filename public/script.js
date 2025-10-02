// ===================================================================================
// --- INICIO DE LA SECCIÓN DE DATOS MANUALES COMPLETOS ---
// Estos datos son la base de todo. Para actualizarlos, solo hay que reemplazar
// estos dos bloques de números.
// ===================================================================================

// 1. FRECUENCIA HISTÓRICA COMPLETA DE CADA NÚMERO
const DATOS_FRECUENCIA = {
    "0": 271, "1": 341, "2": 317, "3": 330, "4": 338, "5": 353, "6": 309, "7": 342, "8": 323,
    "9": 344, "10": 321, "11": 344, "12": 339, "13": 311, "14": 326, "15": 342, "16": 335, "17": 352,
    "18": 306, "19": 326, "20": 330, "21": 321, "22": 350, "23": 319, "24": 309, "25": 337, "26": 298,
    "27": 322, "28": 319, "29": 304, "30": 328, "31": 304, "32": 332, "33": 338, "34": 329, "35": 326,
    "36": 325, "37": 320, "38": 334, "39": 317, "40": 333, "41": 315, "42": 330, "43": 334, "44": 332, "45": 319
};

// 2. ATRASO EXACTO DE CADA NÚMERO (Cuántos sorteos lleva sin salir)
const DATOS_ATRASO = {
    "0": 24, "1": 14, "2": 6, "3": 1, "4": 19, "5": 11, "6": 1, "7": 13, "8": 2, "9": 3,
    "10": 6, "11": 3, "12": 13, "13": 2, "14": 21, "15": 3, "16": 25, "17": 3, "18": 1,
    "19": 19, "20": 3, "21": 21, "22": 3, "23": 12, "24": 33, "25": 2, "26": 19, "27": 39,
    "28": 1, "29": 3, "30": 2, "31": 13, "32": 26, "33": 14, "34": 19, "35": 1, "36": 12,
    "37": 44, "38": 21, "39": 3, "40": 13, "41": 2, "42": 1, "43": 41, "44": 2, "45": 21
};

// ===================================================================================
// --- LÓGICA DE GENERACIÓN (ahora usa los datos locales de arriba) ---
// ===================================================================================

let modoActual = 'calientes';

// --- POOLS DE NÚMEROS (PRE-CALCULADOS PARA EFICIENCIA) ---

// Pool para "Más Salidores" (Calientes), ponderado por frecuencia
const poolNumerosCalientes = (() => {
    const pool = [];
    for (const numero in DATOS_FRECUENCIA) {
        const peso = Math.round(DATOS_FRECUENCIA[numero] / 5);
        for (let i = 0; i < peso; i++) {
            pool.push(parseInt(numero));
        }
    }
    return pool;
})();

// Pool para "Más Atrasados" (Fríos), seleccionando los 15 más overdue
const poolNumerosAtrasados = (() => {
    const atrasosArray = Object.entries(DATOS_ATRASO).map(([num, atr]) => [parseInt(num), atr]);
    atrasosArray.sort((a, b) => b[1] - a[1]);
    return atrasosArray.slice(0, 15).map(item => item[0]);
})();

// --- FUNCIONES DE GENERACIÓN ---
function shuffleArray(array) {
    let newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

function generarNumerosCalientes() {
    let numerosElegidos = new Set();
    while (numerosElegidos.size < 6) {
        const indice = Math.floor(Math.random() * poolNumerosCalientes.length);
        numerosElegidos.add(poolNumerosCalientes[indice]);
    }
    return [...numerosElegidos].sort((a, b) => a - b);
}

function generarNumerosAtrasados() {
    const atrasadosMezclados = shuffleArray([...poolNumerosAtrasados]);
    return atrasadosMezclados.slice(0, 6).sort((a, b) => a - b);
}

function generarNumerosMixtos() {
    let numerosElegidos = new Set();
    while (numerosElegidos.size < 3) {
        const indice = Math.floor(Math.random() * poolNumerosCalientes.length);
        numerosElegidos.add(poolNumerosCalientes[indice]);
    }
    const atrasadosMezclados = shuffleArray([...poolNumerosAtrasados]);
    let i = 0;
    while (numerosElegidos.size < 6 && i < atrasadosMezclados.length) {
        numerosElegidos.add(atrasadosMezclados[i]);
        i++;
    }
    while (numerosElegidos.size < 6) {
         numerosElegidos.add(atrasadosMezclados[i] || Math.floor(Math.random() * 46));
         i++;
    }
    return [...numerosElegidos].sort((a, b) => a - b);
}

// --- MANEJO DE LA INTERFAZ (UI) ---

function mostrarNumeros() {
    let numerosGenerados;
    switch (modoActual) {
        case 'calientes': numerosGenerados = generarNumerosCalientes(); break;
        case 'atrasados': numerosGenerados = generarNumerosAtrasados(); break;
        case 'mixto': numerosGenerados = generarNumerosMixtos(); break;
        default: numerosGenerados = generarNumerosCalientes();
    }
    
    let casilleros = document.querySelectorAll(".number-box");
    casilleros.forEach(casilla => {
        casilla.classList.remove('reveal');
        casilla.querySelector('span').textContent = '?';
    });

    setTimeout(() => {
        casilleros.forEach((casilla, index) => {
            setTimeout(() => {
                casilla.querySelector('span').textContent = numerosGenerados[index];
                casilla.classList.add('reveal');
            }, index * 150);
        });
    }, 100);
}

document.getElementById("generate-btn").addEventListener("click", mostrarNumeros);

const descripciones = {
    calientes: "6 números con mayor probabilidad basados en la frecuencia histórica completa.",
    atrasados: "6 números elegidos entre los 15 que más tiempo llevan sin salir.",
    mixto: "Combinación equilibrada de 3 números calientes y 3 fríos."
};

function actualizarDescripcion() {
    document.getElementById('strategy-description').textContent = descripciones[modoActual];
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelector('.tab-btn.active').classList.remove('active');
        btn.classList.add('active');
        modoActual = btn.dataset.modo;
        actualizarDescripcion();
    });
});

// Inicializamos la descripción al cargar la página.
actualizarDescripcion();