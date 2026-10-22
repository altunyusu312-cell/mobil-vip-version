export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  category: string;
  source: string;
  time: string;
  image: string;
  content: string;
  readTime: number;
  isFeatured?: boolean;
};

export const NEWS: NewsItem[] = [
  {
    id: '1',
    title: 'Küresel iklim zirvesinde tarihi anlaşma imzalandı',
    summary: 'Dünya liderleri, karbon emisyonlarını 2035 yılına kadar yüzde elli azaltmayı hedefleyen bağlayıcı bir anlaşmaya imza attı.',
    category: 'Gündem',
    source: 'Pulse Haber',
    time: '14 dk önce',
    image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
    content: 'Cenevre'de düzenlenen iklim zirvesinin son gününde, 140'tan fazla ülkenin temsilcisi küresel ısınmayı sınırlandırmaya yönelik kapsamlı bir anlaşma imzaladı.\n\nAnlaşma kapsamında gelişmiş ülkeler, yenilenebilir enerji altyapısı için gelişmekte olan ülkelere 500 milyar dolarlık fon aktarmayı taahhüt etti.\n\nUzmanlar, kararın bağlayıcı nitelik taşımasının önceki zirvelere kıyasla çok daha somut bir adım olduğunu vurguluyor. Anlaşmanın yürürlüğe girmesi için imzacı ülkelerin parlamentolarından onay alınması gerekiyor.',
    readTime: 4,
    isFeatured: true,
  },
  {
    id: '2',
    title: 'Yapay zeka destekli yeni nesil akıllı şehir altyapısı test ediliyor',
    summary: 'Birçok metropolde eş zamanlı başlatılan pilot proje, trafik ve enerji yönetimini kökten değiştirmeyi hedefliyor.',
    category: 'Teknoloji',
    source: 'Pulse Haber',
    time: '1 saat önce',
    image: 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=800&q=80',
    content: 'Beş farklı şehirde eş zamanlı başlatılan akıllı şehir pilotu, yapay zeka algoritmaları aracılığıyla trafik sinyalizasyonu, enerji dağıtımı ve atık yönetimini tek bir merkezi sistemle koordine ediyor.\n\nİlk verilere göre pilot bölgelerde trafik yoğunluğu yüzde otuz iki, enerji tüketimi ise yüzde on sekiz oranında azaldı.\n\nProjeyi yürüten konsorsiyumun teknik direktörü, sistemin önümüzdeki yıl içinde on beş şehre daha yaygınlaştırılmasını planladıklarını açıkladı.',
    readTime: 3,
    isFeatured: false,
  },
];

export const CATEGORIES = [
  'Tümü',
  'Gündem',
  'Son Dakika',
  'Ekonomi',
  'Teknoloji',
  'Spor',
  'Kültür',
  'Yaşam',
];
