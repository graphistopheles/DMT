/* Datos estructurados (schema.org, JSON-LD) para buscadores.
   Todo sale de los YAML: si cambias el teléfono, el horario o las comunas allí, esto se actualiza solo.
   Se validan en https://search.google.com/test/rich-results y https://validator.schema.org */
import { apps, negocio, sitio, D } from './content';

type Page = 'index' | 'hogar' | 'empresas' | 'privacidad';
const DIAS: Record<string, string> = { lun: 'Monday', mar: 'Tuesday', 'mié': 'Wednesday', mie: 'Wednesday', jue: 'Thursday', vie: 'Friday', 'sáb': 'Saturday', sab: 'Saturday', dom: 'Sunday' };
const ORDEN = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'];
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/* "lun a sáb, 8:00 a 20:00" → días y horas. Si el texto no se entiende, se omite el horario. */
function horario() {
  const m = norm(D.horario || '').match(/(lun|mar|mie|jue|vie|sab|dom)\w*\s*a\s*(lun|mar|mie|jue|vie|sab|dom)\w*.*?(\d{1,2}:\d{2})\s*a\s*(\d{1,2}:\d{2})/);
  if (!m) return undefined;
  const dias = ORDEN.slice(ORDEN.indexOf(m[1]), ORDEN.indexOf(m[2]) + 1).map((d) => DIAS[d]);
  const hh = (h: string) => h.padStart(5, '0');
  return [{ '@type': 'OpeningHoursSpecification', dayOfWeek: dias, opens: hh(m[3]), closes: hh(m[4]) }];
}

export function schemaGraph(o: { page: Page; site: string; url: string; title: string; description: string; image?: string }) {
  const base = o.site.replace(/\/$/, '');
  const id = (k: string) => `${base}/#${k}`;
  const comunas = [...apps.comunas.map((c: { nombre: string }) => c.nombre), ...apps.comunasResto] as string[];
  const area = [
    ...comunas.map((name) => ({ '@type': 'City', name })),
    { '@type': 'AdministrativeArea', name: 'Región Metropolitana de Santiago' }
  ];
  const sameAs = [negocio.enlaces.instagram, negocio.enlaces.google].filter((u: string) => /^https:\/\//.test(u));

  const business = {
    '@type': 'LocalBusiness',
    '@id': id('negocio'),
    name: sitio.marca,
    alternateName: sitio.marcaCorta,
    description: 'Control de plagas para hogares, empresas y comunidades en Santiago, con autorización sanitaria SEREMI de Salud RM.',
    slogan: sitio.lema,
    url: `${base}/`,
    logo: `${base}/icon-512.png`,
    image: `${base}/og/inicio.jpg`,
    telephone: D.telefono.replace(/\s+/g, ' '),
    email: D.correo,
    address: {
      '@type': 'PostalAddress',
      ...(D.direccion?.trim() ? { streetAddress: D.direccion } : {}),
      addressLocality: 'Santiago',
      addressRegion: 'Región Metropolitana',
      addressCountry: 'CL'
    },
    areaServed: area,
    openingHoursSpecification: horario(),
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      name: `Resolución Sanitaria N.º ${D.resolucionSeremi}`,
      credentialCategory: 'Autorización sanitaria',
      recognizedBy: { '@type': 'GovernmentOrganization', name: 'SEREMI de Salud Región Metropolitana' }
    },
    ...(sameAs.length ? { sameAs } : {})
  };

  const website = { '@type': 'WebSite', '@id': id('web'), url: `${base}/`, name: sitio.marca, inLanguage: sitio.idioma, publisher: { '@id': id('negocio') } };

  const webpage = {
    '@type': 'WebPage',
    '@id': `${o.url}#pagina`,
    url: o.url,
    name: o.title,
    description: o.description,
    inLanguage: sitio.idioma,
    isPartOf: { '@id': id('web') },
    about: { '@id': id('negocio') },
    ...(o.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: o.image } } : {})
  };

  const graph: Record<string, unknown>[] = [business, website, webpage];

  const servicio = {
    hogar: { name: 'Control de plagas para el hogar', audience: 'Familias y hogares' },
    empresas: { name: 'Control de plagas para empresas y comunidades', audience: 'Empresas, industrias y condominios' }
  } as const;
  if (o.page === 'hogar' || o.page === 'empresas') {
    graph.push({
      '@type': 'Service',
      '@id': `${o.url}#servicio`,
      name: servicio[o.page].name,
      serviceType: 'Control de plagas',
      description: o.description,
      provider: { '@id': id('negocio') },
      areaServed: area,
      audience: { '@type': 'Audience', audienceType: servicio[o.page].audience },
      url: o.url
    });
  }

  if (o.page !== 'index') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${base}/` },
        { '@type': 'ListItem', position: 2, name: o.title.split(' · ')[0], item: o.url }
      ]
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
