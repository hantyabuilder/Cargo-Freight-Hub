import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'en' | 'zh' | 'es' | 'de';

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['en']) => string;
}

export const languages = [
  { code: 'en' as const, label: 'English', flag: '🇺🇸' },
  { code: 'zh' as const, label: '简体中文', flag: '🇨🇳' },
  { code: 'es' as const, label: 'Español', flag: '🇪🇸' },
  { code: 'de' as const, label: 'Deutsch', flag: '🇩🇪' },
];

export const translations = {
  en: {
    // Navbar / Tabs
    overview: 'Overview',
    instantRates: 'Instant Rates & Book',
    ebookings: 'E-Bookings & AWB',
    schedules: 'Schedules',
    liveTracking: 'Live Tracking',
    rateManagement: 'Rate Management',
    aiAdvisor: 'AI Advisor',
    analytics: 'Analytics',
    docVault: 'Doc Vault',
    globalNetwork: 'Global Network',
    enterpriseForwarder: 'Enterprise Forwarder',
    
    // Common / Buttons
    search: 'Search',
    cancel: 'Cancel',
    upload: 'Upload',
    uploadDoc: 'Upload New Document',
    aiRouteAlt: 'AI Route Alternatives',
    closeInsights: 'Close Insights',
    download: 'Download',
    preview: 'Preview',
    delete: 'Delete',
    
    // Dashboard / Titles
    freightHub: 'Freight Forwarder Hub',
    dashboardTitle: 'Freight Forwarding Control Center',
    dashboardSub: 'Real-time global freight operations, digital booking, and automated cargo sentinel.',
    activeShipments: 'Active Shipments',
    avgTransit: 'Average Transit Time',
    carbonSavings: 'CO2 Savings',
    bookingsThisMonth: 'Bookings This Month',
    carrierDistribution: 'Carrier Distribution',
    recentBookings: 'Recent Bookings & Flight Status',
    interactiveCargoMap: 'Interactive Cargo Routing Map',
    
    // Dashboard Specific Additional Strings
    instantPlatform: 'Instant Air & Ocean E-Booking Platform',
    heroHeading: 'Connect Freight Forwarders with Global Carriers',
    heroSub: 'Search live rates across 350+ airlines and ocean carriers in seconds, secure instant e-bookings, and generate AWBs/BOLs with zero friction.',
    searchRatesBtn: 'Search Air & Ocean Rates',
    askAiAdvisorBtn: 'Ask AI Route Advisor',
    connectedCarriers: 'Connected Carriers',
    bookingSpeed: 'Booking Speed',
    allVerified: 'All documents verified',
    airlinesAndLines: '350+ Airlines & Lines',
    thisWeek: 'this week',
    instantGeneration: 'Instant e-AWB generation',
    recentBookingsHeading: 'Recent Bookings & Flight Status',
    interactiveCargoMapHeading: 'Interactive Cargo Routing Map',

    // Rate Search / Quotation
    origin: 'Origin Port / Airport',
    destination: 'Destination Port / Airport',
    cargoType: 'Cargo Type',
    weight: 'Weight (kg)',
    volume: 'Volume (CBM)',
    searchRates: 'Search Rates',
    ratesFound: 'Rates Found',
    actualWeight: 'Actual Weight',
    volumetricWeight: 'Est. Volumetric Weight',
    totalEstimatedWeight: 'Estimated Total Shipment Weight',
    bookNow: 'Book Now',
    carrier: 'Carrier',
    mode: 'Mode',
    transitTime: 'Transit Time',
    price: 'Price',
    Month: 'Month',
    'Air Freight Spend ($)': 'Air Freight Spend ($)',
    'Ocean Freight Spend ($)': 'Ocean Freight Spend ($)',
    'Total Monthly Spend ($)': 'Total Monthly Spend ($)',
  },
  zh: {
    // Navbar / Tabs
    overview: '控制面板',
    instantRates: '即时运费与订舱',
    ebookings: '电子订舱与 AWB',
    schedules: '班期计划',
    liveTracking: '实时跟踪',
    rateManagement: '运价管理',
    aiAdvisor: 'AI 智能顾问',
    analytics: '数据分析',
    docVault: '文档库',
    globalNetwork: '全球网络',
    enterpriseForwarder: '企业级货代',
    
    // Common / Buttons
    search: '搜索',
    cancel: '取消',
    upload: '上传',
    uploadDoc: '上传新文档',
    aiRouteAlt: 'AI 备选路线',
    closeInsights: '关闭分析',
    download: '下载',
    preview: '预览',
    delete: '删除',
    
    // Dashboard / Titles
    freightHub: '货运代理枢纽',
    dashboardTitle: '货运代理控制中心',
    dashboardSub: '实时全球货运操作、数字订舱和自动化货物哨兵系统。',
    activeShipments: '活动载运货件',
    avgTransit: '平均运输时间',
    carbonSavings: '二氧化碳减排量',
    bookingsThisMonth: '本月订舱数',
    carrierDistribution: '承运商分布',
    recentBookings: '最新订舱与航班状态',
    interactiveCargoMap: '互动货运路线地图',

    // Dashboard Specific Additional Strings
    instantPlatform: '即时空海运电子订舱平台',
    heroHeading: '连接货运代理与全球承运商',
    heroSub: '数秒内搜索350多家航空公司和海运承运商的实时运价，确保即时电子订舱，零摩擦生成 AWB/BOL。',
    searchRatesBtn: '搜索空海运价',
    askAiAdvisorBtn: '咨询 AI 智能路线顾问',
    connectedCarriers: '已连接承运商',
    bookingSpeed: '订舱速度',
    allVerified: '所有文档均已验证',
    airlinesAndLines: '350+ 航空与航运公司',
    thisWeek: '本周',
    instantGeneration: '即时生成电子 AWB/BOL',
    recentBookingsHeading: '最新订舱与航班状态',
    interactiveCargoMapHeading: '互动货运路线地图',
    
    // Rate Search / Quotation
    origin: '始发港 / 机场',
    destination: '目的港 / 机场',
    cargoType: '货物类型',
    weight: '重量 (公斤)',
    volume: '体积 (立方米)',
    searchRates: '搜索运价',
    ratesFound: '找到的运费报价',
    actualWeight: '实际重量',
    volumetricWeight: '预估体积重量',
    totalEstimatedWeight: '预估总货运重量',
    bookNow: '立即订舱',
    carrier: '承运商',
    mode: '运输方式',
    transitTime: '运输时效',
    price: '价格',
  },
  es: {
    // Navbar / Tabs
    overview: 'Resumen',
    instantRates: 'Tarifas Instantáneas y Reservar',
    ebookings: 'E-Bookings y AWB',
    schedules: 'Horarios',
    liveTracking: 'Seguimiento en Vivo',
    rateManagement: 'Gestión de Tarifas',
    aiAdvisor: 'Asesor de IA',
    analytics: 'Analítica',
    docVault: 'Bóveda de Docs',
    globalNetwork: 'Red Global',
    enterpriseForwarder: 'Transitarios de Empresa',
    
    // Common / Buttons
    search: 'Buscar',
    cancel: 'Cancelar',
    upload: 'Subir',
    uploadDoc: 'Subir Nuevo Documento',
    aiRouteAlt: 'Alternativas de Ruta de IA',
    closeInsights: 'Cerrar Información',
    download: 'Descargar',
    preview: 'Vista Previa',
    delete: 'Eliminar',
    
    // Dashboard / Titles
    freightHub: 'Centro de Transitarios',
    dashboardTitle: 'Centro de Control de Tránsito',
    dashboardSub: 'Operaciones de carga global en tiempo real, reserva digital y centinela de carga automatizado.',
    activeShipments: 'Envíos Activos',
    avgTransit: 'Tiempo de Tránsito Promedio',
    carbonSavings: 'Ahorro de CO2',
    bookingsThisMonth: 'Reservas de este Mes',
    carrierDistribution: 'Distribución de Transportistas',
    recentBookings: 'Reservas Recientes y Estado de Vuelo',
    interactiveCargoMap: 'Mapa Interactivo de Rutas',

    // Dashboard Specific Additional Strings
    instantPlatform: 'Plataforma de Reservas Electrónicas Instantáneas de Aire y Océano',
    heroHeading: 'Conecte Transitarios con Transportistas Globales',
    heroSub: 'Busque tarifas en vivo en más de 350 aerolíneas y transportistas marítimos en segundos, asegure reservas electrónicas instantáneas y genere AWB/BOL sin fricciones.',
    searchRatesBtn: 'Buscar Tarifas de Aire y Océano',
    askAiAdvisorBtn: 'Preguntar al Asesor de Ruta de IA',
    connectedCarriers: 'Transportistas Conectados',
    bookingSpeed: 'Velocidad de Reserva',
    allVerified: 'Todos los documentos verificados',
    airlinesAndLines: '350+ Aerolíneas y Líneas',
    thisWeek: 'esta semana',
    instantGeneration: 'Generación instantánea de e-AWB',
    recentBookingsHeading: 'Reservas Recientes y Estado de Vuelo',
    interactiveCargoMapHeading: 'Mapa Interactivo de Rutas',
    
    // Rate Search / Quotation
    origin: 'Puerto / Aeropuerto de Origen',
    destination: 'Puerto / Aeropuerto de Destino',
    cargoType: 'Tipo de Carga',
    weight: 'Peso (kg)',
    volume: 'Volumen (CBM)',
    searchRates: 'Buscar Tarifas',
    ratesFound: 'Tarifas Encontradas',
    actualWeight: 'Peso Real',
    volumetricWeight: 'Peso Volumétrico Est.',
    totalEstimatedWeight: 'Peso Total Estimado del Envío',
    bookNow: 'Reservar Ahora',
    carrier: 'Transportista',
    mode: 'Modo',
    transitTime: 'Tiempo de Tránsito',
    price: 'Precio',
  },
  de: {
    // Navbar / Tabs
    overview: 'Übersicht',
    instantRates: 'Soforttarife & Buchen',
    ebookings: 'E-Bookings & AWB',
    schedules: 'Fahrpläne',
    liveTracking: 'Live-Tracking',
    rateManagement: 'Tarifmanagement',
    aiAdvisor: 'KI-Berater',
    analytics: 'Analysen',
    docVault: 'Dokumenten-Tresor',
    globalNetwork: 'Globales Netzwerk',
    enterpriseForwarder: 'Unternehmensspedition',
    
    // Common / Buttons
    search: 'Suchen',
    cancel: 'Abbrechen',
    upload: 'Hochladen',
    uploadDoc: 'Neues Dokument hochladen',
    aiRouteAlt: 'KI-Routenalternativen',
    closeInsights: 'Einblicke schließen',
    download: 'Herunterladen',
    preview: 'Vorschau',
    delete: 'Löschen',
    
    // Dashboard / Titles
    freightHub: 'Speditions-Zentrum',
    dashboardTitle: 'Speditions-Kontrollzentrum',
    dashboardSub: 'Globale Frachtoperationen in Echtzeit, digitale Buchung und automatisierter Fracht-Wächter.',
    activeShipments: 'Aktive Sendungen',
    avgTransit: 'Mittlere Transitzeit',
    carbonSavings: 'CO2-Einsparung',
    bookingsThisMonth: 'Buchungen in diesem Monat',
    carrierDistribution: 'Verteilung der Transportunternehmen',
    recentBookings: 'Aktuelle Buchungen & Flugstatus',
    interactiveCargoMap: 'Interaktive Frachtroutenkarte',

    // Dashboard Specific Additional Strings
    instantPlatform: 'Sofortige Luft- und See-E-Booking-Plattform',
    heroHeading: 'Verbinden Sie Spediteure mit globalen Carriern',
    heroSub: 'Suchen Sie in Sekundenschnelle Live-Tarife bei über 350 Fluggesellschaften und Reedereien, sichern Sie sich sofortige E-Bookings und erstellen Sie AWBs/BOLs reibungslos.',
    searchRatesBtn: 'Luft- & Seetarife suchen',
    askAiAdvisorBtn: 'KI-Routenberater fragen',
    connectedCarriers: 'Verbundene Carrier',
    bookingSpeed: 'Buchungsgeschwindigkeit',
    allVerified: 'Alle Dokumente verifiziert',
    airlinesAndLines: '350+ Fluggesellschaften & Reedereien',
    thisWeek: 'diese Woche',
    instantGeneration: 'Sofortige e-AWB Erstellung',
    recentBookingsHeading: 'Aktuelle Buchungen & Flugstatus',
    interactiveCargoMapHeading: 'Interaktive Frachtroutenkarte',
    
    // Rate Search / Quotation
    origin: 'Herkunfts- Hafen / Flughafen',
    destination: 'Bestimmungs- Hafen / Flughafen',
    cargoType: 'Ladungstyp',
    weight: 'Gewicht (kg)',
    volume: 'Volumen (CBM)',
    searchRates: 'Tarife suchen',
    ratesFound: 'Tarife gefunden',
    actualWeight: 'Tatsächliches Gewicht',
    volumetricWeight: 'Geschätztes Volumengewicht',
    totalEstimatedWeight: 'Geschätztes Gesamtgewicht der Sendung',
    bookNow: 'Jetzt buchen',
    carrier: 'Transporteur',
    mode: 'Modus',
    transitTime: 'Transitzeit',
    price: 'Preis',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: keyof typeof translations['en']): string => {
    return translations[language][key] || translations['en'][key];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
