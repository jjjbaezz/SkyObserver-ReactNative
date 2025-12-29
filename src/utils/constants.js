// Categorías de observaciones
export const CATEGORIAS = [
  'Fenómeno atmosférico',
  'Astronomía',
  'Aves',
  'Aeronave/Objeto artificial',
  'Otro'
];

// Condiciones del cielo
export const CONDICIONES_CIELO = [
  'Despejado',
  'Parcialmente nublado',
  'Nublado',
  'Bruma',
  'Lluvia ligera',
  'Lluvia',
  'Tormenta'
];

// Direcciones cardinales
export const DIRECCIONES = [
  'Norte',
  'Noreste',
  'Este',
  'Sureste',
  'Sur',
  'Suroeste',
  'Oeste',
  'Noroeste',
  'Cenital (arriba)'
];

// Colores del tema astronómico
export const COLORS = {
  // Azules oscuros y púrpuras nocturnos
  primary: '#1a237e',        // Azul noche profundo
  secondary: '#4a148c',      // Púrpura oscuro
  accent: '#ffd700',         // Dorado (estrellas)
  
  // Degradados de cielo
  skyDawn: '#ff6b9d',        // Rosa amanecer
  skyDay: '#42a5f5',         // Azul día
  skyDusk: '#7e57c2',        // Púrpura atardecer
  skyNight: '#0d1b2a',       // Azul noche muy oscuro
  
  // Colores funcionales
  background: '#0f1419',     // Fondo oscuro
  surface: '#1e2328',        // Superficie cards
  cardBg: '#252a31',         // Fondo de tarjetas
  
  // Textos
  text: '#e8eaed',           // Texto claro
  textSecondary: '#9aa0a6',  // Texto secundario
  textMuted: '#5f6368',      // Texto apagado
  
  // Estados
  success: '#34a853',        // Verde éxito
  warning: '#fbbc04',        // Amarillo advertencia
  error: '#ea4335',          // Rojo error
  info: '#4285f4',           // Azul información
  
  // Transparencias
  overlay: 'rgba(0, 0, 0, 0.7)',
  white: '#ffffff',
  black: '#000000',
  
  // Colores especiales para iconos
  moon: '#f4f4f4',           // Luna
  sun: '#ffd700',            // Sol
  star: '#fffacd',           // Estrella
  meteor: '#ff8c00',         // Meteoro
};

// Iconos por categoría
export const CATEGORIA_ICONOS = {
  'Fenómeno atmosférico': 'cloud',
  'Astronomía': 'moon',
  'Aves': 'bird',
  'Aeronave/Objeto artificial': 'airplane',
  'Otro': 'eye'
};

// Formato de fecha y hora
export const formatearFechaHora = (isoString) => {
  const fecha = new Date(isoString);
  const opciones = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  };
  return fecha.toLocaleDateString('es-DO', opciones);
};

// Formato corto de fecha
export const formatearFechaCorta = (isoString) => {
  const fecha = new Date(isoString);
  return fecha.toLocaleDateString('es-DO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Convertir segundos a formato legible
export const formatearDuracion = (segundos) => {
  if (!segundos) return 'No especificada';
  
  if (segundos < 60) {
    return `${segundos} segundo${segundos !== 1 ? 's' : ''}`;
  }
  
  const minutos = Math.floor(segundos / 60);
  const segsRestantes = segundos % 60;
  
  if (segsRestantes === 0) {
    return `${minutos} minuto${minutos !== 1 ? 's' : ''}`;
  }
  
  return `${minutos}m ${segsRestantes}s`;
};

// Validar coordenadas GPS
export const esCoordenadasValidas = (lat, lng) => {
  return (
    lat !== null &&
    lng !== null &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
};
