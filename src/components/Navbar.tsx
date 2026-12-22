import React, { useState, useRef, useEffect } from 'react';
import { Plane, Ship, Search, BookOpen, Calendar, FileSpreadsheet, Bot, BarChart3, Bell, Globe, FolderOpen, FileText, ChevronRight, Briefcase, QrCode, Sliders } from 'lucide-react';
import { useLanguage, languages, Language } from '../lib/LanguageContext';
import { EBooking, ShippingDocument } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  bookingCount: number;
  unreadNotificationCount: number;
  onOpenNotificationCenter: () => void;
  onOpenQRScanner: () => void;
  bookings: EBooking[];
  documents: ShippingDocument[];
  onSelectShipment: (awb: string) => void;
  onSelectDocument: (docId: string) => void;
  onSelectCarrier: (carrier: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  bookingCount,
  unreadNotificationCount,
  onOpenNotificationCenter,
  onOpenQRScanner,
  bookings,
  documents,
  onSelectShipment,
  onSelectDocument,
  onSelectCarrier
}) => {
  const { language, setLanguage, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        setIsFocused(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Search filter implementation
  const q = searchQuery.toLowerCase().trim();

  // 1. Match shipments
  const matchingShipments = q
    ? bookings.filter(b => 
        b.awbOrBolNumber.toLowerCase().includes(q) ||
        b.bookingRef.toLowerCase().includes(q) ||
        b.carrierName.toLowerCase().includes(q) ||
        b.origin.toLowerCase().includes(q) ||
        b.destination.toLowerCase().includes(q) ||
        b.flightOrVessel.toLowerCase().includes(q) ||
        b.shipperName.toLowerCase().includes(q) ||
        b.consigneeName.toLowerCase().includes(q)
      ).slice(0, 4)
    : [];

  // 2. Match compliance documents
  const matchingDocuments = q
    ? documents.filter(d => 
        d.name.toLowerCase().includes(q) ||
        d.documentType.toLowerCase().includes(q) ||
        d.awbOrBolNumber.toLowerCase().includes(q) ||
        (d.notes && d.notes.toLowerCase().includes(q))
      ).slice(0, 4)
    : [];

  // 3. Match carrier names (unique carriers list)
  const carrierPool = Array.from(new Set([
    ...bookings.map(b => b.carrierName),
    'Emirates SkyCargo',
    'Maersk Line',
    'Lufthansa Cargo',
    'Qatar Cargo',
    'CMA CGM',
    'Hapag-Lloyd',
    'MSC (Mediterranean Shipping Co.)'
  ]));
  const matchingCarriers = q
    ? carrierPool.filter(c => 
        c.toLowerCase().includes(q)
      ).slice(0, 3)
    : [];

  const hasResults = matchingShipments.length > 0 || matchingDocuments.length > 0 || matchingCarriers.length > 0;

  return (
    <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3 cursor-pointer select-none" onClick={() => setActiveTab('dashboard')}>
            <div className="bg-gradient-to-tr from-cyan-500 to-blue-600 p-2 rounded-xl flex items-center justify-center shadow-lg">
              <Plane className="w-6 h-6 text-white transform -rotate-45" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-xl tracking-tight">WebCargo</span>
                <span className="text-xs bg-cyan-500 text-slate-950 font-extrabold px-1.5 py-0.5 rounded">PRO</span>
              </div>
              <p className="text-[10px] text-slate-400 tracking-wider uppercase">{t('freightHub')}</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'dashboard' ? 'bg-slate-800 text-cyan-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>{t('overview')}</span>
            </button>

            <button
              onClick={() => setActiveTab('search')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'search' ? 'bg-slate-800 text-cyan-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>{t('instantRates')}</span>
            </button>

            <button
              onClick={() => setActiveTab('bookings')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 relative ${
                activeTab === 'bookings' ? 'bg-slate-800 text-cyan-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>{t('ebookings')}</span>
              {bookingCount > 0 && (
                <span className="bg-cyan-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1 shrink-0">
                  {bookingCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('tracking')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'tracking' ? 'bg-slate-800 text-cyan-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>{t('liveTracking')}</span>
            </button>

            <button
              onClick={() => setActiveTab('documents')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'documents' ? 'bg-slate-800 text-cyan-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              <span>{t('docVault')}</span>
            </button>

            <button
              onClick={() => setActiveTab('ratesheets')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'ratesheets' ? 'bg-slate-800 text-cyan-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{t('rateManagement')}</span>
            </button>

            <button
              onClick={() => setActiveTab('ai-advisor')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'ai-advisor' ? 'bg-slate-800 text-cyan-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>{t('aiAdvisor')}</span>
            </button>

            <button
              onClick={() => setActiveTab('onboarding')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'onboarding' ? 'bg-slate-800 text-cyan-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Onboarding</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'settings' ? 'bg-slate-800 text-cyan-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </nav>

          {/* Right Header Icons */}
          <div className="flex items-center space-x-4">
            {/* Global Search Bar (Algolia Style) */}
            <div ref={searchRef} className="relative hidden lg:block z-50">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search shipments, docs, carriers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  className="bg-slate-850/90 border border-slate-750 text-xs text-white placeholder-slate-400 rounded-xl pl-9 pr-8 py-2 w-48 focus:w-72 focus:border-cyan-500 focus:bg-slate-800 focus:outline-none transition-all duration-300 shadow-inner"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white font-bold text-sm cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Search Dropdown Result Card */}
              {isFocused && searchQuery.trim() && (
                <div className="absolute right-0 mt-2 w-96 bg-slate-900 border border-slate-800 backdrop-blur-md rounded-2xl shadow-2xl p-4 text-slate-200 animate-in fade-in slide-in-from-top-2 duration-150 max-h-[450px] overflow-y-auto">
                  <div className="space-y-4">
                    {/* Active Shipments Section */}
                    {matchingShipments.length > 0 && (
                      <div>
                        <div className="text-[10px] font-black tracking-widest text-cyan-400 uppercase pb-1.5 border-b border-slate-800 mb-2 flex items-center justify-between">
                          <span>Active Shipments</span>
                          <span className="bg-cyan-950/80 text-cyan-400 px-1.5 py-0.5 rounded text-[9px] border border-cyan-800/30 font-bold">
                            {matchingShipments.length} found
                          </span>
                        </div>
                        <div className="space-y-1">
                          {matchingShipments.map((bk) => (
                            <div
                              key={bk.id}
                              onClick={() => {
                                onSelectShipment(bk.awbOrBolNumber);
                                setIsFocused(false);
                                setSearchQuery('');
                              }}
                              className="group flex items-center justify-between p-2 rounded-xl hover:bg-slate-800/70 transition-all cursor-pointer border border-transparent hover:border-slate-800"
                            >
                              <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="p-1.5 rounded-lg bg-slate-800 text-slate-300 group-hover:text-cyan-400 group-hover:bg-slate-950 transition-colors shrink-0">
                                  {bk.mode === 'air' ? <Plane className="w-3.5 h-3.5" /> : <Ship className="w-3.5 h-3.5" />}
                                </div>
                                <div className="text-left min-w-0">
                                  <div className="text-xs font-bold text-slate-100 font-mono truncate">{bk.awbOrBolNumber}</div>
                                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                    <span className="font-semibold text-slate-300 truncate max-w-[80px] inline-block">{bk.carrierName}</span>
                                    <span>•</span>
                                    <span>{bk.origin} → {bk.destination}</span>
                                  </div>
                                </div>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-500 opacity-0 group-hover:opacity-100 group-hover:text-cyan-400 transition-all transform translate-x-1 group-hover:translate-x-0" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Compliance Documents Section */}
                    {matchingDocuments.length > 0 && (
                      <div>
                        <div className="text-[10px] font-black tracking-widest text-emerald-400 uppercase pb-1.5 border-b border-slate-800 mb-2 flex items-center justify-between">
                          <span>Compliance Vault</span>
                          <span className="bg-emerald-950/80 text-emerald-400 px-1.5 py-0.5 rounded text-[9px] border border-emerald-800/30 font-bold">
                            {matchingDocuments.length} found
                          </span>
                        </div>
                        <div className="space-y-1">
                          {matchingDocuments.map((doc) => (
                            <div
                              key={doc.id}
                              onClick={() => {
                                onSelectDocument(doc.id);
                                setIsFocused(false);
                                setSearchQuery('');
                              }}
                              className="group flex items-center justify-between p-2 rounded-xl hover:bg-slate-800/70 transition-all cursor-pointer border border-transparent hover:border-slate-800"
                            >
                              <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="p-1.5 rounded-lg bg-slate-800 text-slate-300 group-hover:text-emerald-400 group-hover:bg-slate-950 transition-colors shrink-0">
                                  <FileText className="w-3.5 h-3.5" />
                                </div>
                                <div className="text-left min-w-0 font-sans">
                                  <div className="text-xs font-bold text-slate-100 truncate max-w-[200px]">{doc.name}</div>
                                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                    <span className="text-slate-300 font-semibold">{doc.documentType}</span>
                                    <span>•</span>
                                    <span className="font-mono">{doc.awbOrBolNumber}</span>
                                  </div>
                                </div>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-500 opacity-0 group-hover:opacity-100 group-hover:text-emerald-400 transition-all transform translate-x-1 group-hover:translate-x-0" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Carrier Section */}
                    {matchingCarriers.length > 0 && (
                      <div>
                        <div className="text-[10px] font-black tracking-widest text-indigo-400 uppercase pb-1.5 border-b border-slate-800 mb-2 flex items-center justify-between">
                          <span>Partner Carriers</span>
                          <span className="bg-indigo-950/80 text-indigo-400 px-1.5 py-0.5 rounded text-[9px] border border-indigo-800/30 font-bold">
                            {matchingCarriers.length} found
                          </span>
                        </div>
                        <div className="space-y-1">
                          {matchingCarriers.map((carrier) => (
                            <div
                              key={carrier}
                              onClick={() => {
                                onSelectCarrier(carrier);
                                setIsFocused(false);
                                setSearchQuery('');
                              }}
                              className="group flex items-center justify-between p-2 rounded-xl hover:bg-slate-800/70 transition-all cursor-pointer border border-transparent hover:border-slate-800"
                            >
                              <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="p-1.5 rounded-lg bg-slate-800 text-slate-300 group-hover:text-indigo-400 group-hover:bg-slate-950 transition-colors shrink-0">
                                  <Globe className="w-3.5 h-3.5" />
                                </div>
                                <div className="text-left min-w-0">
                                  <div className="text-xs font-bold text-slate-100 truncate">{carrier}</div>
                                  <div className="text-[10px] text-slate-400">Filter active cargo capacity and bookings</div>
                                </div>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-500 opacity-0 group-hover:opacity-100 group-hover:text-indigo-400 transition-all transform translate-x-1 group-hover:translate-x-0" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!hasResults && (
                      <div className="py-6 text-center text-slate-500">
                        <Search className="w-8 h-8 mx-auto mb-2 text-slate-700" />
                        <div className="text-xs font-bold text-slate-400">No matching cargo records</div>
                        <div className="text-[10px] text-slate-500 mt-1 max-w-[240px] mx-auto leading-relaxed">
                          Try searching for alternate shipment references, document titles, or carrier desks.
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Language Selector */}
            <div className="flex items-center space-x-2 text-xs bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700 hover:border-cyan-500 transition-colors">
              <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer font-bold select-none pr-1"
                aria-label="Language Selector"
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code} className="bg-slate-900 text-white font-sans text-xs">
                    {l.flag} {l.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={onOpenQRScanner}
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
              title="Scan QR Label"
            >
              <QrCode className="w-5 h-5" />
            </button>
            <button
              onClick={onOpenNotificationCenter}
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-full relative cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-cyan-500 text-slate-950 text-[10px] font-extrabold rounded-full flex items-center justify-center shadow">
                  {unreadNotificationCount}
                </span>
              )}
            </button>
            <div className="flex items-center space-x-2 border-l border-slate-700 pl-4">
              <div className="w-8 h-8 rounded-full bg-cyan-600 flex items-center justify-center font-bold text-sm text-white">
                AF
              </div>
              <div className="hidden xl:block text-left">
                <p className="text-xs font-semibold text-white">Apex Freight Forwarding</p>
                <p className="text-[10px] text-cyan-400">{t('enterpriseForwarder')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
