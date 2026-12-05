// Demos para clientes - Roycer Cervantes
// Este es el unico archivo que hay que tocar para agregar, quitar o cambiar una demo.
//
// Campos de cada demo:
//   slug         nombre corto, sin espacios. Se usa para la carpeta, el video y la miniatura.
//   nombre       nombre del negocio
//   tipo         tipo de negocio que se muestra en la tarjeta
//   categoria    una de las claves de CATEGORIAS (salud, restaurantes, comercio, servicios)
//   descripcion  una o dos frases sobre lo que trae la pagina
//   tecnologias  lista corta
//   miniatura    imagen de la tarjeta (WebP)
//   video        { mp4, webm } o null mientras no haya video (muestra "Video proximamente")
//   enlace       pagina en vivo que abre "Abrir demo"
//
// Para agregar una demo nueva: copia su carpeta en demos/<slug>/, agrega un objeto aqui
// y corre `npm run grabar` para generar su video y su miniatura.

export const CATEGORIAS = {
  salud:        { nombre: 'Salud',        titulo: 'Páginas web para clínicas, consultorios y centros de salud' },
  restaurantes: { nombre: 'Restaurantes', titulo: 'Páginas web para restaurantes, bares y cocinas de autor' },
  comercio:     { nombre: 'Comercio',     titulo: 'Páginas web para tiendas e inmobiliarias' },
  servicios:    { nombre: 'Servicios',    titulo: 'Páginas web para gimnasios, talleres y negocios de servicios' }
};

const media = slug => ({
  miniatura: `public/thumbs/${slug}.webp`,
  video: { mp4: `public/videos/${slug}.mp4`, webm: `public/videos/${slug}.webm` },
  enlace: `demos/${slug}/`
});

export const DEMOS = [
  {
    slug: 'alba-sonrisa',
    nombre: 'Alba Sonrisa Clínica Dental',
    tipo: 'Clínica dental',
    categoria: 'salud',
    descripcion: 'Tratamientos, antes y después, equipo de odontólogos, preguntas frecuentes y agenda de citas.',
    tecnologias: ['HTML', 'CSS', 'JavaScript', 'SEO local'],
    ...media('alba-sonrisa')
  },
  {
    slug: 'forja-fitness',
    nombre: 'Forja Fitness Club',
    tipo: 'Gimnasio',
    categoria: 'servicios',
    descripcion: 'Clases, planes sin permanencia, horario semanal, entrenadores y calculadora de IMC.',
    tecnologias: ['HTML', 'CSS', 'JavaScript'],
    ...media('forja-fitness')
  },
  {
    slug: 'casa-olivo',
    nombre: 'Casa Olivo Cocina de Autor',
    tipo: 'Restaurante de autor',
    categoria: 'restaurantes',
    descripcion: 'Historia de la casa, carta de temporada, menú degustación, eventos privados y reservas.',
    tecnologias: ['HTML', 'CSS', 'JavaScript', 'Español e inglés'],
    ...media('casa-olivo')
  },
  {
    slug: 'la-tribu',
    nombre: 'La Tribu Restobar',
    tipo: 'Restobar',
    categoria: 'restaurantes',
    descripcion: 'Carta por categorías, combos del día, agenda de eventos y pedidos a domicilio por WhatsApp.',
    tecnologias: ['HTML', 'CSS', 'JavaScript', 'WhatsApp'],
    ...media('la-tribu')
  },
  {
    slug: 'aurea-spa',
    nombre: 'Aurea Estética y Spa',
    tipo: 'Estética y spa',
    categoria: 'salud',
    descripcion: 'Tratamientos faciales y corporales, promociones, bonos de regalo y agenda en línea.',
    tecnologias: ['HTML', 'CSS', 'JavaScript'],
    ...media('aurea-spa')
  },
  {
    slug: 'dr-salcedo',
    nombre: 'Dr. Martín Salcedo Cirugía Plástica',
    tipo: 'Cirugía plástica',
    categoria: 'salud',
    descripcion: 'Perfil del cirujano, procedimientos, resultados, paquetes para pacientes del exterior y valoración virtual.',
    tecnologias: ['HTML', 'CSS', 'JavaScript', 'Español e inglés'],
    ...media('dr-salcedo')
  },
  {
    slug: 'torque',
    nombre: 'Torque Centro Automotriz',
    tipo: 'Taller automotriz',
    categoria: 'servicios',
    descripcion: 'Servicios del taller, cotizador, vehículos usados con peritaje, garantía y citas.',
    tecnologias: ['HTML', 'CSS', 'JavaScript', 'Cotizador'],
    ...media('torque')
  },
  {
    slug: 'nido-propiedades',
    nombre: 'Nido Propiedades',
    tipo: 'Inmobiliaria',
    categoria: 'comercio',
    descripcion: 'Buscador de casas y apartamentos, proyectos sobre planos, asesores y formulario para vender.',
    tecnologias: ['HTML', 'CSS', 'JavaScript', 'Filtros'],
    ...media('nido-propiedades')
  },
  {
    slug: 'huellitas',
    nombre: 'Huellitas 24/7 Clínica Veterinaria',
    tipo: 'Clínica veterinaria',
    categoria: 'salud',
    descripcion: 'Urgencias 24 horas, servicios, planes de salud por edad, equipo y agenda de citas.',
    tecnologias: ['HTML', 'CSS', 'JavaScript'],
    ...media('huellitas')
  },
  {
    slug: 'madera-viva',
    nombre: 'Madera Viva Muebles',
    tipo: 'Tienda de muebles',
    categoria: 'comercio',
    descripcion: 'Catálogo por categorías, muebles a la medida, ambientes, envíos y compra por WhatsApp.',
    tecnologias: ['HTML', 'CSS', 'JavaScript', 'Catálogo'],
    ...media('madera-viva')
  }
];
