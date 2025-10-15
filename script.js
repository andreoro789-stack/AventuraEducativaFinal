// Variables globales
let medallas = [];
let juegoActivo = null;
let cartasMemoria = [];
let cartasVolteadas = [];
let numeroBuscar = 0;
let animalActual = '';
let audioContext;
let musicaFondo = null;
let musicaFondoActiva = true;

// DOM Elements
const cursor = document.getElementById('custom-cursor');
const pantallaInicio = document.getElementById('inicio');
const pantallaMenu = document.getElementById('menu');
const juegosContainer = document.getElementById('juegos-container');
const btnEmpezar = document.getElementById('btn-empezar');
const btnMusica = document.getElementById('btn-musica');
const medallasJugador = document.getElementById('medallas-jugador');
const logrosGuardados = document.getElementById('logros-guardados');

// Figuras para memoria
const figuras = ['🔴', '🔵', '🔺', '⭐', '🟢', '🟣', '🟡', '🔶'];

// Animales con sonidos mejorados
const animales = [
  { nombre: 'leon', emoji: '🦁', frecuencia: 120, tipo: 'sawtooth', duracion: 1.2 },
  { nombre: 'perro', emoji: '🐶', frecuencia: 350, tipo: 'square', duracion: 0.8 },
  { nombre: 'gato', emoji: '🐱', frecuencia: 800, tipo: 'sine', duracion: 0.6 },
  { nombre: 'vaca', emoji: '🐮', frecuencia: 180, tipo: 'triangle', duracion: 1.0 },
  { nombre: 'pajaro', emoji: '🐦', frecuencia: 1200, tipo: 'sine', duracion: 0.4 },
  { nombre: 'rana', emoji: '🐸', frecuencia: 600, tipo: 'square', duracion: 0.7 }
];

// Notas para la canción de números (escala musical)
const notasCancion = [262, 294, 330, 349, 392]; // Do, Re, Mi, Fa, Sol

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  initAudioContext();
  cargarLogros();
  configurarCursor();
  configurarEventos();
});

// Inicializar AudioContext
function initAudioContext() {
  try {
    window.AudioContext = window.AudioContext || window.webkitAudioContext;
    audioContext = new AudioContext();
    if (musicaFondoActiva) {
      iniciarMusicaFondo();
    }
  } catch (e) {
    console.log('Web Audio API no soportada');
  }
}

// Configurar cursor personalizado
function configurarCursor() {
  document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  });

  document.addEventListener('mousedown', () => {
    cursor.classList.add('active');
    crearParticulas(cursor.getBoundingClientRect().left, cursor.getBoundingClientRect().top);
    reproducirSonido('clic');
  });

  document.addEventListener('mouseup', () => {
    cursor.classList.remove('active');
  });
  
  document.addEventListener('touchmove', (e) => {
    cursor.style.left = e.touches[0].clientX + 'px';
    cursor.style.top = e.touches[0].clientY + 'px';
  });
}

// Crear partículas al hacer clic
function crearParticulas(x, y) {
  const cantidad = 12;
  const colores = ['#ff6b6b', '#4facfe', '#ffa500', '#9c27b0', '#00f2fe'];
  
  for (let i = 0; i < cantidad; i++) {
    const particula = document.createElement('div');
    particula.style.position = 'fixed';
    particula.style.width = '12px';
    particula.style.height = '12px';
    particula.style.background = colores[Math.floor(Math.random() * colores.length)];
    particula.style.borderRadius = '50%';
    particula.style.left = x + 'px';
    particula.style.top = y + 'px';
    particula.style.pointerEvents = 'none';
    particula.style.zIndex = '9998';
    particula.style.boxShadow = '0 0 15px currentColor';
    
    document.body.appendChild(particula);
    
    const angle = (i * 360 / cantidad) * Math.PI / 180;
    const distance = 60 + Math.random() * 60;
    const duration = 0.8 + Math.random() * 0.7;
    
    particula.animate([
      { 
        transform: 'translate(0, 0) scale(1)',
        opacity: 1
      },
      { 
        transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0)`,
        opacity: 0
      }
    ], {
      duration: duration * 1000,
      easing: 'cubic-bezier(0.1, 0.8, 0.2, 1)'
    });
    
    setTimeout(() => particula.remove(), duration * 1000);
  }
}

// Sistema de sonidos mejorado
function reproducirSonido(tipo, params = {}) {
  if (!audioContext) return;
  
  try {
    switch(tipo) {
      case 'clic':
        reproducirNota(800, 0.1, 'sine');
        break;
      case 'celebracion':
        reproducirAcorde([523, 659, 784], 0.5);
        break;
      case 'error':
        reproducirNota(200, 0.3, 'sawtooth');
        break;
      case 'memoria':
        reproducirNota(params.frecuencia || 400, 0.3, 'sine');
        break;
      case 'numero':
        reproducirNota(params.nota, 0.6, 'sine');
        break;
      case 'cancionCompleta':
        reproducirCancionNumeros();
        break;
      case 'tesoro':
        reproducirAcorde([440, 554, 659], 0.6);
        break;
      case 'casi':
        reproducirNota(300, 0.2, 'triangle');
        break;
      case 'animal':
        reproducirSonidoAnimalReal(params);
        break;
    }
  } catch (e) {
    console.log('Error al reproducir sonido:', e);
  }
}

// Funciones de audio específicas
function reproducirNota(frecuencia, duracion = 0.5, tipo = 'sine') {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.setValueAtTime(frecuencia, audioContext.currentTime);
  oscillator.type = tipo;
  gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duracion);
  
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duracion);
}

function reproducirAcorde(notas, duracion = 0.5) {
  notas.forEach((nota, index) => {
    setTimeout(() => {
      reproducirNota(nota, duracion * 0.8, 'sine');
    }, index * 50);
  });
}

// Sonidos de animales mejorados
function reproducirSonidoAnimalReal(animal) {
  const { frecuencia, tipo, duracion } = animal;
  
  // Crear oscilador principal
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.setValueAtTime(frecuencia, audioContext.currentTime);
  oscillator.type = tipo;
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duracion);
  
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duracion);
  
  // Agregar efecto de vibrato para sonidos más realistas
  if (animal.nombre === 'leon' || animal.nombre === 'vaca') {
    const lfo = audioContext.createOscillator();
    const lfoGain = audioContext.createGain();
    
    lfo.frequency.setValueAtTime(5, audioContext.currentTime);
    lfoGain.gain.setValueAtTime(10, audioContext.currentTime);
    
    lfo.connect(lfoGain);
    lfoGain.connect(oscillator.frequency);
    
    lfo.start();
    lfo.stop(audioContext.currentTime + duracion);
  }
}

// Canción de números
function reproducirCancionNumeros() {
  const letras = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco'];
  
  letras.forEach((letra, index) => {
    setTimeout(() => {
      reproducirNota(notasCancion[index], 0.6, 'sine');
      document.getElementById('msg-cancion').textContent = letra + ' 🎵';
    }, index * 800);
  });
  
  setTimeout(() => {
    document.getElementById('msg-cancion').textContent = '¡Muy bien! 🎶';
  }, 4500);
}

// Iniciar música de fondo
function iniciarMusicaFondo() {
  if (!audioContext || musicaFondo) return;
  
  try {
    const secuencia = () => {
      if (!musicaFondoActiva) return;
      
      reproducirNota(220, 0.3, 'sine');
      setTimeout(() => {
        if (musicaFondoActiva) reproducirNota(277, 0.3, 'sine');
      }, 400);
      setTimeout(() => {
        if (musicaFondoActiva) reproducirNota(330, 0.3, 'sine');
      }, 800);
      
      musicaFondo = setTimeout(secuencia, 2000);
    };
    
    secuencia();
  } catch (e) {
    console.log('Error en música de fondo:', e);
  }
}

// Detener música de fondo
function detenerMusicaFondo() {
  if (musicaFondo) {
    clearTimeout(musicaFondo);
    musicaFondo = null;
  }
}

// Cargar logros guardados
function cargarLogros() {
  const guardado = localStorage.getItem('medallasAventura');
  medallas = guardado ? JSON.parse(guardado) : [];
  actualizarMedallas();
  logrosGuardados.textContent = `Logros: ${medallas.length} 🏆`;
}

// Guardar logros
function guardarLogros() {
  localStorage.setItem('medallasAventura', JSON.stringify(medallas));
  actualizarMedallas();
}

// Actualizar visualización de medallas
function actualizarMedallas() {
  medallasJugador.innerHTML = '';
  medallas.forEach(medalla => {
    const span = document.createElement('span');
    span.textContent = '🏆';
    span.title = medalla;
    medallasJugador.appendChild(span);
  });
}

// Configurar eventos
function configurarEventos() {
  btnEmpezar.addEventListener('click', () => {
    pantallaInicio.classList.add('oculto');
    pantallaMenu.classList.remove('oculto');
    reproducirSonido('celebracion');
  });

  btnMusica.addEventListener('click', () => {
    musicaFondoActiva = !musicaFondoActiva;
    btnMusica.textContent = musicaFondoActiva ? '🔊' : '🔇';
    
    if (musicaFondoActiva) {
      iniciarMusicaFondo();
    } else {
      detenerMusicaFondo();
    }
  });

  // Eventos para el menú
  document.querySelectorAll('.juego-card').forEach(card => {
    card.addEventListener('click', () => {
      const juego = card.getAttribute('data-juego');
      mostrarJuego(juego);
      reproducirSonido('clic');
    });
  });

  // Botones de volver
  document.querySelectorAll('.btn-volver').forEach(btn => {
    btn.addEventListener('click', volverMenu);
  });

  // Eventos específicos
  configurarEventosJuegos();
}

// Configurar eventos específicos de juegos
function configurarEventosJuegos() {
  // Memoria
  // Los eventos se configurarán dinámicamente en iniciarMemoria

  // Canción de números
  document.querySelectorAll('.numero-cancion').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (juegoActivo !== 'cancion') return;
      const numero = parseInt(e.target.getAttribute('data-numero'));
      reproducirNumero(numero);
      reproducirSonido('clic');
    });
  });

  document.getElementById('btn-cancion-completa').addEventListener('click', () => {
    if (juegoActivo === 'cancion') {
      reproducirSonido('cancionCompleta');
      reproducirSonido('clic');
    }
  });

  // Caza del tesoro
  document.querySelectorAll('.objeto-tesoro').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (juegoActivo !== 'tesoro') return;
      const numero = parseInt(e.target.getAttribute('data-numero'));
      verificarTesoro(numero);
      reproducirSonido('clic');
    });
  });

  // Zoológico
  document.getElementById('btn-reproducir-sonido').addEventListener('click', reproducirSonidoAnimal);
  document.querySelectorAll('.opcion-animal').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (juegoActivo !== 'zoo') return;
      const animal = e.target.getAttribute('data-animal');
      verificarAnimal(animal);
      reproducirSonido('clic');
    });
  });
}

// Mostrar un juego
function mostrarJuego(id) {
  pantallaMenu.classList.add('oculto');
  juegosContainer.classList.remove('oculto');
  
  document.querySelectorAll('.juego-seccion').forEach(el => el.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  juegoActivo = id;

  // Inicializar juego
  if (id === 'memoria') iniciarMemoria();
  if (id === 'cancion') iniciarCancion();
  if (id === 'tesoro') iniciarTesoro();
  if (id === 'zoo') iniciarZoo();
}

function volverMenu() {
  juegosContainer.classList.add('oculto');
  pantallaMenu.classList.remove('oculto');
  juegoActivo = null;
  reproducirSonido('clic');
}

// === JUEGO 1: MEMORIA DE FORMAS ===
function iniciarMemoria() {
  const figurasDuplicadas = [...figuras.slice(0, 8), ...figuras.slice(0, 8)];
  const figurasMezcladas = mezclarArray(figurasDuplicadas);
  
  const tablero = document.getElementById('tablero-memoria');
  tablero.innerHTML = '';
  cartasMemoria = [];
  cartasVolteadas = [];
  
  figurasMezcladas.forEach((figura, index) => {
    const carta = document.createElement('div');
    carta.className = 'carta-memoria';
    carta.dataset.figura = figura;
    carta.dataset.index = index;
    carta.textContent = '?';
    carta.addEventListener('click', () => voltearCarta(carta));
    tablero.appendChild(carta);
    cartasMemoria.push({ elemento: carta, figura, emparejada: false });
  });
  
  document.getElementById('msg-memoria').textContent = '';
}

function mezclarArray(array) {
  const copia = [...array];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function voltearCarta(cartaElement) {
  const index = parseInt(cartaElement.dataset.index);
  const carta = cartasMemoria[index];
  
  if (carta.emparejada || cartasVolteadas.length >= 2 || cartaElement.classList.contains('volteada')) {
    return;
  }
  
  cartaElement.textContent = carta.figura;
  cartaElement.classList.add('volteada');
  cartasVolteadas.push(carta);
  
  const frecuencias = { '🔴': 300, '🔵': 400, '🔺': 500, '⭐': 600, '🟢': 350, '🟣': 450, '🟡': 550, '🔶': 650 };
  reproducirSonido('memoria', { frecuencia: frecuencias[carta.figura] || 400 });
  
  if (cartasVolteadas.length === 2) {
    setTimeout(verificarPareja, 1000);
  }
}

function verificarPareja() {
  const [carta1, carta2] = cartasVolteadas;
  
  if (carta1.figura === carta2.figura) {
    carta1.emparejada = true;
    carta2.emparejada = true;
    carta1.elemento.classList.add('emparejada');
    carta2.elemento.classList.add('emparejada');
    reproducirSonido('celebracion');
    
    if (cartasMemoria.every(c => c.emparejada)) {
      document.getElementById('msg-memoria').textContent = '¡Has encontrado todas las parejas! 🎉';
      const medallaNombre = 'Maestro de la Memoria';
      if (!medallas.includes(medallaNombre)) {
        medallas.push(medallaNombre);
        guardarLogros();
      }
    }
  } else {
    carta1.elemento.textContent = '?';
    carta2.elemento.textContent = '?';
    carta1.elemento.classList.remove('volteada');
    carta2.elemento.classList.remove('volteada');
    reproducirSonido('error');
  }
  
  cartasVolteadas = [];
}

// === JUEGO 2: CANCIÓN DE NÚMEROS ===
function iniciarCancion() {
  document.getElementById('msg-cancion').textContent = '¡Toca los números para cantar! 🎵';
}

function reproducirNumero(numero) {
  const nota = notasCancion[numero - 1];
  reproducirSonido('numero', { nota });
  document.getElementById('msg-cancion').textContent = `¡${numero}! 🎵`;
  
  // Otorgar medalla por tocar todos los números
  const medallaNombre = `Cantante del ${numero}`;
  if (!medallas.includes(medallaNombre)) {
    medallas.push(medallaNombre);
    guardarLogros();
  }
}

// === JUEGO 3: CAZA DEL TESORO ===
function iniciarTesoro() {
  numeroBuscar = Math.floor(Math.random() * 5) + 1;
  document.getElementById('numero-buscar').textContent = `¿Dónde está el número ${numeroBuscar}?`;
  document.getElementById('msg-tesoro').textContent = '';
}

function verificarTesoro(numero) {
  const msg = document.getElementById('msg-tesoro');
  if (numero === numeroBuscar) {
    msg.textContent = '¡Lo encontraste! 💎✨';
    msg.style.color = '#2e7d32';
    
    reproducirSonido('tesoro');
    
    const medallaNombre = `Cazador de ${numeroBuscar}`;
    if (!medallas.includes(medallaNombre)) {
      medallas.push(medallaNombre);
      guardarLogros();
      reproducirSonido('celebracion');
    }
    
    setTimeout(iniciarTesoro, 2000);
  } else {
    msg.textContent = '¡Casi! Sigue buscando 😊';
    msg.style.color = '#c62828';
    reproducirSonido('casi');
  }
}

// === JUEGO 4: ZOOLÓGICO MUSICAL ===
function iniciarZoo() {
  const animalRandom = animales[Math.floor(Math.random() * animales.length)];
  animalActual = animalRandom.nombre;
  document.getElementById('animal-sonido').textContent = '?';
  document.getElementById('msg-zoo').textContent = '';
}

function reproducirSonidoAnimal() {
  const animalData = animales.find(a => a.nombre === animalActual);
  document.getElementById('animal-sonido').textContent = animalData.emoji;
  reproducirSonido('animal', animalData);
}

function verificarAnimal(animal) {
  const msg = document.getElementById('msg-zoo');
  if (animal === animalActual) {
    msg.textContent = '¡Correcto! 🎉';
    msg.style.color = '#2e7d32';
    
    const medallaNombre = `Experto en ${animal}`;
    if (!medallas.includes(medallaNombre)) {
      medallas.push(medallaNombre);
      guardarLogros();
      reproducirSonido('celebracion');
    }
    
    setTimeout(iniciarZoo, 2000);
  } else {
    msg.textContent = '¡Inténtalo de nuevo! 😊';
    msg.style.color = '#c62828';
    reproducirSonido('error');
  }
}