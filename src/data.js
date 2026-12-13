// =====================================================================
//  TODO EL CONTENIDO DE LA WEB SE EDITA AQUÍ.
//  Todo lo que ves son datos de ejemplo: cámbialos por los vuestros.
//  Las fechas van en formato AAAA-MM-DDTHH:MM:SS (hora local).
// =====================================================================

export const wedding = {
  novios: ['Aida', 'Damian'],

  // Primer contador: la boda oficial
  oficial: {
    fecha: '2027-02-19T12:30:00',
  },
  
  // Segundo contador: la celebración
  celebracion: {
    fecha: '2027-02-20T12:00:00',
    lugar: 'Lugar de la ceremonia oficial',
  },

  // Apartado "Ceremonia": párrafos de texto y una frase de cierre destacada
  ceremonia: {
    parrafos: [
      'Hoy comienza uno de los viajes más importantes de nuestras vidas, y nos encantaría que las personas que forman parte de ella también fueran protagonistas de este momento tan especial.',
      'Por eso, queremos invitaros a subir a bordo y formar parte de nuestro equipo de maestros de ceremonias, acompañándonos y participando en esta celebración tan importante para nosotros.',
      'Si quieres ser participe del despegue de este viaje, contáctanos y te daremos más detalles.'
    ],
    cierre: 'Porque los mejores viajes siempre se disfrutan más cuando se comparten.',
  },

  // Apartado "Fotos": desde esta fecha (00:00, hora local) aparece el botón de subir fotos
  fotos: {
    desde: '2027-02-20T00:00:00',
    textoCerrado: 'El día de la boda podréis subir aquí todas las fotos que hagáis durante la celebración. ¡Id calentando la cámara!',
    // Descarga de recuerdos: desde esta fecha aparece el botón. `url` es a donde lleva al pulsarlo.
    recuerdos: {
      desde: '2027-02-22T00:00:00',
      url: '',
    },
    textoAbierto: '¡Ya es el gran día! Subid aquí las fotos que hagáis durante la celebración para que no se nos escape ningún momento del viaje.',
  },

  // Destino de la celebración
  ubicacion: {
    nombre: 'La Cartuja Celebraciones',
    direccion: 'Crta. Roche - La Unión, km 1, 5, 30300 Roche, Murcia',
    // Texto que se busca en Google Maps (puede ser el nombre + dirección)
    mapsQuery: 'La Cartuja Celebraciones,Crta. Roche - La Unión, km 1, 5, 30300 Roche, Murcia',
  },

  // Horarios del día de la celebración
  horarios: [
    { hora: '11:45', titulo: 'Facturación', detalle: 'Llegada de invitados y bienvenida' },
    { hora: '12:00', titulo: 'Embarque', detalle: 'Tomada de asientos' },
    { hora: '12:15', titulo: 'Despegue', detalle: 'Comienza la ceremonia' },
    { hora: '13:00', titulo: 'Cóctel', detalle: 'Aperitivos y bebidas en el jardín' },
    { hora: '14:15', titulo: 'Banquete', detalle: 'Todos a la mesa' },
    { hora: '17:30', titulo: 'Turbulencias', detalle: 'Empieza el ajetreo' },
    { hora: '¿¿:??', titulo: 'Aterrizaje', detalle: 'Fin de la fiesta' },
  ],

  // Lo que habrá durante la celebración
  extras: [
    { titulo: 'Mesa de chuches', texto: 'Para endulzar el viaje.' },
    { titulo: 'Photocall', texto: 'Para llevaros un recuerdo de cada destino.' },
    { titulo: 'Libro de firmas', texto: 'Dejadnos unas palabras en el pasaporte.' },
    { titulo: 'Música y baile', texto: 'Con pista abierta hasta el aterrizaje.' },
    { titulo: 'Bingo', texto: 'Recuerdos del viaje como premio.' },
  ],

  // Menú
  menu: {
    coctel: [
      'Marineras',
      'Croquetas de jamón',
      'Caballitos',
      'Brochetas de pollo',
      'Caldero de mar menor',
    ],
    comida: [
      { curso: 'Centro', plato: 'Ensalada, Jamon de cebo ibérico, Tabla de quesos, Gambón a la plancha' },
      { curso: 'Plato', plato: 'Solomillo con salsa pimienta, patatas y verduras' },
      { curso: 'Postre', plato: 'Tarta San  Marcos' },
      { curso: 'Café', plato: 'Café' },
    ],
  },
}
