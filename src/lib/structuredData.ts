export type StructuredLang = 'tr' | 'en';

export const HOME_DESCRIPTIONS: Record<StructuredLang, string> = {
  tr: 'Sedef Adası\'nın tarihi, doğal yaşamı, ulaşımı, mimarisi, anıları, eski fotoğrafları, haritaları ve güncel ada yaşamı hakkında kapsamlı bilgi ve arşiv.',
  en: 'A comprehensive guide and archive about Sedef Island, including its history, nature, transport, architecture, memories, historic photographs, maps and island life.',
};

export const ORGANIZATION_ID = 'https://sedefada.com/#organization';
export const WEBSITE_ID = 'https://sedefada.com/#website';

export function generateHomeStructuredData(lang: StructuredLang) {
  const homeUrl = lang === 'tr' ? 'https://sedefada.com/' : 'https://sedefada.com/en/';
  const organizationId = ORGANIZATION_ID;
  const websiteId = WEBSITE_ID;
  const webpageId = `${homeUrl}#webpage`;
  const inLanguage = lang === 'tr' ? 'tr-TR' : 'en-US';

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': websiteId,
      name: 'Sedef Adası',
      alternateName: 'sedefada.com',
      url: 'https://sedefada.com/',
      publisher: { '@id': organizationId },
      inLanguage,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': webpageId,
      name: lang === 'tr' ? 'Sedef Adası' : 'Sedef Island',
      url: homeUrl,
      description: HOME_DESCRIPTIONS[lang],
      isPartOf: { '@id': websiteId },
      about: { '@id': organizationId },
      inLanguage,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': organizationId,
      name: 'Sedef Adası',
      alternateName: 'sedefada.com',
      url: 'https://sedefada.com/',
      logo: {
        '@type': 'ImageObject',
        url: 'https://sedefada.com/sedef-adasi-all.jpg',
      },
    },
  ];
}

export function generateToolStructuredData(
  routeId: 'meteorolojik_tahmin' | 'ulasim_deniz_mesafeleri' | 'ay_dongusu_tarim',
  lang: StructuredLang,
) {
  const paths = {
    meteorolojik_tahmin: { tr: '/meteorolojik-tahmin/', en: '/en/weather-forecast/' },
    ulasim_deniz_mesafeleri: { tr: '/ulasim-deniz-mesafeleri/', en: '/en/sea-distances/' },
    ay_dongusu_tarim: { tr: '/ay-dongusu-tarim-rehberi/', en: '/en/moon-cycle-farming-guide/' },
  };
  const names = {
    meteorolojik_tahmin: { tr: 'Meteorolojik Tahmin', en: 'Weather Forecast' },
    ulasim_deniz_mesafeleri: { tr: 'Ulaşım ve Deniz Mesafeleri', en: 'Transportation and Sea Distances' },
    ay_dongusu_tarim: { tr: 'Ay Döngüsü & Tarım Rehberi', en: 'Moon Cycle & Farming Guide' },
  };
  const descriptions = {
    meteorolojik_tahmin: {
      tr: 'Sedef Adası için güncel hava sıcaklığı, rüzgar, yağış ve hava durumu tahmini.',
      en: 'Current temperature, wind, precipitation and weather forecast for Sedef Island.',
    },
    ulasim_deniz_mesafeleri: {
      tr: 'Sedef Adası, Prens Adaları ve çevresindeki noktalar arasındaki deniz mesafelerini hesaplama aracıdır.',
      en: 'A tool for calculating sea distances between Sedef Island, the Princes Islands and nearby locations.',
    },
    ay_dongusu_tarim: {
      tr: 'Ayın evrelerine göre bahçe ve tarım çalışmalarını planlama aracıdır.',
      en: 'A tool for planning gardening and farming activities according to the moon phases.',
    },
  };
  const url = `https://sedefada.com${paths[routeId][lang]}`;
  return [{
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${url}#application`,
    name: names[routeId][lang],
    description: descriptions[routeId][lang],
    url,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    inLanguage: lang === 'tr' ? 'tr-TR' : 'en-US',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' },
  }];
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/&/g, '\\u0026')
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
