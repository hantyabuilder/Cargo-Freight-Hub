import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardOverview } from './components/DashboardOverview';
import { RateSearch } from './components/RateSearch';
import { BookingsView } from './components/BookingsView';
import { SchedulesView } from './components/SchedulesView';
import { RateManagementView } from './components/RateManagementView';
import { AIAssistantView } from './components/AIAssistantView';
import { AnalyticsView } from './components/AnalyticsView';
import { ShipmentTracking } from './components/ShipmentTracking';
import { DocumentVault } from './components/DocumentVault';
import { SettingsView } from './components/SettingsView';
import { ToastContainer } from './components/ToastContainer';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { CarrierChatWidget } from './components/CarrierChatWidget';
import { CarrierOnboarding } from './components/CarrierOnboarding';
import { QRCodeScanner } from './components/QRCodeScanner';
import { EBooking, ToastNotification, ShippingDocument, AuditLogEntry, CarrierVettingRequest } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [bookings, setBookings] = useState<EBooking[]>(() => {
    const saved = localStorage.getItem('app-bookings');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('app-bookings', JSON.stringify(bookings));
  }, [bookings]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [carrierRequests, setCarrierRequests] = useState<CarrierVettingRequest[]>([]);
  
  const addAuditLog = (action: AuditLogEntry['action'], targetType: AuditLogEntry['targetType'], targetId: string, details: string) => {
    const newEntry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: 'Current User', // Placeholder
      action,
      targetType,
      targetId,
      details
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  };
  
  const addCarrierRequest = (req: CarrierVettingRequest) => {
    setCarrierRequests(prev => [...prev, req]);
    addAuditLog('Create', 'Carrier', req.id, `Submitted vetting request for ${req.carrierName}.`);
  };
  
  // Compliance Documents State
  const [documents, setDocuments] = useState<ShippingDocument[]>(() => {
    const saved = localStorage.getItem('app-documents');
    return saved ? JSON.parse(saved) : [
      {
        id: 'doc-1',
        name: 'Commercial_Invoice_AWB176.pdf',
        documentType: 'Commercial Invoice',
        awbOrBolNumber: 'AWB-176-92837492',
        fileSize: '2.4 MB',
        uploadDate: '2026-07-27 10:30',
        uploadedBy: 'Apex Freight Ops',
        status: 'Verified',
        notes: 'Final commercial invoice verified against packing list and customs tariff.',
        folderId: 'f-1',
        ocrStatus: 'Indexed',
        ocrData: {
          confidence: 98.4,
          extractedTextSnippet: 'COMMERCIAL INVOICE\nInvoice No: INV-2026-8821\nExporter: Apex Tech Parts Ltd\nConsignee: Global Tech Corp\nTotal Value: $142,500.00 USD\nH.S. Code: 8471.30.0100',
          indexedAt: '2026-07-27 10:31'
        },
        annotations: [
          {
            id: 'ann-1',
            text: 'Verified H.S. Code 8471.30 matches description.',
            author: 'Anya Vance (Customs Specialist)',
            timestamp: '2026-07-27 10:45'
          },
          {
            id: 'ann-2',
            text: 'Commercial invoice quantity matches package count exactly.',
            author: 'Marcus Lim (Finance Auditing)',
            timestamp: '2026-07-27 11:15'
          }
        ],
        signatures: [
          {
            id: 'sig-1',
            signerName: 'Marcus Lim',
            signerEmail: 'marcus.lim@apex.com',
            status: 'Signed',
            signatureType: 'Type',
            signatureData: 'Marcus Lim',
            requestedAt: '2026-07-27 10:45',
            signedAt: '2026-07-27 11:15'
          },
          {
            id: 'sig-2',
            signerName: 'Anya Vance',
            signerEmail: 'anya.vance@apex.com',
            status: 'Pending',
            requestedAt: '2026-07-27 10:45'
          }
        ],
        versionHistory: [
          {
            id: 'v1-1',
            timestamp: '2026-07-27 10:30',
            action: 'Document Uploaded',
            performedBy: 'Apex Freight Ops',
            details: 'Uploaded PDF file to Project Blue Sky vault.'
          },
          {
            id: 'v1-2',
            timestamp: '2026-07-27 10:31',
            action: 'OCR Extracted',
            performedBy: 'AI OCR Extraction Engine',
            details: 'Scanned text automatically with 98.4% confidence.'
          },
          {
            id: 'v1-3',
            timestamp: '2026-07-27 10:45',
            action: 'Signature Requested',
            performedBy: 'Apex Freight Ops',
            details: 'Requested digital signatures from Anya Vance and Marcus Lim.'
          },
          {
            id: 'v1-4',
            timestamp: '2026-07-27 10:45',
            action: 'Annotation Added',
            performedBy: 'Anya Vance (Customs Specialist)',
            details: 'H.S. Code verified for international export.'
          },
          {
            id: 'v1-5',
            timestamp: '2026-07-27 11:15',
            action: 'Signed Cryptographically',
            performedBy: 'Marcus Lim (Finance Auditing)',
            details: 'Verified financial value and applied digital signature.'
          }
        ]
      },
      {
        id: 'doc-2',
        name: 'Packing_List_EK432.pdf',
        documentType: 'Packing List',
        awbOrBolNumber: 'AWB-176-92837492',
        fileSize: '1.1 MB',
        uploadDate: '2026-07-27 10:32',
        uploadedBy: 'Apex Freight Ops',
        status: 'Verified',
        notes: 'Palletized cargo breakdown for Boeing 777F ULD.',
        folderId: 'f-1',
        ocrStatus: 'Indexed',
        ocrData: {
          confidence: 94.8,
          extractedTextSnippet: 'PACKING LIST / SPECIFICATION\nShipment: EK432\nGross Weight: 3,450.00 kg\nNet Weight: 3,210.00 kg\nPackages: 12 Pallets\nDimensions: 120x80x160 cm each',
          indexedAt: '2026-07-27 10:33'
        },
        annotations: [],
        signatures: [
          {
            id: 'sig-3',
            signerName: 'Sarah Connor',
            signerEmail: 's.connor@skyparts.com',
            status: 'Signed',
            signatureType: 'Draw',
            signatureData: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="50" viewBox="0 0 200 50"><path d="M 10 25 C 40 5, 60 45, 100 25 C 130 10, 160 40, 190 20" fill="none" stroke="black" stroke-width="2" /></svg>',
            requestedAt: '2026-07-27 10:35',
            signedAt: '2026-07-27 10:50'
          }
        ],
        versionHistory: [
          {
            id: 'v2-1',
            timestamp: '2026-07-27 10:32',
            action: 'Document Uploaded',
            performedBy: 'Apex Freight Ops',
            details: 'Uploaded PDF file to Project Blue Sky vault.'
          },
          {
            id: 'v2-2',
            timestamp: '2026-07-27 10:33',
            action: 'OCR Extracted',
            performedBy: 'AI OCR Extraction Engine',
            details: 'Scanned weight specifications and dimensions (94.8% confidence).'
          },
          {
            id: 'v2-3',
            timestamp: '2026-07-27 10:35',
            action: 'Signature Requested',
            performedBy: 'Apex Freight Ops',
            details: 'Requested hand-drawn signature endorsement from Sarah Connor.'
          },
          {
            id: 'v2-4',
            timestamp: '2026-07-27 10:50',
            action: 'Signed Cryptographically',
            performedBy: 'Sarah Connor (SkyParts Logistics)',
            details: 'Completed and applied custom hand-drawn signature.'
          }
        ]
      },
      {
        id: 'doc-3',
        name: 'Certificate_of_Origin_SG_EU.pdf',
        documentType: 'Certificate of Origin',
        awbOrBolNumber: 'AWB-176-92837492',
        fileSize: '850 KB',
        uploadDate: '2026-07-27 10:35',
        uploadedBy: 'Changi Customs Chamber',
        status: 'Verified',
        notes: 'Singapore Customs endorsed origin document.',
        folderId: 'f-2',
        ocrStatus: 'Indexed',
        ocrData: {
          confidence: 99.1,
          extractedTextSnippet: 'CERTIFICATE OF ORIGIN\nChamber of Commerce of Singapore\nExporter: Apex Tech Parts Ltd\nProduct: High-precision electronic processors\nCountry of Origin: SINGAPORE',
          indexedAt: '2026-07-27 10:36'
        },
        annotations: [],
        signatures: [],
        versionHistory: [
          {
            id: 'v3-1',
            timestamp: '2026-07-27 10:35',
            action: 'Document Uploaded',
            performedBy: 'Changi Customs Chamber',
            details: 'Direct customs-verified upload of Singapore Chamber certificate.'
          },
          {
            id: 'v3-2',
            timestamp: '2026-07-27 10:36',
            action: 'OCR Extracted',
            performedBy: 'AI OCR Extraction Engine',
            details: 'Scanned origin of manufacture details successfully (99.1% confidence).'
          }
        ]
      },
      {
        id: 'doc-4',
        name: 'BOL_Maersk_McKinney_Moller.pdf',
        documentType: 'Bill of Lading / AWB',
        awbOrBolNumber: 'BOL-MSCU-902834',
        fileSize: '4.2 MB',
        uploadDate: '2026-08-01 14:20',
        uploadedBy: 'Maersk Line Booking Desk',
        status: 'Verified',
        notes: 'Master Bill of Lading for Shanghai to Rotterdam ocean leg.',
        folderId: 'f-3',
        ocrStatus: 'Processing',
        annotations: [],
        signatures: [],
        versionHistory: [
          {
            id: 'v4-1',
            timestamp: '2026-08-01 14:20',
            action: 'Document Uploaded',
            performedBy: 'Maersk Line Booking Desk',
            details: 'Uploaded original ocean bill of lading.'
          }
        ]
      },
      {
        id: 'doc-5',
        name: 'Customs_Pre_Clearance_Declaration.pdf',
        documentType: 'Customs Declaration',
        awbOrBolNumber: 'BOL-MSCU-902834',
        fileSize: '1.8 MB',
        uploadDate: '2026-08-02 09:15',
        uploadedBy: 'Rotterdam Port Broker',
        status: 'Pending Verification',
        notes: 'Awaiting port authority release stamp.',
        folderId: 'f-3',
        ocrStatus: 'Failed',
        annotations: [
          {
            id: 'ann-3',
            text: 'Lodge customs pre-entry reference number with harbor master.',
            author: 'Jan de Jong (Port Broker)',
            timestamp: '2026-08-02 10:10'
          }
        ],
        signatures: [
          {
            id: 'sig-4',
            signerName: 'Harbor Master Chief',
            signerEmail: 'chief@rotterdam-port.nl',
            status: 'Pending',
            requestedAt: '2026-08-02 09:30'
          }
        ],
        versionHistory: [
          {
            id: 'v5-1',
            timestamp: '2026-08-02 09:15',
            action: 'Document Uploaded',
            performedBy: 'Rotterdam Port Broker',
            details: 'Uploaded declaration awaiting verification.'
          },
          {
            id: 'v5-2',
            timestamp: '2026-08-02 09:30',
            action: 'Signature Requested',
            performedBy: 'Rotterdam Port Broker',
            details: 'Requested chief harbor master signature for release authorization.'
          },
          {
            id: 'v5-3',
            timestamp: '2026-08-02 10:10',
            action: 'Annotation Added',
            performedBy: 'Jan de Jong (Port Broker)',
            details: 'Added annotation regarding the harbor master pre-entry reference.'
          }
        ]
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('app-documents', JSON.stringify(documents));
  }, [documents]);

  // Global search interaction states
  const [globalSearchAwb, setGlobalSearchAwb] = useState<string | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [selectedCarrierFilter, setSelectedCarrierFilter] = useState<string | null>(null);

  const [notifications, setNotifications] = useState<ToastNotification[]>([
    {
      id: 'notif-1',
      title: 'Flight EK-432 Departed',
      message: 'Cargo loaded on Boeing 777F. Flight departed SIN on schedule.',
      type: 'status-update',
      timestamp: '2 mins ago',
      read: false,
      awbOrBol: 'AWB-176-92837492'
    },
    {
      id: 'notif-2',
      title: 'Customs Clearance Approved',
      message: 'Electronic customs clearance validated for container BOL-MSCU-902834 at RTM.',
      type: 'success',
      timestamp: '15 mins ago',
      read: false,
      awbOrBol: 'BOL-MSCU-902834'
    }
  ]);
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);

  // Handle URL query parameters for QR code direct secure access
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const docIdParam = params.get('docId');
    if (docIdParam) {
      setSelectedDocId(docIdParam);
      setActiveTab('documents');
      
      // Clean up the URL query parameter gracefully without reloading the page
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, []);

  useEffect(() => {
    fetch('/api/bookings')
      .then(res => res.json())
      .then((data: EBooking[]) => {
        setBookings(data);
        // Automated 24-Hour Milestone Alert Sentinel
        const milestoneAlerts: ToastNotification[] = [];
        data.forEach((b, index) => {
          if (b.status === 'Confirmed' || b.status === 'In Transit' || b.status === 'Booked') {
            milestoneAlerts.push({
              id: `milestone-dep-${b.id}`,
              title: `24-Hour Departure Alert: ${b.carrierName}`,
              message: `Shipment ${b.awbOrBolNumber} (${b.mode.toUpperCase()}) from ${b.origin} to ${b.destination} departs in 24 hours via ${b.flightOrVessel}.`,
              type: 'warning',
              timestamp: index === 0 ? 'Just now' : `${index + 1}h ago`,
              read: false,
              awbOrBol: b.awbOrBolNumber
            });
            if (b.estimatedArrival) {
              milestoneAlerts.push({
                id: `milestone-arr-${b.id}`,
                title: `24-Hour Arrival Milestone: ${b.destination}`,
                message: `Consignment ${b.awbOrBolNumber} estimated to arrive at ${b.destination} terminal within 24 hours. Customs clearance alert armed.`,
                type: 'status-update',
                timestamp: `${index + 2}h ago`,
                read: false,
                awbOrBol: b.awbOrBolNumber
              });
            }
          }
        });
        if (milestoneAlerts.length > 0) {
          setNotifications(prev => {
            const existingIds = new Set(prev.map(p => p.id));
            const newOnes = milestoneAlerts.filter(m => !existingIds.has(m.id));
            return [...newOnes, ...prev];
          });
        }
      })
      .catch(err => console.error("Failed to fetch bookings", err));
  }, []);

  const handleBookingCreated = (newBooking: EBooking) => {
    setBookings(prev => [newBooking, ...prev]);
    const bookingToast: ToastNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title: 'E-Booking Confirmed',
      message: `Successfully booked ${newBooking.carrierName} (${newBooking.mode.toUpperCase()}) from ${newBooking.origin} to ${newBooking.destination}.`,
      type: 'success',
      timestamp: 'Just now',
      read: false,
      awbOrBol: newBooking.awbOrBolNumber
    };
    const milestoneAlert: ToastNotification = {
      id: `milestone-dep-${newBooking.id}-${Date.now()}`,
      title: `24-Hour Departure Alert: ${newBooking.carrierName}`,
      message: `Automated Sentinel: Shipment ${newBooking.awbOrBolNumber} departs in 24 hours via ${newBooking.flightOrVessel}.`,
      type: 'warning',
      timestamp: 'Just now',
      read: false,
      awbOrBol: newBooking.awbOrBolNumber
    };
    setNotifications(prev => [bookingToast, milestoneAlert, ...prev]);
  };

  const handleDeleteBooking = async (id: string) => {
    try {
      await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
      setBookings(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      console.error("Failed to delete booking", err);
    }
  };

  const handleBulkDelete = async (ids: string[]) => {
    try {
      await fetch('/api/bookings/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids })
      });
      setBookings(prev => prev.filter(b => !ids.includes(b.id)));
      addAuditLog('Delete', 'Booking', ids.join(', '), `Bulk deletion of ${ids.length} bookings.`);
      const newToast: ToastNotification = {
        id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        title: 'Bulk Bookings Cancelled',
        message: `${ids.length} shipment bookings were successfully cancelled and removed.`,
        type: 'warning',
        timestamp: 'Just now',
        read: false
      };
      setNotifications(prev => [newToast, ...prev]);
    } catch (err) {
      console.error("Failed to bulk delete bookings", err);
    }
  };

  const handleBulkStatus = async (ids: string[], status: string) => {
    try {
      const res = await fetch('/api/bookings/bulk-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status })
      });
      const data = await res.json();
      if (data.bookings) {
        setBookings(data.bookings);
        addAuditLog('UpdateStatus', 'Booking', ids.join(', '), `Bulk update status to ${status} for ${ids.length} bookings.`);
        const newToast: ToastNotification = {
          id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          title: 'Bulk Status Updated',
          message: `${ids.length} shipments status updated to ${status}.`,
          type: 'success',
          timestamp: 'Just now',
          read: false
        };
        setNotifications(prev => [newToast, ...prev]);
      }
    } catch (err) {
      console.error("Failed to bulk update status", err);
    }
  };

  const handleDismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleSimulateUpdate = () => {
    const sampleUpdates = [
      { title: 'Vessel Underway in Indian Ocean', message: 'MAERSK MC-KINNEY MOLLER reported normal speed and weather conditions.', awbOrBol: 'BOL-MSCU-902834', type: 'status-update' as const },
      { title: 'Air Cargo Security Screened', message: 'Consignment successfully passed explosive trace detection and E-AWB check at Frankfurt (FRA).', awbOrBol: 'AWB-176-92837492', type: 'success' as const },
      { title: 'Schedule Update: ETD Revised', message: 'Flight LH-779 departure rescheduled by +35 mins due to air traffic control slots.', awbOrBol: 'AWB-882-3920192', type: 'warning' as const }
    ];
    const rand = sampleUpdates[Math.floor(Math.random() * sampleUpdates.length)];
    const newToast: ToastNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title: rand.title,
      message: rand.message,
      type: rand.type,
      timestamp: 'Just now',
      read: false,
      awbOrBol: rand.awbOrBol
    };
    setNotifications(prev => [newToast, ...prev]);
  };

  const unreadNotificationCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-900 font-sans antialiased print:bg-white print:text-black">
      <div className="print:hidden">
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          bookingCount={bookings.length}
          unreadNotificationCount={unreadNotificationCount}
          onOpenNotificationCenter={() => setIsNotificationCenterOpen(true)}
          onOpenQRScanner={() => setIsQRScannerOpen(true)}
          bookings={bookings}
          documents={documents}
          onSelectShipment={(awb) => {
            setGlobalSearchAwb(awb);
            setActiveTab('tracking');
          }}
          onSelectDocument={(docId) => {
            setSelectedDocId(docId);
            setActiveTab('documents');
          }}
          onSelectCarrier={(carrier) => {
            setSelectedCarrierFilter(carrier);
            setActiveTab('bookings');
          }}
        />
      </div>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 bg-slate-950 min-h-screen">
        {activeTab === 'dashboard' && <DashboardOverview setActiveTab={setActiveTab} bookings={bookings} addNotification={(notif) => setNotifications(prev => [notif, ...prev])} auditLogs={auditLogs} />}
        {activeTab === 'search' && <RateSearch onBookingCreated={handleBookingCreated} setActiveTab={setActiveTab} />}
        {activeTab === 'bookings' && (
          <BookingsView
            bookings={bookings}
            onDeleteBooking={handleDeleteBooking}
            onBulkDelete={handleBulkDelete}
            onBulkStatus={handleBulkStatus}
            setActiveTab={setActiveTab}
            selectedCarrierFilter={selectedCarrierFilter}
            onClearCarrierFilter={() => setSelectedCarrierFilter(null)}
          />
        )}
        {activeTab === 'schedules' && <SchedulesView />}
        {activeTab === 'tracking' && (
          <ShipmentTracking
            initialTrackingNumber={globalSearchAwb}
            onClearInitialNumber={() => setGlobalSearchAwb(null)}
            onAddNotification={(notif) => setNotifications(prev => [notif, ...prev])}
          />
        )}
        {activeTab === 'ratesheets' && <RateManagementView />}
        {activeTab === 'ai-advisor' && <AIAssistantView />}
        {activeTab === 'onboarding' && (
          <CarrierOnboarding
            onAddDocument={(doc) => setDocuments(prev => [...prev, doc])}
            onAddCarrierRequest={addCarrierRequest}
          />
        )}
        {activeTab === 'analytics' && (
          <AnalyticsView
            bookings={bookings}
            documents={documents}
            setDocuments={setDocuments}
            auditLogs={auditLogs}
          />
        )}
        {activeTab === 'documents' && (
          <DocumentVault
            bookings={bookings}
            documents={documents}
            setDocuments={setDocuments}
            selectedDocId={selectedDocId}
            onClearSelectedDocId={() => setSelectedDocId(null)}
          />
        )}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Real-time Toast Notification Overlay */}
      <ToastContainer
        notifications={notifications}
        onDismiss={handleDismissNotification}
        onClearAll={handleClearAllNotifications}
        onSelectNotification={(toast) => {
          if (toast.awbOrBol) {
            setActiveTab('tracking');
          }
        }}
      />

      {/* Notification Center Modal */}
      <NotificationCenterModal
        isOpen={isNotificationCenterOpen}
        onClose={() => setIsNotificationCenterOpen(false)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllNotificationsRead}
        onClearAll={handleClearAllNotifications}
        onDismiss={handleDismissNotification}
        onSimulateUpdate={handleSimulateUpdate}
      />

      {/* Lightweight Carrier Support Chat Widget */}
      <div className="print:hidden">
        <CarrierChatWidget
          bookings={bookings}
          documents={documents}
          setDocuments={setDocuments}
        />
      </div>

      {isQRScannerOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-2xl relative">
            <h2 className="text-xl font-bold mb-4">Scan QR Label</h2>
            <QRCodeScanner 
              onScanSuccess={(text) => {
                setIsQRScannerOpen(false);
                setGlobalSearchAwb(text);
                setActiveTab('tracking');
              }}
            />
            <button 
              onClick={() => setIsQRScannerOpen(false)}
              className="mt-4 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-xl"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
