import { useEffect } from 'react';
import { ROUTES, type RouteId } from './routes';

export interface SEOData {
  title: string;
  description: string;
  canonicalUrl?: string;
  alternateUrls?: {
    tr: string;
    en: string;
    default: string;
  };
  ogImage?: string;
  ogType?: string;
  ogLocale?: 'tr_TR' | 'en_US';
  keywords?: string[];
  noIndex?: boolean;
}

const BASE_URL = 'https://sedefada.com';

export function useSEO(data: SEOData) {
  useEffect(() => {
    // Set document title
    const originalTitle = document.title;
    document.title = data.title;

    // Update or create meta description
    updateMetaTag('name', 'description', data.description);

    // Update keywords if provided, otherwise remove stale keywords
    if (data.keywords && data.keywords.length > 0) {
      updateMetaTag('name', 'keywords', data.keywords.join(', '));
    } else {
      removeMetaTag('name', 'keywords');
    }

    // Set canonical URL (do not default to home page on noIndex/404 pages)
    if (data.noIndex && !data.canonicalUrl) {
      removeCanonicalLink();
      removeMetaTag('property', 'og:url');
    } else {
      const canonicalUrl = data.canonicalUrl || BASE_URL;
      updateCanonicalLink(canonicalUrl);
      updateMetaTag('property', 'og:url', canonicalUrl);
    }

    if (data.alternateUrls) {
      updateAlternateLink('tr', data.alternateUrls.tr);
      updateAlternateLink('en', data.alternateUrls.en);
      updateAlternateLink('x-default', data.alternateUrls.default);
    } else {
      removeAlternateLinks();
    }

    // Update Open Graph tags
    const ogLocale = data.ogLocale ?? (document.documentElement.lang === 'en' ? 'en_US' : 'tr_TR');
    updateMetaTag('property', 'og:title', data.title);
    updateMetaTag('property', 'og:description', data.description);
    updateMetaTag('property', 'og:locale', ogLocale);
    updateMetaTag('property', 'og:locale:alternate', ogLocale === 'en_US' ? 'tr_TR' : 'en_US');
    updateMetaTag('property', 'og:type', data.ogType || 'website');
    updateMetaTag('property', 'og:image', data.ogImage || `${BASE_URL}/sedef-adasi-all.jpg`);

    // Update Twitter Card tags
    updateMetaTag('name', 'twitter:title', data.title);
    updateMetaTag('name', 'twitter:description', data.description);

    // Set robots meta tag
    const robotsContent = data.noIndex ? 'noindex, nofollow' : 'index, follow';
    updateMetaTag('name', 'robots', robotsContent);

    // Cleanup function to restore original title
    return () => {
      document.title = originalTitle;
    };
  }, [data.title, data.description, data.canonicalUrl, data.alternateUrls, data.ogImage, data.ogType, data.ogLocale, data.keywords, data.noIndex]);
}

function removeMetaTag(attributeType: 'name' | 'property', attributeName: string) {
  document.querySelector(`meta[${attributeType}="${attributeName}"]`)?.remove();
}

function updateMetaTag(attributeType: 'name' | 'property', attributeName: string, content: string) {
  const selector = `meta[${attributeType}="${attributeName}"]`;
  let metaTag = document.querySelector(selector) as HTMLMetaElement;
  
  if (!metaTag) {
    metaTag = document.createElement('meta');
    metaTag.setAttribute(attributeType, attributeName);
    document.head.appendChild(metaTag);
  }
  
  metaTag.content = content;
}

function updateCanonicalLink(url: string) {
  let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    document.head.appendChild(canonicalLink);
  }
  
  canonicalLink.href = url;
}

function removeCanonicalLink() {
  document.querySelector('link[rel="canonical"]')?.remove();
}

function removeAlternateLinks() {
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
}

function updateAlternateLink(language: 'tr' | 'en' | 'x-default', url: string) {
  let alternateLink = document.querySelector(`link[rel="alternate"][hreflang="${language}"]`) as HTMLLinkElement;

  if (!alternateLink) {
    alternateLink = document.createElement('link');
    alternateLink.rel = 'alternate';
    alternateLink.hreflang = language;
    document.head.appendChild(alternateLink);
  }

  alternateLink.href = url;
}

// Helper function to generate page-specific SEO data with optimized titles and descriptions
export function getPageSEO(
  pageId: string, 
  lang: string = 'tr',
  customData?: Partial<SEOData>
): SEOData {
  const pages: Record<string, { title: string; description: string; keywords: string[] }> = {
    'meteorolojik_tahmin': {
      title: lang === 'tr'
        ? 'Meteorolojik Tahmin - Sedef Adası Hava Durumu | sedefada.com'
        : 'Weather Forecast - Sedef Island Weather | sedefada.com',
      description: lang === 'tr'
        ? 'Sedef Adası için güncel hava sıcaklığı, rüzgar, yağış ve hava durumu tahmini. Ada ziyareti ve açık hava planlarınız için meteorolojik verileri inceleyin.'
        : 'View current temperature, wind, precipitation and weather forecasts for Sedef Island. Check live meteorological data for island visits and outdoor plans.',
      keywords: lang === 'tr'
        ? ['Sedef Adası hava durumu', 'meteorolojik tahmin', 'Marmara hava durumu', 'Sedef Adası rüzgar']
        : ['Sedef Island weather', 'weather forecast', 'Marmara weather', 'Sedef Island wind']
    },
    'ulasim_deniz_mesafeleri': {
      title: lang === 'tr'
        ? 'Ulaşım ve Deniz Mesafeleri - Sedef Adası | sedefada.com'
        : 'Transportation and Sea Distances - Sedef Island | sedefada.com',
      description: lang === 'tr'
        ? 'Sedef Adası, Prens Adaları ve çevresindeki noktalar arasındaki deniz mesafelerini hesaplayın. Ada rotaları ve iskeleler için ulaşım mesafelerine bakın.'
        : 'Calculate sea distances between Sedef Island, the Princes Islands and nearby locations. Check transportation distances for island routes and piers.',
      keywords: lang === 'tr'
        ? ['Sedef Adası deniz mesafesi', 'Prens Adaları mesafe', 'Ada ulaşımı', 'deniz rotası']
        : ['Sedef Island sea distance', 'Princes Islands distance', 'island transportation', 'sea route']
    },
    'ay_dongusu_tarim': {
      title: lang === 'tr'
        ? 'Ay Döngüsü & Tarım Rehberi - Sedef Adası | sedefada.com'
        : 'Moon Cycle & Farming Guide - Sedef Island | sedefada.com',
      description: lang === 'tr'
        ? 'Ayın evrelerine göre Sedef Adası bahçe ve tarım çalışmalarını planlayın. Ekimin, dikimin ve bakımın uygun dönemlerini ay döngüsüne göre inceleyin.'
        : 'Plan gardening and farming activities around Sedef Island according to the moon phases. Explore suitable planting, sowing and maintenance periods.',
      keywords: lang === 'tr'
        ? ['ay döngüsü tarım', 'Ay takvimi', 'bahçe çalışmaları', 'dikim takvimi']
        : ['moon cycle farming', 'lunar calendar', 'gardening calendar', 'planting calendar']
    },
    'sedefada_tarihi': {
      title: lang === 'tr' 
        ? 'Sedef Adası Tarihi - İstanbul\'un Gizli Cenneti | sedefada.com' 
        : 'Sedef Island History - Istanbul\'s Hidden Paradise | sedefada.com',
      description: lang === 'tr'
        ? 'Sedef Adası, İstanbul Prens Adaları\'nın en küçük ve en doğusundaki ada. Bizans döneminden günümüze tarihçesi, Terebinthos, manastır kalıntıları ve doğal güzellikleri keşfedin.'
        : 'Discover Sedef Island, the smallest of Istanbul\'s Princes\' Islands. Explore its history from Byzantine times, Terebinthos, monastery ruins, and natural beauties.',
      keywords: lang === 'tr'
        ? ['Sedef Adası', 'Prens Adaları', 'İstanbul adaları', 'Terebinthos', 'Bizans manastırı', 'ada tarihi', 'Sedef Adası gezisi']
        : ['Sedef Island', 'Princes Islands', 'Istanbul islands', 'Terebinthos', 'Byzantine monastery', 'island history', 'Sedef Island tour']
    },
    'guncel_gelismeler': {
      title: lang === 'tr'
        ? 'Güncel Gelişmeler - Sedef Adası Haberleri ve İmar Planları | sedefada.com'
        : 'Current Developments - Sedef Island News and Planning | sedefada.com',
      description: lang === 'tr'
        ? 'Sedef Adası ile ilgili güncel haberler, imar planı çalışmaları ve kamu kurumlarının önemli açıklamaları.'
        : 'Current news about Sedef Island, zoning plan studies, and important announcements from public institutions.',
      keywords: lang === 'tr'
        ? ['Sedef Adası güncel gelişmeler', 'Sedef Adası imar planı', 'Adalar koruma planı']
        : ['Sedef Island current developments', 'Sedef Island zoning plan', 'Princes Islands conservation plan']
    },
    'anilar': {
      title: lang === 'tr'
        ? 'Sedef Adası Anıları - Ada Hayatı ve Hatıralar | sedefada.com'
        : 'Sedef Island Memories - Island Life & Stories | sedefada.com',
      description: lang === 'tr'
        ? 'Sedef Adası sakinlerinin anıları, Mahama lokantası, Suna Giritli\'nin Kafkas pilavı partileri ve ada yaşamının unutulmaz hikayeleri. Duygusal bir ada yolculuğu.'
        : 'Memories of Sedef Island residents, Mahama restaurant, Suna Giritli\'s Caucasian pilaf parties, and unforgettable island life stories. An emotional island journey.',
      keywords: lang === 'tr'
        ? ['Sedef Adası anıları', 'ada hayatı', 'Mahama', 'Suna Giritli', 'ada sakinleri', 'Sedef Adası hikayeleri']
        : ['Sedef Island memories', 'island life', 'Mahama', 'Suna Giritli', 'islanders', 'Sedef Island stories']
    },
    'ekoloji': {
      title: lang === 'tr'
        ? 'Sedef Adası Ekolojisi - Flora, Fauna ve Doğal Yaşam | sedefada.com'
        : 'Sedef Island Ecology - Flora, Fauna & Wildlife | sedefada.com',
      description: lang === 'tr'
        ? 'Sedef Adası\'nın doğal yapısı, florası, faunası, göçmen kuşları, deniz ekosistemi, koruma statüleri ve ekolojik geleceği hakkında kapsamlı bilgi.'
        : 'Explore the natural structure, flora, fauna, migratory birds, marine ecosystem, conservation status and ecological future of Sedef Island.',
      keywords: lang === 'tr'
        ? ['Sedef Adası ekolojisi', 'Sedef Adası flora', 'Sedef Adası fauna', 'göçmen kuşlar', 'Marmara Denizi ekosistemi']
        : ['Sedef Island ecology', 'Sedef Island flora', 'Sedef Island fauna', 'migratory birds', 'Marmara Sea ecosystem']
    },
    'videolar': {
      title: lang === 'tr'
        ? 'Sedef Adası Videoları - Belgesel ve Tarihi Görüntüler | sedefada.com'
        : 'Sedef Island Videos - Documentary & Historical Footage | sedefada.com',
      description: lang === 'tr'
        ? 'Sedef Adası belgeseli, tarihi videolar ve ada yaşamından görüntüler. Adamızın geçmişine, doğal güzelliklerine ve kültürüne video yolculuğu yapın.'
        : 'Sedef Island documentary, historical videos and footage from island life. Take a video journey through our island\'s past, natural beauties and culture.',
      keywords: lang === 'tr'
        ? ['Sedef Adası belgesel', 'ada videoları', 'Sedef Adası tarihi video', 'Sedef Adası film']
        : ['Sedef Island documentary', 'island videos', 'Sedef Island historical video', 'Sedef Island film']
    },
    'ulasim_tarife': {
      title: lang === 'tr'
        ? 'Sedef Adası Ulaşım Rehberi 2026 - Nasıl Gidilir? | sedefada.com'
        : 'How to Get to Sedef Island 2026 - Transportation Guide | sedefada.com',
      description: lang === 'tr'
        ? 'Sedef Adası\'na Kartal\'dan metro ile ulaşım, güncel tekne ve vapur tarifeleri, İBB Deniz Taksi bilgileri. İstanbul\'un her yerinden Kartal\'a metro rota rehberi.'
        : 'Getting to Sedef Island by metro from Kartal, current boat and ferry schedules, İBB Sea Taxi info. Metro route guide to Kartal from anywhere in Istanbul.',
      keywords: lang === 'tr'
        ? ['Sedef Adası ulaşım', 'Kartal Sedef motor', 'İBB Deniz Taksi', 'metro ile Sedef Adası', 'Sedef Adası vapur']
        : ['Sedef Island transportation', 'Kartal Sedef boat', 'İBB Sea Taxi', 'Sedef Island by metro', 'Sedef Island ferry']
    },
    'kis_baskadir': {
      title: lang === 'tr'
        ? 'Sedef Adası\'nda Kış - Lodos, Kar ve Sessizlik | sedefada.com'
        : 'Winter on Sedef Island - Lodos, Snow & Silence | sedefada.com',
      description: lang === 'tr'
        ? 'Sedef Adası\'nda kış mevsimi, lodos fırtınaları, kar manzaraları ve kışın adada kalmanın eşsiz deneyimi. Yaz kalabalıklarından uzak, sessiz ve huzurlu ada yaşamı.'
        : 'Winter on Sedef Island, lodos storms, snow landscapes and the unique experience of staying on the island in winter. Peaceful island life away from summer crowds.',
      keywords: lang === 'tr'
        ? ['Sedef Adası kış', 'lodos', 'ada kış manzarası', 'kışın Sedef Adası', 'Sedef Adası kar']
        : ['Sedef Island winter', 'lodos', 'island winter landscape', 'Sedef Island in winter', 'Sedef Island snow']
    },
    'web': {
      title: lang === 'tr'
        ? 'Sedef Adası Canlı Kamera - Marmara Deniz Manzarası | sedefada.com'
        : 'Sedef Island Live Camera - Marmara Sea View | sedefada.com',
      description: lang === 'tr'
        ? 'Dragos\'tan Sedef Adası canlı kamera görüntüleri. Kartal-Sedef Adası rotasındaki deniz ve hava koşullarını gerçek zamanlı izleyin. Marmara Denizi ve Prens Adaları manzarası.'
        : 'Live camera views of Sedef Island from Dragos. Watch real-time sea and weather conditions on the Kartal-Sedef Island route. Marmara Sea and Princes\' Islands panorama.',
      keywords: lang === 'tr'
        ? ['Sedef Adası canlı kamera', 'Dragos kamera', 'Marmara canlı görüntü', 'Sedef Adası webcam']
        : ['Sedef Island live camera', 'Dragos camera', 'Marmara live view', 'Sedef Island webcam']
    },
    'iletisim_bilgileri': {
      title: lang === 'tr'
        ? 'Faydalı Telefonlar - Sedef Adası Acil ve Önemli Numaralar | sedefada.com'
        : 'Useful Phone Numbers - Sedef Island Emergency & Important Contacts | sedefada.com',
      description: lang === 'tr'
        ? 'Sedef Adası ve çevresi için acil durum numaraları, sağlık, ulaşım, alışveriş ve kamu hizmetleri iletişim bilgileri. 112 acil, İSKİ, polis, itfaiye, hastane, belediye ve diğer önemli telefonlar.'
        : 'Emergency numbers, health, transportation, shopping and public service contacts for Sedef Island and surroundings. 112 emergency, ISKI, police, fire department, hospital, municipality and other important phone numbers.',
      keywords: lang === 'tr'
        ? ['Sedef Adası iletişim', 'acil numaralar', 'İSKİ Adalar', 'Büyükada polis', 'Adalar belediye', 'Sedef Adası telefon', 'acil durum', 'sağlık hizmetleri']
        : ['Sedef Island contact', 'emergency numbers', 'ISKI Adalar', 'Buyukada police', 'Adalar municipality', 'Sedef Island phone', 'emergency', 'health services']
    }
  };

  const page = pages[pageId];
  
  if (!page) {
    // Default SEO data for home page or unknown pages - optimized
    return {
      title: lang === 'tr' 
        ? 'Sedef Adası | Tarihi, Doğası, Ulaşım ve Ada Yaşamı' 
        : 'Sedef Island | History, Nature, Transport and Island Life',
      description: lang === 'tr'
        ? 'Sedef Adası\'nın tarihi, doğal yaşamı, ulaşımı, mimarisi, anıları, eski fotoğrafları, haritaları ve güncel ada yaşamı hakkında kapsamlı bilgi ve arşiv.'
        : 'A comprehensive guide and archive about Sedef Island, including its history, nature, transport, architecture, memories, historic photographs, maps and island life.',
      canonicalUrl: lang === 'tr' ? `${BASE_URL}/` : `${BASE_URL}/en/`,
      alternateUrls: {
        tr: `${BASE_URL}/`,
        en: `${BASE_URL}/en/`,
        default: `${BASE_URL}/`,
      },
      keywords: lang === 'tr'
        ? ['sedef adası', 'prens adaları', 'istanbul adaları', 'marmara denizi', 'Sedef Adası gezisi', 'İstanbul\'un adaları']
        : ['sedef island', 'princes islands', 'istanbul islands', 'sea of marmara', 'Sedef Island tour', 'Istanbul islands'],
      ogLocale: lang === 'en' ? 'en_US' : 'tr_TR',
      ...customData
    };
  }

  // URL mapping for canonical URLs
  const route = ROUTES[pageId as RouteId];
  if (!route) throw new Error(`Missing SEO route for ${pageId}`);
  const turkishUrl = `${BASE_URL}${route.tr}`;
  const englishUrl = `${BASE_URL}${route.en}`;

  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    ogLocale: lang === 'en' ? 'en_US' : 'tr_TR',
    canonicalUrl: lang === 'tr' ? turkishUrl : englishUrl,
    alternateUrls: {
      tr: turkishUrl,
      en: englishUrl,
      default: turkishUrl,
    },
    ...customData
  };
}
