import { suiteModules } from '../data/asterisksuite';

export interface ArticleMetadata {
  title: string;
  description: string;
  pubDate: Date;
  imageUrl: string;
  author?: string;
  tags?: string[];
}

type Entity = Record<string, unknown>;

export function structuredData(canonical: string, title: string, article?: ArticleMetadata) {
  const origin = new URL(canonical).origin;
  const url = (path: string) => new URL(path, `${origin}/`).href;
  const organizationId = url('/#organization');
  const websiteId = url('/#website');
  const softwareId = url('/#asterisksuite');
  const partnerId = 'https://simplagestion.com.ar/#organization';
  const ref = (id: string) => ({ '@id': id });
  const pathname = new URL(canonical).pathname;

  const graph: Entity[] = [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: 'Asterisk Consultora',
      url: url('/'),
      logo: { '@type': 'ImageObject', '@id': url('/#logo'), url: url('/icon-512.png'), width: 512, height: 512 },
      description: 'Consultoría de procesos, implementación de sistemas de gestión empresarial, integraciones, automatización e inteligencia artificial.',
      disambiguatingDescription: 'Empresa de consultoría empresarial y desarrollo de AsteriskSuite, software de gestión empresarial.',
      sameAs: [
        'https://www.instagram.com/asterisk.consul/',
        'https://www.linkedin.com/in/asterisk-consultora-626240367/',
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'Consultas comerciales',
        telephone: '+5493534746217',
        url: 'https://wa.me/5493534746217',
      },
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: 'Asterisk Consultora',
      url: url('/'),
      publisher: ref(organizationId),
      inLanguage: 'es',
    },
  ];

  if (pathname === '/' || pathname === '/service/' || pathname === '/consultoria-de-procesos/' || pathname === '/asterisksuite/') {
    graph.push({
      '@type': 'Organization', '@id': partnerId,
      name: 'Simpla Gestión', url: 'https://simplagestion.com.ar/',
      description: 'Socio estratégico independiente de Asterisk Consultora en consultoría y gestión empresarial.',
    });
    const services = [
      ['procesos', 'Consultoría de procesos', 'Relevamiento y organización de procesos, gestión empresarial e indicadores junto a Simpla Gestión.'],
      ['erp', 'Implementación de sistemas de gestión empresarial (ERP)', 'Adopción e implementación de AsteriskSuite según las necesidades de la empresa.'],
      ['soporte', 'Capacitación y soporte', 'Capacitación funcional y soporte recurrente para la adopción de las soluciones.'],
      ['integraciones', 'Integraciones de sistemas', 'APIs e integraciones para conectar sistemas y compartir información.'],
      ['automatizacion', 'Automatización de procesos', 'Desarrollo de soluciones para automatizar tareas repetitivas e integrar procesos.'],
      ['ia', 'Inteligencia artificial aplicada a la gestión', 'Conexión de agentes de IA para consultar información y ejecutar tareas habilitadas.'],
    ];
    for (const [key, name, description] of services) {
      if (pathname === '/asterisksuite/') continue;
      if (pathname === '/consultoria-de-procesos/' && key !== 'procesos') continue;
      graph.push({
        '@type': 'Service', '@id': url(`/service/#${key}`),
        name, serviceType: name, description,
        url: url(key === 'procesos' ? '/consultoria-de-procesos/' : key === 'ia' ? '/' : '/service/'),
        ...(key === 'procesos' ? {
          areaServed: [{ '@type': 'Country', name: 'Argentina' }, { '@type': 'Place', name: 'Latinoamérica' }],
          audience: { '@type': 'BusinessAudience', audienceType: 'Pequeñas y medianas empresas' },
        } : {}),
        provider: key === 'procesos' ? [ref(organizationId), ref(partnerId)] : ref(organizationId),
      });
    }
    graph.push({
      '@type': 'SoftwareApplication', '@id': softwareId,
      name: 'AsteriskSuite', url: url('/asterisksuite/'),
      mainEntityOfPage: { '@type': 'WebPage', '@id': url('/asterisksuite/') },
      screenshot: url('/branding/asterisksuite-login.png'),
      featureList: suiteModules.map(module => module.name),
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description: 'Software ERP de gestión empresarial desarrollado por Asterisk para conectar procesos e información. Funcionalidades y módulos sujetos al plan, su madurez y el alcance de implementación.',
      creator: ref(organizationId), publisher: ref(organizationId),
      subjectOf: { '@type': 'WebPage', '@id': 'https://docs.asterisksuite.cloud/', url: 'https://docs.asterisksuite.cloud/', name: 'Documentación oficial de AsteriskSuite' },
    });
  }

  if (pathname !== '/') {
    const labels: Record<string, string> = { '/about/': 'Nosotros', '/service/': 'Servicios', '/blog/': 'Blog', '/consultoria-de-procesos/': 'Consultoría de procesos', '/asterisksuite/': 'AsteriskSuite' };
    const crumbs = [{ name: 'Inicio', item: url('/') }];
    if (pathname === '/consultoria-de-procesos/') crumbs.push({ name: 'Servicios', item: url('/service/') });
    if (article) crumbs.push({ name: 'Blog', item: url('/blog/') });
    crumbs.push({ name: article?.title.trim() || labels[pathname] || title, item: canonical });
    graph.push({
      '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`,
      itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, ...crumb })),
    });
  }

  if (article) {
    graph.push({
      '@type': 'BlogPosting', '@id': `${canonical}#article`,
      url: canonical, mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      headline: article.title.trim(), description: article.description,
      datePublished: article.pubDate.toISOString(),
      image: url(article.imageUrl),
      ...(article.author ? { author: { '@type': 'Person', name: article.author } } : {}),
      ...(article.tags?.length ? { keywords: article.tags } : {}),
      publisher: ref(organizationId), isPartOf: ref(websiteId), inLanguage: 'es',
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

// Evita que metadatos con etiquetas HTML cierren el script JSON-LD.
export const serializeStructuredData = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');
