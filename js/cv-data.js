// Edita este archivo con tu información. Todo lo que pongas aquí es PÚBLICO.
window.CV = {
  nombre: 'Andrés Felipe Vélez Alcaraz',
  nombreCorto: 'Andrés Vélez',
  roles: ['Desarrollador Backend', 'Analista de Datos', 'Ingeniería de Sistemas'],
  ubicacion: 'Medellín, Antioquia, Colombia',
  foto: 'https://github.com/andrias01.png',
  sobreMi:
    'Estudiante de Ingeniería de Sistemas (7.° semestre) con experiencia en desarrollo backend (Java, Spring Boot, Python, Node.js, AWS), análisis de datos y automatización de procesos. Diseño soluciones tecnológicas que optimizan operaciones y apoyan la toma de decisiones, combinando la visión técnica con 7 años de experiencia real gestionando la operación de un negocio.',
  disponibilidad: 'Disponible tiempo completo, lunes a viernes · Vehículo propio · Medellín y Oriente Antioqueño',

  destacados: [
    { valor: '7+', texto: 'años gestionando operación y datos de negocio' },
    { valor: '100+', texto: 'consultas mensuales atendidas por mi chatbot en producción' },
    { valor: '99%', texto: 'disponibilidad del backend desplegado en cloud' },
    { valor: '7', texto: 'certificaciones en Python, Java, Git y AWS' },
  ],

  contacto: [
    { label: 'Correo', url: 'mailto:andresjobpk@gmail.com', icono: '✉️' },
    { label: 'WhatsApp', url: 'https://wa.me/573057477830', icono: '💬' },
    { label: 'GitHub', url: 'https://github.com/andrias01', icono: '🐙' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/andr%C3%A9s-felipe-v%C3%A9lez-alcaraz-264519292/', icono: '💼' },
    { label: 'Platzi', url: 'https://platzi.com/p/Andrias01', icono: '🎓' },
  ],

  experiencia: [
    {
      cargo: 'Desarrollador Backend Junior — Analítica y Automatización',
      empresa: 'Proyecto independiente (restaurante)',
      periodo: 'Ene 2024 — Presente',
      lugar: 'Antioquia, Colombia · Remoto / Freelance',
      logros: [
        'Diseñé, desarrollé y desplegué un chatbot que atiende más de 100 consultas mensuales de clientes reales en producción continua.',
        'Integré la API de ChatGPT (GPT-3.5 Turbo) para NLP y Google Sheets API como fuente de datos dinámica, eliminando redespliegues.',
        'Automaticé la gestión de datos del negocio (menú, horarios, precios) en tiempo real, llevando el tiempo de actualización a cero.',
        'Construí el backend con Node.js + Express, desplegado en cloud con disponibilidad del 99%+.',
        'Documenté la arquitectura para escalar a múltiples sucursales.',
      ],
      tags: ['Node.js', 'Express', 'OpenAI API', 'Google Sheets API', 'Cloud'],
    },
    {
      cargo: 'Supervisor de Operaciones y Gestión Comercial',
      empresa: 'Restaurante La Curva Del Gordo',
      periodo: '7 años — Actual',
      lugar: 'Antioquia, Colombia · Presencial',
      logros: [
        'Controlé y analicé indicadores operativos diarios (ventas, inventario, costos), reportando a gerencia.',
        'Administré y cuadré caja diariamente con precisión, generando reportes financieros.',
        'Gestioné la base de datos del restaurante (productos, precios, clientes) para decisiones comerciales basadas en datos.',
        'Supervisé un equipo de más de 5 personas (cocina, meseros, cajeros, auxiliares), asignando turnos y estándares de calidad.',
        'Controlé inventarios de insumos perecederos, minimizando pérdidas por caducidad.',
        'Gestioné proveedores: negociación, pedidos, recepción y verificación de mercancía.',
      ],
      tags: ['KPIs', 'Reportes financieros', 'Inventarios', 'Liderazgo'],
    },
    {
      cargo: 'Desarrollador Backend — Proyecto Institucional (REDIS)',
      empresa: 'Universidad Católica de Oriente',
      periodo: '2023',
      lugar: 'Rionegro, Antioquia · Presencial',
      logros: [
        'Diseñé e implementé una base de datos relacional normalizada en MySQL (3FN) para gestión institucional.',
        'Desarrollé módulos backend en Java con SOLID y Clean Code en un equipo de 4 personas, con más del 60% de cobertura en JUnit y Mockito.',
        'Trabajé con Git y GitHub: control de versiones, pull requests y revisión de código.',
      ],
      tags: ['Java', 'MySQL', 'JUnit', 'Mockito', 'Git'],
    },
  ],

  habilidades: [
    { grupo: 'Lenguajes', items: ['Java (Avanzado)', 'Python', 'JavaScript', 'TypeScript', 'Node.js', 'Express', 'SQL'] },
    { grupo: 'Frameworks', items: ['Spring Boot', 'Spring Security', 'Spring Data JPA', 'Hibernate', 'Angular', 'React'] },
    { grupo: 'Bases de datos', items: ['PostgreSQL', 'MySQL', 'AWS DynamoDB', 'Diseño relacional', 'SQL avanzado'] },
    { grupo: 'Cloud & DevOps', items: ['AWS EC2', 'AWS S3', 'AWS RDS', 'AWS Lambda', 'API Gateway', 'Docker', 'GitHub Actions (CI/CD)'] },
    { grupo: 'Analítica & BI', items: ['SQL para análisis', 'Dashboards', 'KPIs', 'Integración de APIs', 'Power BI', 'Automatización de reportes'] },
    { grupo: 'Arquitectura & herramientas', items: ['Microservicios', 'RESTful APIs', 'Hexagonal', 'MVC', 'SOLID', 'Clean Code', 'Git', 'Scrum', 'Azure DevOps'] },
    { grupo: 'En aprendizaje', items: ['Kafka', 'Kubernetes', 'Machine Learning', 'Power BI Avanzado', 'Modelos estadísticos'], aprendiendo: true },
  ],

  competencias: [
    'Análisis de datos e indicadores de desempeño (KPIs)',
    'Tableros de control y reportes con SQL y herramientas BI',
    'Automatización y optimización de procesos operativos',
    'Modelado y gestión de bases de datos relacionales',
    'Desarrollo backend: Java, Spring Boot, Python, Node.js',
    'Cloud Computing: AWS (EC2, S3, RDS, Lambda, API Gateway)',
    'Metodologías ágiles (Scrum) y control de versiones (Git)',
    'Diagnóstico de necesidades de mejora en procesos y sistemas',
    'Gestión comercial, servicio al cliente y reporte a gerencia',
  ],

  proyectos: [
    {
      nombre: 'Chatbot para restaurante',
      descripcion: 'Asistente con IA en producción que responde consultas de clientes con datos en vivo desde Google Sheets.',
      tags: ['Node.js', 'OpenAI', 'Google Sheets API'],
    },
    {
      nombre: 'REDIS — Proyecto institucional',
      descripcion: 'Backend en Java y base de datos MySQL normalizada para gestión institucional en la UCO.',
      tags: ['Java', 'MySQL', 'JUnit'],
    },
    {
      nombre: 'Finanzas personales',
      descripcion: 'App privada con Google Apps Script + Google Sheets, protegida con inicio de sesión de Google.',
      url: 'finanzas.html',
      privado: true,
      tags: ['Apps Script', 'Google Sheets', 'OAuth'],
    },
    {
      nombre: 'Más en GitHub',
      descripcion: 'Repositorios, ejercicios y proyectos personales.',
      url: 'https://github.com/andrias01',
      tags: ['GitHub'],
    },
  ],

  educacion: [
    {
      titulo: 'Ingeniería de Sistemas',
      institucion: 'Universidad Católica de Oriente',
      periodo: '2021 — En curso (7.° semestre)',
      detalle: 'Rionegro, Antioquia · POO · Estructuras de Datos · Bases de Datos · Arquitectura de Software · Metodologías Ágiles',
      icono: '🎓',
    },
    {
      titulo: 'Estudios secundarios',
      institucion: 'I.E. Niño Jesús de Praga / Normal Superior de Medellín',
      periodo: '2008 — 2013',
      icono: '🏫',
    },
  ],

  certificaciones: [
    { nombre: 'Fundamentos de Ingeniería de Software', entidad: 'Platzi', anio: '2026' },
    { nombre: 'Fundamentos de Python', entidad: 'Platzi', anio: '2026' },
    { nombre: 'Curso de Java', entidad: 'Platzi', anio: '2026' },
    { nombre: 'Git y GitHub', entidad: 'Platzi', anio: '2026' },
    { nombre: 'AWS: Cómputo, Almacenamiento y Bases de Datos', entidad: 'Platzi', anio: '2026' },
    { nombre: 'AWS: Fundamentos del Cloud Computing', entidad: 'Platzi', anio: '2026' },
    { nombre: 'Introducción al Desarrollo Backend', entidad: 'Platzi', anio: '2026' },
  ],

  idiomas: [
    { idioma: 'Español', nivel: 'Nativo', pct: 100 },
    { idioma: 'Inglés', nivel: 'B1 — Intermedio · lectura técnica fluida', pct: 55 },
  ],
};
