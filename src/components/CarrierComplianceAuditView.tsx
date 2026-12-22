import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Activity, 
  FileText, 
  Upload, 
  Search, 
  Filter, 
  Calendar, 
  DollarSign, 
  Globe2, 
  Clock, 
  ArrowRight, 
  RefreshCw, 
  FileCheck, 
  AlertCircle, 
  HelpCircle, 
  Lock, 
  CheckSquare, 
  X,
  FileClock,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { EBooking, ShippingDocument } from '../types';

interface CarrierCompliance {
  id: string;
  carrierName: string;
  carrierCode: string;
  mode: 'air' | 'ocean';
  insuranceStatus: 'Compliant' | 'Expiring Soon' | 'Expired' | 'Under Review';
  insuranceProvider: string;
  policyNumber: string;
  coverageLimit: number; // in USD
  insuranceExpiry: string; // YYYY-MM-DD
  fmcOrIataFiling: 'Compliant' | 'Suspended' | 'Expired' | 'Not Required' | 'Under Review';
  licenseNumber: string;
  lastAuditDate: string;
  isCtpatCertified: boolean;
  riskLevel: 'Low' | 'Medium' | 'High';
}

interface CarrierComplianceAuditViewProps {
  bookings: EBooking[];
  documents: ShippingDocument[];
  setDocuments?: React.Dispatch<React.SetStateAction<ShippingDocument[]>>;
}

export const CarrierComplianceAuditView: React.FC<CarrierComplianceAuditViewProps> = ({
  bookings,
  documents,
  setDocuments
}) => {
  // Initial seed data for carrier compliance certificates and regulatory filings
  const [carrierCompliances, setCarrierCompliances] = useState<CarrierCompliance[]>([
    {
      id: 'cc-1',
      carrierName: 'Emirates SkyCargo',
      carrierCode: 'EK',
      mode: 'air',
      insuranceStatus: 'Compliant',
      insuranceProvider: 'Lloyds of London',
      policyNumber: 'COI-EK-9028A',
      coverageLimit: 150000000,
      insuranceExpiry: '2026-12-31',
      fmcOrIataFiling: 'Compliant',
      licenseNumber: 'IATA-07192837',
      lastAuditDate: '2026-03-15',
      isCtpatCertified: true,
      riskLevel: 'Low'
    },
    {
      id: 'cc-2',
      carrierName: 'Lufthansa Cargo',
      carrierCode: 'LH',
      mode: 'air',
      insuranceStatus: 'Compliant',
      insuranceProvider: 'Allianz Global Corporate',
      policyNumber: 'COI-LH-8821B',
      coverageLimit: 120000000,
      insuranceExpiry: '2026-11-15',
      fmcOrIataFiling: 'Compliant',
      licenseNumber: 'IATA-08229481',
      lastAuditDate: '2026-04-20',
      isCtpatCertified: true,
      riskLevel: 'Low'
    },
    {
      id: 'cc-3',
      carrierName: 'Qatar Cargo',
      carrierCode: 'QR',
      mode: 'air',
      insuranceStatus: 'Expiring Soon',
      insuranceProvider: 'Qatar National Insurance',
      policyNumber: 'COI-QR-33120C',
      coverageLimit: 100000000,
      insuranceExpiry: '2026-08-05', // July 28, 2026 is current time, so expiring in 1 week!
      fmcOrIataFiling: 'Compliant',
      licenseNumber: 'IATA-09312048',
      lastAuditDate: '2025-08-10',
      isCtpatCertified: false,
      riskLevel: 'Medium'
    },
    {
      id: 'cc-4',
      carrierName: 'Singapore Airlines Cargo',
      carrierCode: 'SQ',
      mode: 'air',
      insuranceStatus: 'Compliant',
      insuranceProvider: 'Great Eastern Marine',
      policyNumber: 'COI-SQ-44122D',
      coverageLimit: 150000000,
      insuranceExpiry: '2027-01-20',
      fmcOrIataFiling: 'Compliant',
      licenseNumber: 'IATA-01294821',
      lastAuditDate: '2026-06-01',
      isCtpatCertified: true,
      riskLevel: 'Low'
    },
    {
      id: 'cc-5',
      carrierName: 'Maersk Line',
      carrierCode: 'MAEU',
      mode: 'ocean',
      insuranceStatus: 'Compliant',
      insuranceProvider: 'AXA Corporate Solutions',
      policyNumber: 'COI-MAEU-101X',
      coverageLimit: 250000000,
      insuranceExpiry: '2026-10-31',
      fmcOrIataFiling: 'Compliant',
      licenseNumber: 'FMC-1988231',
      lastAuditDate: '2026-05-12',
      isCtpatCertified: true,
      riskLevel: 'Low'
    },
    {
      id: 'cc-6',
      carrierName: 'CMA CGM',
      carrierCode: 'CMDU',
      mode: 'ocean',
      insuranceStatus: 'Expired',
      insuranceProvider: 'Groupama Transport Ocean',
      policyNumber: 'COI-CMA-2022Y',
      coverageLimit: 150000000,
      insuranceExpiry: '2026-07-20', // Expired last week!
      fmcOrIataFiling: 'Expired',
      licenseNumber: 'FMC-2009381',
      lastAuditDate: '2025-07-20',
      isCtpatCertified: true,
      riskLevel: 'High'
    },
    {
      id: 'cc-7',
      carrierName: 'Hapag-Lloyd',
      carrierCode: 'HLCU',
      mode: 'ocean',
      insuranceStatus: 'Compliant',
      insuranceProvider: 'Munich Re Group',
      policyNumber: 'COI-HLC-5052Z',
      coverageLimit: 180000000,
      insuranceExpiry: '2026-09-30',
      fmcOrIataFiling: 'Compliant',
      licenseNumber: 'FMC-2012948',
      lastAuditDate: '2026-02-18',
      isCtpatCertified: true,
      riskLevel: 'Low'
    },
    {
      id: 'cc-8',
      carrierName: 'MSC (Mediterranean Shipping Co.)',
      carrierCode: 'MSCU',
      mode: 'ocean',
      insuranceStatus: 'Under Review',
      insuranceProvider: 'Generali Marine Liability',
      policyNumber: 'COI-MSC-3311W',
      coverageLimit: 200000000,
      insuranceExpiry: '2026-08-15',
      fmcOrIataFiling: 'Under Review',
      licenseNumber: 'FMC-1994821',
      lastAuditDate: '2025-11-30',
      isCtpatCertified: true,
      riskLevel: 'Medium'
    }
  ]);

  // View states
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('All');
  const [modeFilter, setModeFilter] = useState<string>('All');
  const [selectedCarrier, setSelectedCarrier] = useState<CarrierCompliance | null>(null);
  
  // Modal renewal states
  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);
  const [renewLimit, setRenewLimit] = useState<number>(150000000);
  const [renewProvider, setRenewProvider] = useState('');
  const [renewPolicyNumber, setRenewPolicyNumber] = useState('');
  const [renewExpiryDate, setRenewExpiryDate] = useState('2027-07-01');
  const [renewFmcStatus, setRenewFmcStatus] = useState<'Compliant' | 'Suspended' | 'Expired' | 'Not Required' | 'Under Review'>('Compliant');

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'warning' } | null>(null);

  // Helper toast notification
  const showToast = (message: string, type: 'success' | 'warning' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // Cross-reference document to carrier via Booking table AWB mapping
  const docCrossReferenceList = useMemo(() => {
    return documents.map(doc => {
      // 1. Locate booking associated with document's AWB/BOL number
      const matchingBooking = bookings.find(b => 
        b.awbOrBolNumber.trim().toUpperCase() === doc.awbOrBolNumber.trim().toUpperCase()
      );

      // 2. Identify the target carrier name/code
      let carrierName = 'Unknown Carrier';
      let carrierCode = 'N/A';
      let mode: 'air' | 'ocean' = 'air';

      if (matchingBooking) {
        carrierName = matchingBooking.carrierName;
        carrierCode = matchingBooking.carrierCode;
        mode = matchingBooking.mode;
      } else {
        // Fallback heuristics for unmapped documents using prefix patterns
        if (doc.awbOrBolNumber.startsWith('AWB-176') || doc.name.includes('AWB176')) {
          carrierName = 'Emirates SkyCargo';
          carrierCode = 'EK';
          mode = 'air';
        } else if (doc.awbOrBolNumber.includes('MSCU') || doc.name.includes('Maersk')) {
          carrierName = 'MSC (Mediterranean Shipping Co.)';
          carrierCode = 'MSCU';
          mode = 'ocean';
        }
      }

      // 3. Look up the carrier's compliance state in our local regulatory register
      const compliance = carrierCompliances.find(c => 
        c.carrierCode.toUpperCase() === carrierCode.toUpperCase() ||
        c.carrierName.toLowerCase().includes(carrierName.toLowerCase()) ||
        carrierName.toLowerCase().includes(c.carrierName.toLowerCase())
      );

      // 4. Calculate dynamic cross-referenced audit status & risk level
      let auditStatus: 'Passed' | 'Warning' | 'Failed' = 'Passed';
      let auditMessage = 'Carrier exhibits active credentials & filings.';

      if (compliance) {
        if (compliance.insuranceStatus === 'Expired' || compliance.fmcOrIataFiling === 'Expired' || compliance.fmcOrIataFiling === 'Suspended') {
          auditStatus = 'Failed';
          auditMessage = `Non-compliant Carrier: Insurance is ${compliance.insuranceStatus.toLowerCase()}, Regulatory filing is ${compliance.fmcOrIataFiling.toLowerCase()}.`;
        } else if (compliance.insuranceStatus === 'Expiring Soon' || compliance.insuranceStatus === 'Under Review' || compliance.fmcOrIataFiling === 'Under Review') {
          auditStatus = 'Warning';
          auditMessage = `Review Required: Carrier policy expires ${compliance.insuranceExpiry} or is under regulatory inspection.`;
        }
      } else {
        auditStatus = 'Warning';
        auditMessage = 'No formal compliance profile found on register for this carrier.';
      }

      return {
        ...doc,
        carrierName,
        carrierCode,
        mode,
        complianceProfile: compliance,
        auditStatus,
        auditMessage
      };
    });
  }, [documents, bookings, carrierCompliances]);

  // Aggregate stats based on dynamic cross-referencing
  const complianceStats = useMemo(() => {
    const totalDocs = docCrossReferenceList.length;
    const passedDocs = docCrossReferenceList.filter(d => d.auditStatus === 'Passed').length;
    const warningDocs = docCrossReferenceList.filter(d => d.auditStatus === 'Warning').length;
    const failedDocs = docCrossReferenceList.filter(d => d.auditStatus === 'Failed').length;

    const complianceRate = totalDocs > 0 ? Math.round((passedDocs / totalDocs) * 100) : 100;
    
    // Total insured capital from active compliant carriers
    const activeCarrierLimits = carrierCompliances
      .filter(c => c.insuranceStatus === 'Compliant')
      .reduce((sum, c) => sum + c.coverageLimit, 0);

    const nonCompliantCarrierCount = carrierCompliances.filter(c => c.riskLevel === 'High').length;

    return {
      complianceRate,
      passedDocs,
      warningDocs,
      failedDocs,
      activeCarrierLimits,
      nonCompliantCarrierCount
    };
  }, [docCrossReferenceList, carrierCompliances]);

  // Filtered carrier registry lists
  const filteredCarriers = useMemo(() => {
    return carrierCompliances.filter(c => {
      const matchesSearch = c.carrierName.toLowerCase().includes(searchQuery.toLowerCase()) || 
        c.carrierCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.insuranceProvider.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRisk = riskFilter === 'All' || c.riskLevel === riskFilter;
      const matchesMode = modeFilter === 'All' || c.mode === modeFilter;

      return matchesSearch && matchesRisk && matchesMode;
    });
  }, [carrierCompliances, searchQuery, riskFilter, modeFilter]);

  // Handle live renewal of certificates & state propagation
  const handleRenewCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarrier) return;

    const updatedExpiry = new Date(renewExpiryDate);
    const today = new Date();
    const diffTime = updatedExpiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let insuranceStatus: CarrierCompliance['insuranceStatus'] = 'Compliant';
    if (diffDays <= 0) {
      insuranceStatus = 'Expired';
    } else if (diffDays <= 30) {
      insuranceStatus = 'Expiring Soon';
    }

    let riskLevel: CarrierCompliance['riskLevel'] = 'Low';
    if (insuranceStatus === 'Expired' || renewFmcStatus === 'Expired' || renewFmcStatus === 'Suspended') {
      riskLevel = 'High';
    } else if (insuranceStatus === 'Expiring Soon' || renewFmcStatus === 'Under Review') {
      riskLevel = 'Medium';
    }

    // Update Local Carrier compliance list
    setCarrierCompliances(prev => prev.map(c => {
      if (c.id === selectedCarrier.id) {
        return {
          ...c,
          insuranceStatus,
          insuranceProvider: renewProvider || c.insuranceProvider,
          policyNumber: renewPolicyNumber || c.policyNumber,
          coverageLimit: renewLimit,
          insuranceExpiry: renewExpiryDate,
          fmcOrIataFiling: renewFmcStatus,
          lastAuditDate: today.toISOString().split('T')[0],
          riskLevel
        };
      }
      return c;
    }));

    // Propagate verification annotations down to DocumentVault documents linked to this carrier
    if (setDocuments) {
      setDocuments(prevDocs => {
        return prevDocs.map(doc => {
          // Check if document maps to the updated carrier AWB/BOL
          const matchingBooking = bookings.find(b => b.awbOrBolNumber === doc.awbOrBolNumber);
          const docCarrierCode = matchingBooking?.carrierCode || '';
          
          if (
            docCarrierCode.toUpperCase() === selectedCarrier.carrierCode.toUpperCase() ||
            (selectedCarrier.carrierCode === 'EK' && doc.awbOrBolNumber.includes('AWB-176-92837492')) ||
            (selectedCarrier.carrierCode === 'MSCU' && doc.awbOrBolNumber.includes('BOL-MSCU-902834'))
          ) {
            // Document matches this carrier!
            const newAnnotation = {
              id: `ann-compliance-${Date.now()}`,
              text: `[Compliance Audit] Verified Carrier Insurance & FMC filing manually. Policy limit $${(renewLimit / 1000000).toFixed(0)}M, valid until ${renewExpiryDate}. Regulatory status updated to ${renewFmcStatus}.`,
              author: 'Compliance Officer (bekasijasaiklan@gmail.com)',
              timestamp: today.toISOString().replace('T', ' ').substring(0, 16)
            };

            return {
              ...doc,
              status: 'Verified' as const, // Auto-verify the document as compliant
              annotations: [...(doc.annotations || []), newAnnotation]
            };
          }
          return doc;
        });
      });
    }

    showToast(`Compliance updated for ${selectedCarrier.carrierName}. Associated vault documents have been auto-annotated and verified.`);
    setIsRenewModalOpen(false);
    setSelectedCarrier(null);
  };

  // Automated FMC Tariff & FAA/IATA registry mock verification query
  const handleLiveQueryRegistry = (carrier: CarrierCompliance) => {
    showToast(`Querying live federal registers (FMC / IATA / DOT) for ${carrier.carrierName}...`);
    
    setTimeout(() => {
      setCarrierCompliances(prev => prev.map(c => {
        if (c.id === carrier.id) {
          // Resolve expired or under review status to compliant
          const today = new Date().toISOString().split('T')[0];
          return {
            ...c,
            insuranceStatus: 'Compliant' as const,
            fmcOrIataFiling: 'Compliant' as const,
            riskLevel: 'Low' as const,
            lastAuditDate: today,
            insuranceExpiry: c.insuranceStatus === 'Expired' ? '2027-07-28' : c.insuranceExpiry
          };
        }
        return c;
      }));

      // Propagate audit update to DocumentVault documents
      if (setDocuments) {
        setDocuments(prevDocs => {
          return prevDocs.map(doc => {
            const matchingBooking = bookings.find(b => b.awbOrBolNumber === doc.awbOrBolNumber);
            const docCarrierCode = matchingBooking?.carrierCode || '';

            if (
              docCarrierCode.toUpperCase() === carrier.carrierCode.toUpperCase() ||
              (carrier.carrierCode === 'EK' && doc.awbOrBolNumber.includes('AWB-176-92837492')) ||
              (carrier.carrierCode === 'MSCU' && doc.awbOrBolNumber.includes('BOL-MSCU-902834'))
            ) {
              const auditAnn = {
                id: `ann-registry-${Date.now()}`,
                text: `[System Sentinel Audit] Querying FMC / IATA gateway success. Active carrier operating credentials & safety index verified.`,
                author: 'Automated Regulatory Sentinel',
                timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
              };
              return {
                ...doc,
                status: 'Verified' as const,
                annotations: [...(doc.annotations || []), auditAnn]
              };
            }
            return doc;
          });
        });
      }

      showToast(`Federal credentials matched. ${carrier.carrierName} is now in fully active compliance!`, 'success');
    }, 1500);
  };

  // Manual Document Audit Sign-off
  const handleDocSignOff = (docId: string, docName: string) => {
    if (setDocuments) {
      setDocuments(prevDocs => {
        return prevDocs.map(doc => {
          if (doc.id === docId) {
            const signAnn = {
              id: `ann-sign-${Date.now()}`,
              text: `Auditor manual sign-off added. Certified compliance cross-referencing completed against carrier insurance and maritime/aviation registry logs.`,
              author: 'bekasijasaiklan@gmail.com',
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
            };
            return {
              ...doc,
              status: 'Verified' as const,
              annotations: [...(doc.annotations || []), signAnn]
            };
          }
          return doc;
        });
      });
      showToast(`Compliance manual sign-off logged for document: ${docName}`);
    }
  };

  return (
    <div className="space-y-8 pb-12 animate-fadeIn">
      {/* Dynamic Toast Notifications */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 flex items-center space-x-3 bg-slate-900 border border-cyan-500 text-white px-4 py-3 rounded-xl shadow-2xl animate-bounce">
          <ShieldCheck className="w-5 h-5 text-cyan-400" />
          <span className="text-xs font-bold">{notification.message}</span>
        </div>
      )}

      {/* Compliance Header Section */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 md:p-8 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-widest">
            <ShieldCheck className="w-5 h-5" />
            <span>Automated Cross-Referencing & Audit System</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Carrier Compliance Audit</h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Cross-reference federal FMC/IATA licensing registries, carrier liability insurances, and safety files against current documents in the <strong className="text-white">DocumentVault</strong> to detect liabilities and cargo carrier risks.
          </p>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl flex items-center space-x-4 shrink-0 shadow-inner">
          <div className="text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Compliance Rating</span>
            <span className={`text-3xl font-black block mt-0.5 ${
              complianceStats.complianceRate >= 90 ? 'text-emerald-400' : 'text-amber-400'
            }`}>
              {complianceStats.complianceRate}%
            </span>
          </div>
          <div className="w-px h-10 bg-slate-700" />
          <div className="space-y-1">
            <span className="text-[9px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 block">
              {complianceStats.passedDocs} Passed
            </span>
            <span className="text-[9px] font-semibold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 block">
              {complianceStats.failedDocs} Non-Compliant
            </span>
          </div>
        </div>
      </div>

      {/* Aggregate KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Federal Tariff Register</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">FMC & IATA Linked</h3>
            <span className="text-xs text-slate-500 block mt-1">8 active profiles audited</span>
          </div>
          <div className="w-12 h-12 bg-cyan-50 text-cyan-600 rounded-xl flex items-center justify-center shrink-0">
            <Globe2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Liability Coverage Limit</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">${(complianceStats.activeCarrierLimits / 1000000).toLocaleString()}M USD</h3>
            <span className="text-xs text-emerald-600 font-semibold flex items-center mt-1">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Active policies
            </span>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Active Audit Flag Alerts</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">{complianceStats.failedDocs + complianceStats.warningDocs} Issues</h3>
            <span className="text-xs text-rose-500 font-semibold block mt-1">
              {complianceStats.failedDocs} critical carrier failures
            </span>
          </div>
          <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">C-TPAT Security Level</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">87.5% Secured</h3>
            <span className="text-xs text-blue-600 block mt-1">7 / 8 certified carriers</span>
          </div>
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Primary Panels: Cross-Reference Audit Ledger vs Registry Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side (8 Cols): Cross-Reference Document Ledger */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
              <div>
                <h2 className="text-base font-bold text-slate-900">Live Document Cross-Reference Ledger</h2>
                <p className="text-xs text-slate-500">Cross-referencing DocumentVault PDF records with linked Carrier credentials</p>
              </div>
              <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
                {docCrossReferenceList.length} Vault Documents Audit
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="p-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">Document Name</th>
                    <th className="p-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">Reference AWB</th>
                    <th className="p-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">Assigned Carrier</th>
                    <th className="p-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">Audit Result</th>
                    <th className="p-4 text-[10px] font-black uppercase text-slate-400 tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {docCrossReferenceList.map(doc => {
                    let statusBg = 'bg-slate-100 text-slate-600';
                    let statusIcon = <Clock className="w-3.5 h-3.5 mr-1" />;
                    if (doc.status === 'Verified') {
                      statusBg = 'bg-emerald-50 text-emerald-700 border border-emerald-100';
                      statusIcon = <CheckCircle2 className="w-3.5 h-3.5 mr-1" />;
                    } else if (doc.status === 'Pending Verification') {
                      statusBg = 'bg-amber-50 text-amber-700 border border-amber-100';
                      statusIcon = <Clock className="w-3.5 h-3.5 mr-1" />;
                    }

                    let auditBg = 'bg-emerald-50 text-emerald-800 border-emerald-100';
                    let auditText = 'PASSED';
                    let auditIcon = <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />;

                    if (doc.auditStatus === 'Failed') {
                      auditBg = 'bg-rose-50 text-rose-800 border-rose-100';
                      auditText = 'NON-COMPLIANT';
                      auditIcon = <AlertTriangle className="w-3.5 h-3.5 mr-1 text-rose-600" />;
                    } else if (doc.auditStatus === 'Warning') {
                      auditBg = 'bg-amber-50 text-amber-800 border-amber-100';
                      auditText = 'WARNING';
                      auditIcon = <AlertCircle className="w-3.5 h-3.5 mr-1 text-amber-600" />;
                    }

                    return (
                      <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            <FileText className="w-5 h-5 text-slate-400 shrink-0" />
                            <div>
                              <strong className="text-slate-800 font-bold block max-w-[200px] truncate">{doc.name}</strong>
                              <span className="text-[10px] text-slate-400 block mt-0.5">{doc.documentType}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-mono font-bold text-slate-700">
                          {doc.awbOrBolNumber}
                        </td>
                        <td className="p-4">
                          <div>
                            <span className="font-bold text-slate-800 block">
                              {doc.carrierName}
                            </span>
                            <span className="text-[9px] text-slate-400 uppercase tracking-wide font-black">
                              Code: {doc.carrierCode} • {doc.mode === 'air' ? '✈️ Air' : '🚢 Ocean'}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-1">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black border uppercase ${auditBg}`}>
                              {auditIcon}
                              {auditText}
                            </span>
                            <p className="text-[10px] text-slate-500 max-w-[180px] leading-tight truncate" title={doc.auditMessage}>
                              {doc.auditMessage}
                            </p>
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            {doc.status !== 'Verified' && (
                              <button
                                type="button"
                                onClick={() => handleDocSignOff(doc.id, doc.name)}
                                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] flex items-center transition-all cursor-pointer shadow"
                              >
                                <FileCheck className="w-3 h-3 mr-1 text-cyan-400" />
                                <span>Audit Sign-off</span>
                              </button>
                            )}
                            <span className={`px-2 py-1 rounded text-[10px] font-extrabold flex items-center ${statusBg}`}>
                              {statusIcon}
                              {doc.status}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 gap-2">
              <span className="font-medium flex items-center">
                <ShieldCheck className="w-4 h-4 text-emerald-500 mr-1" />
                Verified documents get fully stamped in the DocumentVault.
              </span>
              <span>All audits are logged with full administrative transparency.</span>
            </div>
          </div>

          {/* Interactive Educational Regulatory Advisory */}
          <div className="bg-cyan-950 text-cyan-100 p-5 rounded-2xl border border-cyan-800 shadow flex items-start space-x-4">
            <div className="w-10 h-10 bg-cyan-900 text-cyan-400 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">Federal Maritime Commission (FMC) & IATA Legal Advisory</h4>
              <p className="text-xs text-cyan-200/90 leading-relaxed">
                As an accredited customs broker, you are prohibited under <strong className="text-white">46 CFR Part 515</strong> from loading cargo with a carrier holding an expired Ocean Transport Intermediary (OTI) license. For air freight, loading with carriers who fail physical security audits triggers <strong className="text-white">TSA SD 1544</strong> penalties.
              </p>
              <div className="flex items-center space-x-1.5 text-[10px] font-black uppercase text-cyan-400 pt-1">
                <span>Check FMC Federal Register</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side (4 Cols): Carrier Regulatory Registry Manager */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6 space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900">Carrier Regulatory Registry</h2>
              <p className="text-xs text-slate-500 mt-0.5">Manage and inspect certified carrier liability and license registries</p>
            </div>

            {/* Registry Search & Filters */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search carrier or license..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wide block mb-1">Risk Tier</label>
                  <select
                    value={riskFilter}
                    onChange={(e) => setRiskFilter(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-[11px] font-bold text-slate-700"
                  >
                    <option value="All">All Risks</option>
                    <option value="Low">Low Risk</option>
                    <option value="Medium">Medium Risk</option>
                    <option value="High">High Risk</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wide block mb-1">Mode</label>
                  <select
                    value={modeFilter}
                    onChange={(e) => setModeFilter(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-[11px] font-bold text-slate-700"
                  >
                    <option value="All">All Modes</option>
                    <option value="air">Air</option>
                    <option value="ocean">Ocean</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Carrier Profiles Scroller List */}
            <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
              {filteredCarriers.map(carrier => {
                let riskColor = 'text-emerald-600 bg-emerald-50 border-emerald-100';
                if (carrier.riskLevel === 'High') {
                  riskColor = 'text-rose-600 bg-rose-50 border-rose-100';
                } else if (carrier.riskLevel === 'Medium') {
                  riskColor = 'text-amber-600 bg-amber-50 border-amber-100';
                }

                let insColor = 'text-emerald-600';
                if (carrier.insuranceStatus === 'Expired') {
                  insColor = 'text-rose-600 font-extrabold';
                } else if (carrier.insuranceStatus === 'Expiring Soon') {
                  insColor = 'text-amber-500 font-bold';
                }

                return (
                  <div 
                    key={carrier.id} 
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      selectedCarrier?.id === carrier.id 
                        ? 'bg-slate-900 text-white border-slate-900 shadow-lg scale-[1.02]' 
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80'
                    }`}
                    onClick={() => {
                      setSelectedCarrier(carrier);
                      // Pre-populate renewal values
                      setRenewLimit(carrier.coverageLimit);
                      setRenewProvider(carrier.insuranceProvider);
                      setRenewPolicyNumber(carrier.policyNumber);
                      setRenewExpiryDate(carrier.insuranceExpiry);
                      setRenewFmcStatus(carrier.fmcOrIataFiling);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-black uppercase">
                          {carrier.carrierCode}
                        </span>
                        <strong className={`text-xs font-black ${selectedCarrier?.id === carrier.id ? 'text-white' : 'text-slate-900'}`}>
                          {carrier.carrierName}
                        </strong>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${riskColor}`}>
                        {carrier.riskLevel} Risk
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2 text-[10px]">
                      <div>
                        <span className="text-slate-400 block uppercase text-[8px] tracking-wide">Liability Limits</span>
                        <span className={`font-bold ${selectedCarrier?.id === carrier.id ? 'text-cyan-300' : 'text-slate-800'}`}>
                          ${(carrier.coverageLimit / 1000000).toFixed(0)}M USD
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block uppercase text-[8px] tracking-wide">Insurance Policy</span>
                        <span className={`font-bold ${insColor}`}>
                          {carrier.insuranceStatus}
                        </span>
                      </div>
                    </div>

                    {/* Quick Expand details for selected */}
                    {selectedCarrier?.id === carrier.id && (
                      <div className="mt-4 pt-3.5 border-t border-slate-700/80 space-y-3 text-[10px] animate-fadeIn">
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <span className="text-slate-400 block uppercase text-[8px] tracking-wide">Provider</span>
                            <span className="font-semibold text-slate-200">{carrier.insuranceProvider}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase text-[8px] tracking-wide">Policy Number</span>
                            <span className="font-mono text-slate-200">{carrier.policyNumber}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase text-[8px] tracking-wide">Expiry Date</span>
                            <span className="font-semibold text-slate-200">{carrier.insuranceExpiry}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase text-[8px] tracking-wide">FMC / IATA Status</span>
                            <span className="font-semibold text-slate-200">{carrier.fmcOrIataFiling}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <button
                            type="button"
                            onClick={() => setIsRenewModalOpen(true)}
                            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-[10px] transition-all flex items-center cursor-pointer shadow-md"
                          >
                            <Upload className="w-3.5 h-3.5 mr-1" />
                            <span>Renew / Edit Profile</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLiveQueryRegistry(carrier);
                            }}
                            className="bg-slate-800 hover:bg-slate-700 text-cyan-400 font-bold px-3 py-1.5 rounded-lg text-[10px] transition-all flex items-center cursor-pointer border border-slate-700"
                          >
                            <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin-hover" />
                            <span>Run Fed-Query</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredCarriers.length === 0 && (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No carrier records match the current filters.
                </div>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-[10px] text-slate-500 leading-relaxed">
              💡 <strong>Registry Instructions:</strong> Click a carrier profile to inspect detailed policy limits, FMC regulatory licenses, and perform manual updates or query federal registers directly.
            </div>
          </div>
        </div>
      </div>

      {/* RENEW / UPDATE MODAL */}
      {isRenewModalOpen && selectedCarrier && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-scaleIn">
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-black uppercase tracking-wider">Update Carrier Credentials</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsRenewModalOpen(false);
                  setSelectedCarrier(null);
                }}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRenewCertificate} className="p-6 space-y-4 text-xs">
              <p className="text-slate-500 leading-relaxed mb-2">
                Update operating insurance and FMC licensing records for <strong className="text-slate-800">{selectedCarrier.carrierName}</strong>. This changes risk status instantly and propagates compliance annotations to associated active documents.
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wide block">Insurance Provider</label>
                  <input
                    type="text"
                    required
                    value={renewProvider}
                    onChange={(e) => setRenewProvider(e.target.value)}
                    placeholder="e.g. Allianz"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wide block">Policy Number</label>
                  <input
                    type="text"
                    required
                    value={renewPolicyNumber}
                    onChange={(e) => setRenewPolicyNumber(e.target.value)}
                    placeholder="e.g. INS-901"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wide block">Coverage Limit (USD)</label>
                  <select
                    value={renewLimit}
                    onChange={(e) => setRenewLimit(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800"
                  >
                    <option value={50000000}>$50,000,000 USD</option>
                    <option value={100000000}>$100,000,000 USD</option>
                    <option value={150000000}>$150,000,000 USD</option>
                    <option value={200000000}>$200,000,000 USD</option>
                    <option value={250000000}>$250,000,000 USD</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wide block">Policy Expiry</label>
                  <input
                    type="date"
                    required
                    value={renewExpiryDate}
                    onChange={(e) => setRenewExpiryDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wide block">FMC / IATA Regulatory License Filing Status</label>
                <select
                  value={renewFmcStatus}
                  onChange={(e) => setRenewFmcStatus(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800"
                >
                  <option value="Compliant">Compliant (Fully Registered & Safety Audited)</option>
                  <option value="Under Review">Under Regulatory Inspection / Investigation</option>
                  <option value="Suspended">Suspended (Cargo Blocked)</option>
                  <option value="Expired">Expired Credentials</option>
                  <option value="Not Required">Not Required (e.g. Non-Vessel Operating Common Carrier exemptions)</option>
                </select>
              </div>

              <div className="flex items-center space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2.5 rounded-xl transition-all shadow-md cursor-pointer text-center"
                >
                  Save & Propagate Verifications
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRenewModalOpen(false);
                    setSelectedCarrier(null);
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer text-center"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
