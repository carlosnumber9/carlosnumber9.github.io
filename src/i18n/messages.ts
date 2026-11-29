export const spanishMessages = {
  'Frontend developer': 'Desarrollador frontend',
  Experience: 'Experiencia',
  'Academic background': 'Formación académica',
  Skills: 'Tecnologías',
  Projects: 'Proyectos',
  Writing: 'Artículos',
  Presentation: 'Presentación',
  'Portfolio sections': 'Secciones del portfolio',
  'Contact methods': 'Vías de contacto',
  'Call Carlos Pinedo': 'Llamar a Carlos Pinedo',
  'Email Carlos Pinedo': 'Enviar un correo a Carlos Pinedo',
  'LinkedIn profile': 'Perfil de LinkedIn',
  'GitHub profile': 'Perfil de GitHub',
  'Scroll to portfolio sections': 'Ir a las secciones del portfolio',
  'All rights reserved.': 'Todos los derechos reservados.',
  'Download my CV in PDF format': 'Descargar mi CV en formato PDF',
  'Disable inverted veil': 'Cambiar al tema claro',
  'Enable inverted veil': 'Cambiar al tema oscuro',
  'Software Engineer': 'Ingeniero de software',
  'Junior Full-Stack Developer': 'Desarrollador full stack júnior',
  'Systems Intern': 'Becario de sistemas',
  'OCT24-NOW': 'OCT24-ACTUALIDAD',
  'MAY21-FEB24': 'MAY21-FEB24',
  'JUN19-MAY21': 'JUN19-MAY21',
  'SEP16-JUN19': 'SEP16-JUN19',
  dataCenter: 'centro de datos',
  structuredCabling: 'cableado estructurado',
  inventory: 'inventario',
  'Computer Science Engineering': 'Grado en Ingeniería Informática',
  'High School Graduate': 'Bachillerato',
  'Technology and Technical drawing': 'Tecnología y Dibujo Técnico',
  'SEPT13-JUL19': 'SEP13-JUL19',
  'SEPT11-JUN13': 'SEP11-JUN13',
  'Landing page for Carlos Pinedo Santamaría':
    'Página de presentación de Carlos Pinedo Santamaría.',
  'Professional website for lawyer Marta Pinedo Sánchez.':
    'Web profesional de la abogada Marta Pinedo Sánchez.',
  'A very custom finance tracker for my own accounts.':
    'Una aplicación de finanzas a medida para mis propias cuentas.',
  'Simple Pomodoro timer for study/work sessions':
    'Temporizador Pomodoro sencillo para sesiones de estudio o trabajo.',
  'A secret santa app for the Sánchez family.':
    'Una aplicación de amigo invisible para la familia Sánchez.',
  'Personal showcase project.': 'Proyecto personal de muestra.',
  'Hide details for': 'Ocultar detalles de',
  'Show details for': 'Mostrar detalles de',
  Open: 'Abrir',
  'on GitHub': 'en GitHub',
  'Back to Writing': 'Volver a artículos',
  'min read': 'min de lectura',
  Read: 'Leer',
} as const;

export type MessageKey = keyof typeof spanishMessages;
export type Messages = Record<MessageKey, string>;

export const messages: Record<'en' | 'es', Messages> = {
  en: Object.fromEntries(
    Object.keys(spanishMessages).map((key) => [key, key]),
  ) as Messages,
  es: spanishMessages,
};
