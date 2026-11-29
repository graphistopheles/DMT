/* DEMETER · datos de negocio y contenido editable.
   Los valores marcados con XXXX o X son provisorios: reemplazar antes de publicar. */
window.DEMETER = {
  P: {
    resolucionSeremi: '2613533379',
    telefono: '56 9 92076783',
    whatsapp: '56 9 92076783',
    correo: 'contacto@demeterpest.cl',  /* reemplazar por el correo real */
    respuestaHogarMin: '20',
    callbackMin: '15',
    horaCorteMismoDia: '14:00',
    reingresoHoras: '2',
    garantiaDias: '30',
    slaLlamadaHoras: '2',
    slaTerrenoHoras: '24',
    propuestaEmpresasHoras: '48',
    respuestaEmpresasHoras: '24',
    seguroRcUF: '10.000',          /* confirmar con la póliza vigente */
    precioDesde: 'X',
    horario: 'lun a sáb, 8:00 a 20:00',
    aniosEquipo: 'X',
    razonSocial: 'Razón social',
    rut: 'XX.XXX.XXX-X',
    direccion: 'Dirección',
    fechaPrivacidad: 'octubre de 2026'
  },

  /* Enlaces externos. Si un valor queda vacío, el enlace se oculta del sitio
     (salvo el reporte, que entonces lleva al reporte interactivo de la página). */
  LINKS: {
    portal: '',
    google: '',
    privacidad: 'privacidad.html',   /* borrador: revisar con asesoría legal antes de publicar */
    terminos: '',
    trabaja: '',
    reporte: '',      /* ej.: 'assets/reporte-ejemplo.pdf' */
    carpeta: ''       /* ej.: 'assets/carpeta-acreditaciones.pdf' */
  },

  /* URL que recibe los formularios por POST (Formspree, Getform, tu CRM, etc.).
     Si queda vacía, la solicitud se completa por WhatsApp o por correo, con el mensaje ya redactado. */
  ENDPOINT: '',

  WA: {
    hogar: 'Hola DEMETER, quiero cotizar un control de plagas para mi casa{comuna}.',
    plaga: 'Hola DEMETER, tengo {plaga} en mi casa y quiero cotizar.',
    foto: 'Hola DEMETER, les mando una foto de una plaga que no reconozco.',
    empresas: 'Hola DEMETER, quiero cotizar un programa de control de plagas para mi {tipo}.'
  },

  SEALS: [
    ['i-shield', 'SEREMI de Salud RM', 'Resolución Sanitaria N.º {resolucionSeremi}'],
    ['i-flask', 'ISP', 'Solo productos registrados'],
    ['i-badge', 'Aplicadores', 'Credencial SEREMI vigente'],
    ['i-umbrella', 'Seguro', 'Responsabilidad civil por {seguroRcUF} UF'],
    ['i-doc', 'Certificado', 'Digital, en cada visita']
  ],

  /* Comunas destacadas en el mapa: [nombre, latitud, longitud, visita el mismo día] */
  COMUNAS: [
    ['Las Condes', -33.410, -70.555, true],
    ['Vitacura', -33.390, -70.595, true],
    ['Lo Barnechea', -33.352, -70.518, true],
    ['La Reina', -33.445, -70.540, true],
    ['Providencia', -33.430, -70.610, true],
    ['Ñuñoa', -33.456, -70.598, true],
    ['Chicureo (Colina)', -33.285, -70.650, true],
    ['Colina', -33.200, -70.675, false],
    ['Pudahuel', -33.440, -70.760, false],
    ['Quilicura', -33.360, -70.730, false],
    ['San Bernardo', -33.592, -70.700, false]
  ],

  /* Resto del Gran Santiago, con visita programada */
  COMUNAS_RESTO: ['Cerrillos', 'Cerro Navia', 'Conchalí', 'El Bosque', 'Estación Central', 'Huechuraba', 'Independencia',
    'La Cisterna', 'La Florida', 'La Granja', 'La Pintana', 'Lo Espejo', 'Lo Prado', 'Macul', 'Maipú',
    'Pedro Aguirre Cerda', 'Peñalolén', 'Puente Alto', 'Quinta Normal', 'Recoleta', 'Renca', 'San Joaquín',
    'San Miguel', 'San Ramón', 'Santiago'],

  /* Equipo en terreno: [nombre, especialidad, foto (ruta opcional)].
     Mientras esté vacío, la grilla de personas no se muestra. */
  TEAM: [],

  /* [producto, principio activo, categoría toxicológica, N.º registro ISP, tiempo de reingreso].
     Mientras esté vacío, el desplegable "Qué productos usamos" no se muestra. */
  PRODUCTOS: [],

  STEPS: [
    ['Inspeccionamos', 'Buscamos por dónde entran, dónde se esconden y qué las atrae.'],
    ['Controlamos', 'Aplicamos solo donde hace falta, con productos de baja toxicidad.'],
    ['Prevenimos', 'Sellamos accesos y te dejamos recomendaciones para tu casa.'],
    ['Registramos', 'El certificado digital te llega al correo el mismo día.']
  ],

  /* [id, nombre común, nombre científico, dónde suele estar, qué hacemos, chip del cotizador, cómo reconocerla] */
  PESTS: [
    ['rat', 'Ratones y ratas', 'Rattus norvegicus · Mus musculus', 'Entretecho, bodega y jardín', 'Los eliminamos y sellamos por donde entran. Si el acceso queda abierto, vuelven.', 'Ratones', 'Fecas oscuras del tamaño de un grano de arroz, ruidos en el entretecho de noche y bolsas o cables roídos.'],
    ['spider', 'Araña de rincón', 'Loxosceles laeta', 'Dormitorios, closets y rincones', 'Revisamos los lugares oscuros y quietos donde se esconde, empezando por los closets.', 'Arañas', 'Araña café de patas largas que huye de la luz. Telas desordenadas detrás de muebles, cuadros y ropa guardada.'],
    ['roach', 'Cucarachas', 'Blattella germanica', 'Cocina y baños', 'Tratamiento focalizado bajo muebles y artefactos, sin desordenar tu casa.', 'Cucarachas', 'Puntos negros como granos de pimienta, olor a humedad y cápsulas de huevos detrás de los artefactos.'],
    ['ant', 'Hormigas', 'Linepithema humile', 'Cocina, terraza y jardín', 'Seguimos la fila hasta el nido y lo eliminamos ahí.', 'Hormigas', 'Filas hacia la cocina o el basurero y tierra fina en las juntas del piso o de la terraza.'],
    ['wasp', 'Avispas y plagas de temporada', 'Vespula germanica', 'Aleros, jardín y quincho', 'Chaqueta amarilla, chinche del arce, pulgas y garrapatas. Llegamos antes de que te arruinen el verano.', 'Avispas', 'Avispas que entran y salen siempre del mismo punto del alero, del suelo o de un muro.'],
    ['bird', 'Palomas', 'Columba livia', 'Techos, aleros y paneles solares', 'Exclusión física para que no aniden, sin dañar a las aves.', 'Palomas', 'Fecas en balcones y paneles, ramas acumuladas en los aleros y aleteo bajo el techo.'],
    ['unknown', '¿No sabes qué es?', 'Identificación sin costo', 'Donde sea que la hayas visto', 'Mándanos una foto por WhatsApp. Un técnico la identifica y te dice qué hacer.', null, '']
  ],

  CHIPS: ['Ratones', 'Arañas', 'Cucarachas', 'Hormigas', 'Avispas', 'Palomas', 'Otra', 'No estoy seguro'],

  /* Calendario orientativo para Santiago: [id, nombre, meses, índices de mes, qué aparece, qué hacemos] */
  SEASONS: [
    ['primavera', 'Primavera', 'sep · oct · nov', [8, 9, 10], 'Las hormigas reactivan sus colonias y aparecen las primeras reinas de avispa buscando dónde anidar.', 'Barrera perimetral y control temprano de nidos.'],
    ['verano', 'Verano', 'dic · ene · feb', [11, 0, 1], 'Es la época de la chaqueta amarilla. La araña de rincón y las cucarachas están más activas con el calor.', 'Control de avispas y tratamiento de closets, cocina y baños.'],
    ['otono', 'Otoño', 'mar · abr · may', [2, 3, 4], 'Con el frío, los roedores buscan refugio dentro de las casas.', 'Sellado de accesos y estaciones de cebo con llave.'],
    ['invierno', 'Invierno', 'jun · jul · ago', [5, 6, 7], 'Ratones y ratas se instalan en entretechos y bodegas.', 'Revisión de entretecho y monitoreo de estaciones.']
  ],

  /* Hallazgos de la lupa: [x %, y %, título, descripción] sobre el plano de 600 × 480 */
  FINDS: [
    [25, 84, 'Rendija bajo la puerta', 'Un ratón cabe por un espacio del grosor de un lápiz. Por eso sellamos los accesos.'],
    [78.3, 18, 'Bajo el lavaplatos', 'Calor, humedad y migas: el refugio favorito de la cucaracha. Ahí aplicamos, y no en toda la cocina.'],
    [89, 72, 'Fondo del closet', 'La araña de rincón busca lugares oscuros y quietos. Revisamos la ropa guardada y los zócalos.'],
    [86.7, 58.7, 'Pasada de cañería', 'Una cañería sin sellar es una autopista para roedores. La sellamos.'],
    [34, 90, 'Grieta en la terraza', 'Una fila de hormigas casi siempre termina en una grieta. Seguimos el rastro hasta el nido.']
  ],

  FAQ_HOGAR: [
    ['¿Es seguro para mis hijos y mis mascotas?', 'Trabajamos pensando en ellos. Usamos productos registrados en el ISP, de baja toxicidad, y cebos dentro de estaciones con llave. Antes de empezar te decimos cuánto tiempo mantenerlos fuera del área tratada.'],
    ['¿Tengo que salir de la casa?', 'Solo del área tratada y por {reingresoHoras} horas, mientras ventila. Para ratones y cebos no tienes que salir.'],
    ['¿Deja olor o manchas?', 'Muy poco olor y ninguna mancha. Usamos fórmulas de bajo olor y aplicamos solo donde hace falta, sin tocar muebles ni superficies.'],
    ['¿Cuánto cuesta?', 'Depende de la plaga y del tamaño de tu casa. Una visita parte en ${precioDesde}. Cotiza en 2 minutos y te damos el valor exacto.'],
    ['¿Pueden venir hoy?', 'En el sector oriente, sí. Escríbenos antes de las {horaCorteMismoDia} y coordinamos la visita para el mismo día. En el resto del Gran Santiago te damos el primer horario disponible.'],
    ['¿Qué pasa si la plaga vuelve?', 'Volvemos sin costo dentro de los {garantiaDias} días de garantía. Queda por escrito en tu certificado.'],
    ['¿Qué hago antes de la visita?', 'Guarda alimentos y utensilios y despeja el acceso a las zonas afectadas. Te mandamos la lista completa por WhatsApp.'],
    ['¿Es lo mismo que fumigar?', 'Fumigar es una de nuestras herramientas. Además buscamos la causa y cerramos los accesos para que la plaga no vuelva.']
  ],

  FAQ_EMPRESAS: [
    ['¿Sus certificados son válidos ante la SEREMI?', 'Sí. Emitimos un certificado foliado con nuestra Resolución Sanitaria N.º {resolucionSeremi} y la firma del aplicador acreditado.'],
    ['¿Pueden trabajar fuera de horario?', 'Sí. Coordinamos visitas de noche, en fines de semana o en tus cambios de turno.'],
    ['¿Qué incluye el reporte?', 'Plano de estaciones, hallazgos, productos aplicados, acciones correctivas y tendencias. Todo queda en tu portal.'],
    ['¿Tienen seguro de responsabilidad civil?', 'Sí, por {seguroRcUF} UF. Te enviamos la póliza vigente junto con la propuesta.'],
    ['¿Atienden varias sucursales?', 'Sí. Un solo contrato, un solo portal y reportes separados por sede.'],
    ['¿Participan en licitaciones?', 'Sí. Adjunta las bases en el formulario y respondemos con propuesta técnica y económica.'],
    ['¿Emiten factura y trabajan con orden de compra?', 'Sí, ambas.']
  ],

  INDUSTRIES: [
    ['i-food', 'Restaurantes y cocinas', 'Llega a la fiscalización con tu carpeta sanitaria al día.', 'Food Safe'],
    ['i-building', 'Condominios y edificios', 'Calendario fijo, certificados y reportes para la administración y el comité.', 'Comunidades'],
    ['i-warehouse', 'Bodegas y centros de distribución', 'Control de roedores y aves que protege tu mercadería.', 'Industry'],
    ['i-wheat', 'Industria de alimentos', 'Programas alineados con HACCP, BPM y las auditorías de tus clientes.', 'Food Safe'],
    ['i-store', 'Oficinas y retail', 'Tratamientos fuera de horario, sin olor en tus espacios.', 'Business'],
    ['i-medical', 'Clínicas y centros médicos', 'Protocolos compatibles con áreas clínicas y de atención.', 'Business']
  ],

  PROGRAMS: [
    ['Food Safe', 'Restaurantes, cafeterías, dark kitchens y plantas de alimentos', 'Plano de estaciones, registro de hallazgos y carpeta lista para la SEREMI y tus auditorías.', 'Restaurante'],
    ['Comunidades', 'Condominios y edificios', 'Salas de basura, estacionamientos, bodegas y espacios comunes. Con informe para el comité.', 'Condominio'],
    ['Business', 'Oficinas, retail, clínicas y colegios', 'Visitas fuera de horario y certificado para tu prevencionista de riesgos.', 'Oficina o retail'],
    ['Industry', 'Bodegas, centros de distribución e industria', 'Monitoreo con estaciones QR, tendencias de actividad y SLA de emergencias.', 'Bodega']
  ],

  /* Carpeta de acreditaciones: [documento, sello, descripción] */
  FOLDER: [
    ['Resolución Sanitaria', 'SEREMI de Salud RM · DS 157', 'Nuestra autorización para operar, Res. N.º {resolucionSeremi}. Es lo primero que revisa el fiscalizador.'],
    ['Certificado de cada visita', 'Foliado y firmado', 'Fecha, área tratada, productos y firma del aplicador. Acredita que cumples el DS 594, art. 11: tu lugar de trabajo libre de roedores e insectos.'],
    ['Fichas técnicas y hojas de seguridad', 'ISP y SAG', 'De cada producto aplicado, registrado en el ISP para uso sanitario y en el SAG cuando corresponde.'],
    ['Credenciales de aplicadores', 'SEREMI · vigentes', 'Quien entra a tu instalación tiene la credencial SEREMI al día.'],
    ['Póliza de responsabilidad civil', '{seguroRcUF} UF', 'Vigente y verificable. Te la enviamos junto con la propuesta.'],
    ['Plano de estaciones', 'Con código QR', 'Ubicación de cada estación de control, con su historial de revisiones y hallazgos.']
  ]
};
