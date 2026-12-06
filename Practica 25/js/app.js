/**
 *  app.js — Controlador del detector de emociones con FaceAPI
 */

// Referencias a elementos del DOM
const video = document.getElementById('video');
const emoji = document.getElementById('emoji');
const emotionText = document.getElementById('emotion-text');

// Mapa de emociones soportadas por face-api.js a emoji y texto en español
const EMOCIONES = {
    happy: { emoji: '😄', texto: 'Felicidad' },
    sad: { emoji: '😢', texto: 'Tristeza' },
    angry: { emoji: '😡', texto: 'Enojo' },
    surprised: { emoji: '😲', texto: 'Sorpresa' },
    fearful: { emoji: '😨', texto: 'Miedo' },
    disgusted: { emoji: '🤢', texto: 'Desagrado' },
    neutral: { emoji: '😐', texto: 'Neutral' }
};

let isDetecting = false;
let detectionInterval = null;

/**
 * Punto de entrada de la página.
 */
document.addEventListener('DOMContentLoaded', init);

/**
 * Inicializa los modelos, enciende la cámara y arranca la detección periódica.
 */
async function init() {
    try {
        emotionText.textContent = 'Cargando modelos...';
        await loadModels();

        emotionText.textContent = 'Iniciando cámara...';
        await startCamera();

        emotionText.textContent = 'Esperando detección...';

        // Evita acumular intervalos si init se invocara más de una vez
        if (detectionInterval) {
            clearInterval(detectionInterval);
        }

        video.addEventListener('playing', detectEmotion, { once: true });
        detectionInterval = setInterval(detectEmotion, 2000);
    } catch (error) {
        console.error(error);
        emoji.textContent = '⚠️';
        emotionText.textContent = 'No se pudo cargar FaceAPI o acceder a la cámara.';
    }
}

/**
 * Carga los modelos locales de detección facial y expresiones.
 */
async function loadModels() {
    if (typeof faceapi === 'undefined') {
        throw new Error('La librería face-api.js no se cargó correctamente.');
    }

    await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('./models'),
        faceapi.nets.faceExpressionNet.loadFromUri('./models')
    ]);
}

/**
 * Solicita permiso de cámara al navegador y conecta el stream al elemento video.
 */
async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Este navegador no soporta acceso a la cámara.');
    }

    const stream = await navigator.mediaDevices.getUserMedia({
        video: true
    });

    video.srcObject = stream;
}

/**
 * Detecta un rostro en el frame actual del video y actualiza la emoción principal.
 */
async function detectEmotion() {
    // Evita ejecutar detecciones simultáneas o sobre un video sin frames listos
    if (isDetecting || video.readyState < 2) {
        return;
    }

    isDetecting = true;

    try {
        const deteccion = await faceapi
            .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceExpressions();

        if (deteccion) {
            const mainEmotion = getMainEmotion(deteccion.expressions);
            updateUI(mainEmotion);
        }
    } catch (error) {
        console.error('Error durante la detección de emociones:', error);
    } finally {
        isDetecting = false;
    }
}

/**
 * Obtiene la emoción con mayor probabilidad dentro de las expresiones detectadas.
 *
 * @param {Object} expressions - Objeto de probabilidades por emoción
 * @returns {string} Nombre de la emoción dominante
 */
function getMainEmotion(expressions) {
    let maxValue = 0;
    let mainEmotion = 'neutral';

    for (const [emotion, value] of Object.entries(expressions)) {
        if (typeof value === 'number' && value > maxValue) {
            maxValue = value;
            mainEmotion = emotion;
        }
    }

    return mainEmotion;
}

/**
 * Actualiza el emoji y el texto mostrado según la emoción detectada.
 *
 * @param {string} emotion - Clave de la emoción detectada
 */
function updateUI(emotion) {
    const estado = EMOCIONES[emotion] || EMOCIONES.neutral;
    emoji.textContent = estado.emoji;
    emotionText.textContent = estado.texto;
}
