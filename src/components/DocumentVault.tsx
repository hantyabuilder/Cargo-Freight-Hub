import React, { useState } from 'react';
import { FileText, Upload, Search, ShieldCheck, Download, Trash2, Eye, Plus, CheckCircle2, Clock, AlertCircle, FileCheck, Filter, FolderOpen, X, MessageSquare, Send, User, QrCode, Link2, Check, Folder, FolderPlus, Edit2, Briefcase, Calendar, Cpu, ScanLine, Sparkles, Fingerprint, PenTool, History } from 'lucide-react';
import { ShippingDocument, EBooking } from '../types';
import QRCode from 'qrcode';
import JSZip from 'jszip';

export interface CustomFolder {
  id: string;
  name: string;
  category: 'project' | 'year' | 'client' | 'other';
  description?: string;
}

interface DocQRCodeProps {
  docId: string;
  className?: string;
  size?: number;
}

const DocQRCode: React.FC<DocQRCodeProps> = ({ docId, className, size = 120 }) => {
  const [qrUrl, setQrUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  React.useEffect(() => {
    let active = true;
    const generateQR = async () => {
      try {
        const secureUrl = `${window.location.origin}${window.location.pathname}?docId=${encodeURIComponent(docId)}`;
        const url = await QRCode.toDataURL(secureUrl, {
          width: size,
          margin: 1,
          color: {
            dark: '#0f172a', // slate-900
            light: '#ffffff' // white
          }
        });
        if (active) {
          setQrUrl(url);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to generate QR Code', err);
      }
    };

    generateQR();
    return () => {
      active = false;
    };
  }, [docId, size]);

  if (loading) {
    return (
      <div className="flex items-center justify-center bg-slate-100 rounded-xl animate-pulse" style={{ width: size, height: size }}>
        <div className="w-5 h-5 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className={`bg-white p-1.5 rounded-xl border border-slate-200/80 shadow-inner shrink-0 ${className}`}>
      <img src={qrUrl} alt={`Secure QR Pass for document ${docId}`} referrerPolicy="no-referrer" className="rounded-lg block" style={{ width: size, height: size }} />
    </div>
  );
};

interface SignaturePadProps {
  onSave: (dataUrl: string) => void;
  onCancel: () => void;
}

const SignaturePad: React.FC<SignaturePadProps> = ({ onSave, onCancel }) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = React.useState(false);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#0284c7'; // cyan-600
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Support mouse or touch
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl);
  };

  return (
    <div className="space-y-3">
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
        <canvas
          ref={canvasRef}
          width={360}
          height={140}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-[140px] cursor-crosshair bg-white touch-none"
        />
      </div>
      <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
        <span>Use mouse or touchscreen to draw.</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={clearCanvas}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md font-bold transition-colors cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md font-bold transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={saveSignature}
            className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-md font-bold transition-colors cursor-pointer shadow-xs"
          >
            Apply Drawing
          </button>
        </div>
      </div>
    </div>
  );
};

interface DocumentVaultProps {
  bookings: EBooking[];
  documents: ShippingDocument[];
  setDocuments: React.Dispatch<React.SetStateAction<ShippingDocument[]>>;
  selectedDocId?: string | null;
  onClearSelectedDocId?: () => void;
}

export const DocumentVault: React.FC<DocumentVaultProps> = ({ 
  bookings,
  documents,
  setDocuments,
  selectedDocId,
  onClearSelectedDocId
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('All');
  const [selectedAwbFilter, setSelectedAwbFilter] = useState<string>('All');

  // Advanced OCR Search & Filter States
  const [isAdvancedOcrFilterOpen, setIsAdvancedOcrFilterOpen] = useState<boolean>(false);
  const [minTotalValue, setMinTotalValue] = useState<string>('');
  const [minGrossWeight, setMinGrossWeight] = useState<string>('');
  const [minOcrConfidence, setMinOcrConfidence] = useState<string>('');
  const [ocrQueryKeyword, setOcrQueryKeyword] = useState<string>('');

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [newDocType, setNewDocType] = useState<ShippingDocument['documentType']>('Commercial Invoice');
  const [newDocAwb, setNewDocAwb] = useState(bookings[0]?.awbOrBolNumber || 'AWB-176-92837492');
  const [newDocNotes, setNewDocNotes] = useState('');
  const [previewDoc, setPreviewDoc] = useState<ShippingDocument | null>(null);
  const [previewModalTab, setPreviewModalTab] = useState<'workspace' | 'ocr-drilldown'>('workspace');
  const [ocrForm, setOcrForm] = useState<Record<string, string>>({});
  const [ocrFormOriginal, setOcrFormOriginal] = useState<Record<string, string>>({});
  const [ocrRightSubTab, setOcrRightSubTab] = useState<'editor' | 'json'>('editor');
  const [hoveredOcrField, setHoveredOcrField] = useState<string | null>(null);
  const [ocrSuccessMessage, setOcrSuccessMessage] = useState<string | null>(null);

  const parseOcrSnippet = (snippet: string): Record<string, string> => {
    const result: Record<string, string> = {};
    if (!snippet) return result;
    const lines = snippet.split('\n');
    lines.forEach(line => {
      const colonIdx = line.indexOf(':');
      if (colonIdx !== -1) {
        const key = line.substring(0, colonIdx).trim();
        const val = line.substring(colonIdx + 1).trim();
        result[key] = val;
      } else {
        if (line.trim() && !line.includes('COMMERCIAL INVOICE') && !line.includes('PACKING LIST') && !line.includes('CERTIFICATE OF ORIGIN') && !line.includes('SPECIFICATION')) {
          result['Filing Reference'] = line.trim();
        }
      }
    });
    return result;
  };

  const handleOpenPreview = (doc: ShippingDocument) => {
    setPreviewDoc(doc);
    if (doc.ocrStatus === 'Indexed') {
      setPreviewModalTab('ocr-drilldown');
    } else {
      setPreviewModalTab('workspace');
    }
  };

  // Initialize and parse OCR fields when previewDoc changes
  React.useEffect(() => {
    if (previewDoc && previewDoc.ocrStatus === 'Indexed' && previewDoc.ocrData) {
      const parsed = parseOcrSnippet(previewDoc.ocrData.extractedTextSnippet);
      setOcrForm(parsed);
      setOcrFormOriginal(parsed);
    } else {
      setOcrForm({});
      setOcrFormOriginal({});
    }
  }, [previewDoc?.id, previewDoc?.ocrData?.extractedTextSnippet]);

  const handleSaveOcrCorrections = () => {
    if (!previewDoc) return;
    
    let header = '';
    if (previewDoc.documentType === 'Commercial Invoice') header = 'COMMERCIAL INVOICE';
    else if (previewDoc.documentType === 'Packing List') header = 'PACKING LIST / SPECIFICATION';
    else if (previewDoc.documentType === 'Certificate of Origin') header = 'CERTIFICATE OF ORIGIN';
    else header = 'DOCUMENT IDENTIFIER: ' + previewDoc.name;

    const lines = [header];
    Object.entries(ocrForm).forEach(([key, val]) => {
      lines.push(`${key}: ${val}`);
    });
    const updatedSnippet = lines.join('\n');

    const changedFields: string[] = [];
    Object.keys(ocrForm).forEach(key => {
      if (ocrForm[key] !== ocrFormOriginal[key]) {
        changedFields.push(`"${key}" (from "${ocrFormOriginal[key]}" to "${ocrForm[key]}")`);
      }
    });

    const historyDetail = changedFields.length > 0 
      ? `Manually corrected OCR indices: ${changedFields.join(', ')}` 
      : 'Manually verified and saved OCR metadata record.';

    setDocuments(prev => prev.map(doc => {
      if (doc.id === previewDoc.id) {
        const newHistory = [
          ...(doc.versionHistory || []),
          {
            id: `v-ocr-edit-${Date.now()}`,
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            action: 'OCR Metadata Corrected',
            performedBy: 'bekasijasaiklan@gmail.com',
            details: historyDetail
          }
        ];
        return {
          ...doc,
          ocrData: {
            ...doc.ocrData!,
            extractedTextSnippet: updatedSnippet,
          },
          versionHistory: newHistory
        };
      }
      return doc;
    }));

    setOcrFormOriginal({ ...ocrForm });
    setOcrSuccessMessage('OCR Compliance data successfully corrected and written to cryptographic version history.');
    setTimeout(() => setOcrSuccessMessage(null), 4000);
  };

  const renderRawDocumentSim = (doc: ShippingDocument) => {
    const fields = ocrForm;
    
    return (
      <div className="relative bg-[#fafaf9] text-slate-800 p-8 font-sans shadow-md border border-slate-200 rounded-xl select-none overflow-y-auto max-h-[600px] min-h-[500px] flex flex-col justify-between leading-normal text-[11px]">
        {/* Decorative Stamp or Seal Overlay */}
        <div className="absolute top-12 right-12 border-4 border-emerald-600/30 text-emerald-600/40 text-[10px] font-black px-3 py-1.5 rounded uppercase tracking-widest transform rotate-12 select-none pointer-events-none">
          Verified OCR Pass<br />Secure Dig-Vault
        </div>
        
        {/* Target scanning bracket overlays in corners */}
        <div className="absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 border-cyan-500/40 pointer-events-none" />
        <div className="absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 border-cyan-500/40 pointer-events-none" />
        <div className="absolute bottom-4 left-4 w-5 h-5 border-b-2 border-l-2 border-cyan-500/40 pointer-events-none" />
        <div className="absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 border-cyan-500/40 pointer-events-none" />

        <div className="space-y-6">
          {/* Document Header */}
          <div className="flex justify-between items-start border-b border-slate-300 pb-4">
            <div className="space-y-1">
              <div className="text-[10px] font-black tracking-widest text-slate-400 uppercase">OFFICIAL TRADE COMPLIANCE MANIFEST</div>
              <h4 className="text-sm font-black text-slate-900 uppercase">
                {doc.documentType === 'Commercial Invoice' && 'COMMERCIAL CARGO INVOICE'}
                {doc.documentType === 'Packing List' && 'CARGO PACKING SPECIFICATION'}
                {doc.documentType === 'Certificate of Origin' && 'CERTIFICATE OF ORIGIN'}
                {!['Commercial Invoice', 'Packing List', 'Certificate of Origin'].includes(doc.documentType) && doc.documentType.toUpperCase()}
              </h4>
              <div className="text-[10px] font-mono text-slate-500">SYSTEM FILING RECORD: {doc.id}</div>
            </div>
            <div className="text-right">
              <span className="font-mono text-[9px] bg-slate-200/60 px-2 py-0.5 rounded text-slate-600 font-bold block mb-1">
                ORIGINAL SCAN
              </span>
              <span className="font-mono text-[9px] text-slate-400">INDEXED AT: {doc.ocrData?.indexedAt || doc.uploadDate}</span>
            </div>
          </div>

          {/* Paper Fields Block */}
          {doc.documentType === 'Commercial Invoice' ? (
            <div className="space-y-4">
              {/* Invoice Meta */}
              <div className="grid grid-cols-2 gap-4 bg-slate-100/40 p-3 rounded-lg border border-slate-200/50">
                <div 
                  className={`transition-all duration-200 p-1.5 rounded ${
                    hoveredOcrField === 'Invoice Reference' || hoveredOcrField === 'Invoice No' 
                      ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                      : ''
                  }`}
                >
                  <div className="text-[9px] text-slate-400 uppercase font-black">Invoice Reference</div>
                  <div className="font-mono font-bold text-slate-900">{fields['Invoice No'] || fields['Invoice Reference'] || 'INV-2026-8821'}</div>
                </div>
                <div 
                  className={`transition-all duration-200 p-1.5 rounded ${
                    hoveredOcrField === 'H.S. Code' 
                      ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                      : ''
                  }`}
                >
                  <div className="text-[9px] text-slate-400 uppercase font-black">H.S. Code Classification</div>
                  <div className="font-mono font-bold text-slate-900">{fields['H.S. Code'] || '8471.30.0100'}</div>
                </div>
              </div>

              {/* Shipper & Consignee */}
              <div className="grid grid-cols-2 gap-4">
                <div 
                  className={`transition-all duration-200 p-2 rounded-lg border border-dashed border-slate-200 ${
                    hoveredOcrField === 'Exporter' 
                      ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                      : ''
                  }`}
                >
                  <div className="text-[9px] text-slate-400 uppercase font-black mb-0.5">Exporter / Shipper</div>
                  <div className="font-bold text-slate-800">{fields['Exporter'] || 'Apex Tech Parts Ltd'}</div>
                  <div className="text-[9px] text-slate-400 leading-tight">Sector 4, Trade Zone Hub<br />Changi, Singapore 819642</div>
                </div>
                <div 
                  className={`transition-all duration-200 p-2 rounded-lg border border-dashed border-slate-200 ${
                    hoveredOcrField === 'Consignee' 
                      ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                      : ''
                  }`}
                >
                  <div className="text-[9px] text-slate-400 uppercase font-black mb-0.5">Consignee / Receiver</div>
                  <div className="font-bold text-slate-800">{fields['Consignee'] || 'Global Tech Corp'}</div>
                  <div className="text-[9px] text-slate-400 leading-tight">72 East Logistics Blvd<br />Rotterdam, NL 3011</div>
                </div>
              </div>

              {/* Line Items Table Simulated */}
              <div className="border border-slate-200 rounded-lg overflow-hidden mt-2">
                <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-200 text-slate-500 font-bold text-[9px] uppercase tracking-wider flex justify-between">
                  <span>Description of Goods</span>
                  <span>Total Value (USD)</span>
                </div>
                <div className="p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-slate-800">High-Precision Electronic Processor Boards</span>
                      <span className="block text-[9px] text-slate-400">HSN: 8471.30 • Country of Origin: SG</span>
                    </div>
                    <div 
                      className={`font-mono font-extrabold text-slate-900 transition-all duration-200 p-1 rounded ${
                        hoveredOcrField === 'Total Value' 
                          ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                          : ''
                      }`}
                    >
                      {fields['Total Value'] || '$142,500.00 USD'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : doc.documentType === 'Packing List' ? (
            <div className="space-y-4">
              {/* Packing Meta */}
              <div className="grid grid-cols-2 gap-4 bg-slate-100/40 p-3 rounded-lg border border-slate-200/50">
                <div 
                  className={`transition-all duration-200 p-1.5 rounded ${
                    hoveredOcrField === 'Shipment' 
                      ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                      : ''
                  }`}
                >
                  <div className="text-[9px] text-slate-400 uppercase font-black">Shipment Reference</div>
                  <div className="font-mono font-bold text-slate-900">{fields['Shipment'] || 'EK432'}</div>
                </div>
                <div 
                  className={`transition-all duration-200 p-1.5 rounded ${
                    hoveredOcrField === 'Packages' 
                      ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                      : ''
                  }`}
                >
                  <div className="text-[9px] text-slate-400 uppercase font-black">Total Packages</div>
                  <div className="font-mono font-bold text-slate-900">{fields['Packages'] || '12 Pallets'}</div>
                </div>
              </div>

              {/* Weights Block */}
              <div className="grid grid-cols-2 gap-4">
                <div 
                  className={`transition-all duration-200 p-2.5 rounded-lg border border-slate-200 ${
                    hoveredOcrField === 'Gross Weight' 
                      ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                      : ''
                  }`}
                >
                  <div className="text-[9px] text-slate-400 uppercase font-black">Gross Weight (OCR Region)</div>
                  <div className="font-mono font-black text-slate-800 text-xs mt-0.5">{fields['Gross Weight'] || '3,450.00 kg'}</div>
                </div>
                <div 
                  className={`transition-all duration-200 p-2.5 rounded-lg border border-slate-200 ${
                    hoveredOcrField === 'Net Weight' 
                      ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                      : ''
                  }`}
                >
                  <div className="text-[9px] text-slate-400 uppercase font-black">Net Weight (OCR Region)</div>
                  <div className="font-mono font-black text-slate-800 text-xs mt-0.5">{fields['Net Weight'] || '3,210.00 kg'}</div>
                </div>
              </div>

              {/* Package Details Table */}
              <div className="border border-slate-200 rounded-lg overflow-hidden mt-2">
                <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-200 text-slate-500 font-bold text-[9px] uppercase tracking-wider flex justify-between">
                  <span>Pallet Configuration Spec</span>
                  <span>Dimensions (L x W x H)</span>
                </div>
                <div className="p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-slate-800">12 Heavy Industrial Cargo Pallets</span>
                      <span className="block text-[9px] text-slate-400">Durable wooden packaging certified ISPM 15</span>
                    </div>
                    <div 
                      className={`font-mono font-bold text-slate-900 transition-all duration-200 p-1 rounded ${
                        hoveredOcrField === 'Dimensions' 
                          ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                          : ''
                      }`}
                    >
                      {fields['Dimensions'] || '120x80x160 cm each'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-slate-100/40 p-3 rounded-lg border border-slate-200/50 space-y-2.5">
                <div 
                  className={`transition-all duration-200 p-1.5 rounded ${
                    hoveredOcrField === 'Chamber' 
                      ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                      : ''
                  }`}
                >
                  <div className="text-[9px] text-slate-400 uppercase font-black">Issuing Chamber Authority</div>
                  <div className="font-bold text-slate-900">{fields['Chamber'] || 'Chamber of Commerce of Singapore'}</div>
                </div>
                
                <div 
                  className={`transition-all duration-200 p-1.5 rounded ${
                    hoveredOcrField === 'Product' 
                      ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                      : ''
                  }`}
                >
                  <div className="text-[9px] text-slate-400 uppercase font-black">Product Specification Description</div>
                  <div className="font-mono font-bold text-slate-800">{fields['Product'] || 'High-precision electronic processors'}</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div 
                    className={`transition-all duration-200 p-1.5 rounded ${
                      hoveredOcrField === 'Country of Origin' 
                        ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                        : ''
                  }`}
                  >
                    <div className="text-[9px] text-slate-400 uppercase font-black">Country of Origin</div>
                    <div className="font-bold text-emerald-800 font-mono">{fields['Country of Origin'] || 'SINGAPORE'}</div>
                  </div>
                  
                  <div 
                    className={`transition-all duration-200 p-1.5 rounded ${
                      hoveredOcrField === 'Exporter' 
                        ? 'bg-cyan-500/20 ring-1 ring-cyan-500/40 scale-[1.02]' 
                        : ''
                    }`}
                  >
                    <div className="text-[9px] text-slate-400 uppercase font-black">Exporter</div>
                    <div className="font-bold text-slate-900">{fields['Exporter'] || 'Apex Tech Parts Ltd'}</div>
                  </div>
                </div>
              </div>
              
              {Object.keys(fields).filter(k => !['Chamber', 'Product', 'Country of Origin', 'Exporter', 'Invoice No', 'Invoice Reference', 'H.S. Code', 'Consignee', 'Total Value', 'Shipment', 'Packages', 'Gross Weight', 'Net Weight', 'Dimensions'].includes(k)).length > 0 && (
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-slate-600 space-y-1">
                  <div className="text-[9px] text-slate-400 uppercase font-bold">Additional Extracted Parameters</div>
                  {Object.entries(fields)
                    .filter(([k]) => !['Chamber', 'Product', 'Country of Origin', 'Exporter', 'Invoice No', 'Invoice Reference', 'H.S. Code', 'Consignee', 'Total Value', 'Shipment', 'Packages', 'Gross Weight', 'Net Weight', 'Dimensions'].includes(k))
                    .map(([k, v]) => (
                      <div key={k} className="font-mono text-[10px] flex justify-between">
                        <span className="font-semibold text-slate-500">{k}:</span>
                        <span className="text-slate-900 font-bold">{v}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* Barcode and compliance stamps at footer of document */}
          <div className="flex justify-between items-end border-t border-slate-200 pt-5 mt-4">
            <div className="space-y-1">
              <span className="text-[8px] text-slate-400 block font-mono">APEX CRYPTO-GUARD SIGNATURE INTEGRITY PASS</span>
              <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>SHA-256: {doc.id.substring(0, 8)}...8fa3</span>
              </div>
            </div>
            
            {/* Simulated Barcode */}
            <div className="flex items-end justify-center space-x-[1.5px] opacity-60 h-8">
              {[2, 1, 3, 1, 1, 4, 1, 2, 3, 1, 4, 2, 1, 2, 2, 1, 2, 1, 4, 2, 3, 1, 2].map((w, i) => (
                <div key={i} className="bg-slate-800 h-6" style={{ width: `${w}px` }}></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const [annotationText, setAnnotationText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [isBulkDownloading, setIsBulkDownloading] = useState(false);

  // Electronic Signature States
  const [activeRightTab, setActiveRightTab] = useState<'annotations' | 'signatures' | 'history'>('annotations');
  const [isRequestingSignature, setIsRequestingSignature] = useState(false);
  const [requestSignerName, setRequestSignerName] = useState('');
  const [requestSignerEmail, setRequestSignerEmail] = useState('');
  const [isSigningDoc, setIsSigningDoc] = useState(false);
  const [signatureMode, setSignatureMode] = useState<'type' | 'draw' | 'digital'>('type');
  const [typedSigName, setTypedSigName] = useState('bekasijasaiklan');
  const [selectedSigFont, setSelectedSigFont] = useState<number>(0);
  const [activeRequestToSign, setActiveRequestToSign] = useState<string | null>(null);

  // Folder Management State
  const [folders, setFolders] = useState<CustomFolder[]>([
    { id: 'f-1', name: 'Project Blue Sky', category: 'project', description: 'Tech hardware roll-out' },
    { id: 'f-2', name: '2026 Shipments', category: 'year', description: 'All compliance records for FY2026' },
    { id: 'f-3', name: 'Global Tech Corp', category: 'client', description: 'Dedicated documentation' },
  ]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>('All');
  const [newDocFolder, setNewDocFolder] = useState<string>('');
  const [enableAutomatedSorting, setEnableAutomatedSorting] = useState(true);
  const [isClassifying, setIsClassifying] = useState(false);
  const [classificationAlert, setClassificationAlert] = useState<{
    docName: string;
    folderName: string;
    reasoning: string;
  } | null>(null);

  // Folder creation/edition modal states
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<CustomFolder | null>(null);
  const [folderName, setFolderName] = useState('');
  const [folderCategory, setFolderCategory] = useState<'project' | 'year' | 'client' | 'other'>('project');
  const [folderDescription, setFolderDescription] = useState('');

  // Sync preview doc when documents change
  React.useEffect(() => {
    if (previewDoc) {
      const currentDoc = documents.find(d => d.id === previewDoc.id);
      if (currentDoc && JSON.stringify(currentDoc) !== JSON.stringify(previewDoc)) {
        setPreviewDoc(currentDoc);
      }
    }
  }, [documents, previewDoc]);

  const handleRunOCR = (docId: string) => {
    // Set status to processing
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        const newHistory = [
          ...(doc.versionHistory || []),
          {
            id: `v-ocr-start-${Date.now()}`,
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            action: 'OCR Scan Triggered',
            performedBy: 'Apex Forwarder User',
            details: 'Initiated manual OCR text extraction scanning.'
          }
        ];
        return {
          ...doc,
          ocrStatus: 'Processing' as const,
          ocrData: undefined,
          versionHistory: newHistory
        };
      }
      return doc;
    }));

    // Trigger fake successful parse after 2 seconds
    setTimeout(() => {
      setDocuments(prev => prev.map(doc => {
        if (doc.id === docId) {
          const confidence = parseFloat((92 + Math.random() * 7.5).toFixed(1));
          let generatedSnippet = '';
          if (doc.documentType === 'Commercial Invoice') {
            generatedSnippet = `COMMERCIAL INVOICE\nInvoice Reference: OCR-${Math.floor(Math.random() * 90000 + 10000)}\nExporter: Apex Trade Global\nTotal Value: $${Math.floor(Math.random() * 50000 + 10000).toLocaleString()}.00 USD\nH.S. Code: 8542.31`;
          } else if (doc.documentType === 'Packing List') {
            generatedSnippet = `PACKING LIST\nGross Weight: ${Math.floor(Math.random() * 4000 + 500).toLocaleString()} kg\nPackages: ${Math.floor(Math.random() * 20 + 2)} Cartons / Pallets\nVerification Stamp: APPROVED`;
          } else if (doc.documentType === 'Bill of Lading / AWB') {
            generatedSnippet = `BILL OF LADING / AIRWAY BILL\nCarrier: Maersk Line / Singapore Airlines\nAWB/BOL: ${doc.awbOrBolNumber}\nFreight Prepaid / Signed`;
          } else {
            generatedSnippet = `DOCUMENT IDENTIFIER: ${doc.name}\nDoc Type: ${doc.documentType}\nStatus: Parsed successfully by AI Optical Engine\nCompliance Pass: YES`;
          }

          const newHistory = [
            ...(doc.versionHistory || []),
            {
              id: `v-ocr-done-${Date.now()}`,
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
              action: 'OCR Extracted',
              performedBy: 'AI OCR Extraction Engine',
              details: `Confidence rating: ${confidence}%. Extracted index references and summary.`
            }
          ];

          const updatedDoc = {
            ...doc,
            ocrStatus: 'Indexed' as const,
            ocrData: {
              confidence,
              extractedTextSnippet: generatedSnippet,
              indexedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
            },
            versionHistory: newHistory
          };

          return updatedDoc;
        }
        return doc;
      }));
    }, 2000);
  };

  const handleRequestSignature = (docId: string, name: string, email: string) => {
    if (!name || !email) return;
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        const newReq = {
          id: `sig-req-${Date.now()}`,
          signerName: name,
          signerEmail: email,
          status: 'Pending' as const,
          requestedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
        const currentSigs = doc.signatures || [];
        const newHistory = [
          ...(doc.versionHistory || []),
          {
            id: `v-sig-req-${Date.now()}`,
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            action: 'Signature Requested',
            performedBy: 'bekasijasaiklan@gmail.com',
            details: `Requested compliance signature from ${name} (${email}).`
          }
        ];
        return {
          ...doc,
          signatures: [...currentSigs, newReq],
          versionHistory: newHistory
        };
      }
      return doc;
    }));
    setRequestSignerName('');
    setRequestSignerEmail('');
    setIsRequestingSignature(false);
  };

  const handleApplySignature = (docId: string, sigData: string, sigType: 'Draw' | 'Type' | 'Digital ID', name?: string, email?: string) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
        const currentSigs = doc.signatures ? [...doc.signatures] : [];
        let logSignerName = name || 'bekasijasaiklan';
        let logSignerEmail = email || 'bekasijasaiklan@gmail.com';

        if (activeRequestToSign) {
          // Update the existing request
          const reqIndex = currentSigs.findIndex(s => s.id === activeRequestToSign);
          if (reqIndex !== -1) {
            logSignerName = currentSigs[reqIndex].signerName;
            logSignerEmail = currentSigs[reqIndex].signerEmail;
            currentSigs[reqIndex] = {
              ...currentSigs[reqIndex],
              status: 'Signed',
              signatureType: sigType,
              signatureData: sigData,
              signedAt: now
            };
          }
        } else {
          // Direct sign: add new completed signature
          const directSig = {
            id: `sig-direct-${Date.now()}`,
            signerName: logSignerName,
            signerEmail: logSignerEmail,
            status: 'Signed' as const,
            signatureType: sigType,
            signatureData: sigData,
            requestedAt: now,
            signedAt: now
          };
          currentSigs.push(directSig);
        }

        const newHistory = [
          ...(doc.versionHistory || []),
          {
            id: `v-sig-apply-${Date.now()}`,
            timestamp: now,
            action: 'Signed Cryptographically',
            performedBy: `${logSignerName} (${logSignerEmail})`,
            details: `Applied secure ${sigType} signature to the document.`
          }
        ];

        return {
          ...doc,
          signatures: currentSigs,
          versionHistory: newHistory
        };
      }
      return doc;
    }));

    setIsSigningDoc(false);
    setActiveRequestToSign(null);
  };

  const handleDeclineSignature = (docId: string, sigId: string, reason: string) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        const currentSigs = doc.signatures ? [...doc.signatures] : [];
        const reqIndex = currentSigs.findIndex(s => s.id === sigId);
        let logSignerName = 'Unknown Signer';
        let logSignerEmail = '';
        if (reqIndex !== -1) {
          logSignerName = currentSigs[reqIndex].signerName;
          logSignerEmail = currentSigs[reqIndex].signerEmail;
          currentSigs[reqIndex] = {
            ...currentSigs[reqIndex],
            status: 'Declined',
            declinedReason: reason,
            signedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
          };
        }

        const newHistory = [
          ...(doc.versionHistory || []),
          {
            id: `v-sig-decline-${Date.now()}`,
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            action: 'Signature Declined',
            performedBy: `${logSignerName} (${logSignerEmail})`,
            details: `Declined signing with reason: "${reason}"`
          }
        ];

        return {
          ...doc,
          signatures: currentSigs,
          versionHistory: newHistory
        };
      }
      return doc;
    }));
  };

  const selectedPendingDocs = documents.filter(d => selectedDocIds.includes(d.id) && d.status === 'Pending Verification');

  const handleBulkStatusUpdate = (newStatus: 'Verified' | 'Rejected') => {
    const pendingIds = selectedPendingDocs.map(d => d.id);
    if (pendingIds.length === 0) return;

    setDocuments(prevDocs =>
      prevDocs.map(doc => {
        if (pendingIds.includes(doc.id)) {
          const newHistory = [
            ...(doc.versionHistory || []),
            {
              id: `v-status-${Date.now()}`,
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
              action: `Document ${newStatus}`,
              performedBy: 'bekasijasaiklan@gmail.com',
              details: `Marked status as "${newStatus}" during verification review.`
            }
          ];
          return { ...doc, status: newStatus, versionHistory: newHistory };
        }
        return doc;
      })
    );

    // Filter out the updated IDs from the selection list
    setSelectedDocIds(prev => prev.filter(id => !pendingIds.includes(id)));
  };

  const handleBulkDownload = async () => {
    if (selectedDocIds.length === 0) return;
    setIsBulkDownloading(true);
    try {
      const zip = new JSZip();
      
      // Keep track of added file names to avoid collisions
      const addedNames = new Set<string>();

      for (const id of selectedDocIds) {
        const doc = documents.find(d => d.id === id);
        if (!doc) continue;

        let baseName = doc.name.replace(/\.[^/.]+$/, "");
        // Clean name
        baseName = baseName.replace(/[^a-zA-Z0-9_-]/g, "_");
        if (!baseName) baseName = "document";

        let fileName = doc.name;
        // Make sure it has an extension or doesn't clash
        let count = 1;
        while (addedNames.has(fileName)) {
          const extIndex = doc.name.lastIndexOf('.');
          const ext = extIndex !== -1 ? doc.name.substring(extIndex) : '.pdf';
          fileName = `${baseName}_(${count})${ext}`;
          count++;
        }
        addedNames.add(fileName);

        let hasRawFile = false;

        // 1. Check if the file is stored as a Data URI base64
        if (doc.fileUrl && doc.fileUrl.startsWith('data:')) {
          const commaIndex = doc.fileUrl.indexOf(',');
          if (commaIndex !== -1) {
            const base64Data = doc.fileUrl.substring(commaIndex + 1);
            zip.file(fileName, base64Data, { base64: true });
            hasRawFile = true;
          }
        }

        // 2. Add an audit/metadata text file for each document to provide offline record-keeping
        let metaName = `${baseName}_metadata.txt`;
        let metaCount = 1;
        while (addedNames.has(metaName)) {
          metaName = `${baseName}_metadata_(${metaCount}).txt`;
          metaCount++;
        }
        addedNames.add(metaName);

        const annotationsText = doc.annotations && doc.annotations.length > 0
          ? doc.annotations.map(a => `[${a.timestamp}] ${a.author}: ${a.text}`).join('\n')
          : 'No team annotations recorded.';

        const metadataContent = `========================================================================
AETHERIS SHIPPING COMPLIANCE - OFFLINE COMPLIANCE RECORD
========================================================================
Document Name:   ${doc.name}
Document Type:   ${doc.documentType}
Document ID:     ${doc.id}
Linked AWB/BOL:  ${doc.awbOrBolNumber}
File Size:       ${doc.fileSize}
Upload Date:     ${doc.uploadDate}
Uploaded By:     ${doc.uploadedBy}
Verification:    ${doc.status}

Description / Notes:
--------------------
${doc.notes || 'No notes provided.'}

Team Annotations & Audit Log:
-----------------------------
${annotationsText}

========================================================================
Generated on: ${new Date().toLocaleString()}
Secure Verification Pass URL: ${window.location.origin}${window.location.pathname}?docId=${encodeURIComponent(doc.id)}
========================================================================`;

        zip.file(metaName, metadataContent);

        // If we didn't have a raw data URI, create a placeholder mock file content
        if (!hasRawFile) {
          const extIndex = doc.name.lastIndexOf('.');
          const ext = extIndex !== -1 ? doc.name.substring(extIndex).toLowerCase() : '.pdf';
          if (ext !== '.txt') {
            const mockContent = `%PDF-1.4\n% Mock document content for ${doc.name}.\nSecure verification URL: ${window.location.origin}${window.location.pathname}?docId=${encodeURIComponent(doc.id)}`;
            zip.file(fileName, mockContent);
          }
        }
      }

      // Generate the ZIP file blob
      const content = await zip.generateAsync({ type: 'blob' });
      
      // Trigger download
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `AETHERIS_Shipping_Vault_Archive_${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (err) {
      console.error('Bulk compression failed', err);
      alert('Failed to generate ZIP archive.');
    } finally {
      setIsBulkDownloading(false);
    }
  };

  const toggleSelectDoc = (id: string) => {
    setSelectedDocIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const filteredIds = filteredDocuments.map(d => d.id);
    const allFilteredAreSelected = filteredIds.length > 0 && filteredIds.every(id => selectedDocIds.includes(id));

    if (allFilteredAreSelected) {
      // Deselect all filtered documents
      setSelectedDocIds(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      // Select all filtered documents (keep other previously selected)
      setSelectedDocIds(prev => {
        const union = new Set([...prev, ...filteredIds]);
        return Array.from(union);
      });
    }
  };

  React.useEffect(() => {
    if (selectedDocId) {
      const foundDoc = documents.find(d => d.id === selectedDocId);
      if (foundDoc) {
        setPreviewDoc(foundDoc);
      }
      if (onClearSelectedDocId) {
        onClearSelectedDocId();
      }
    }
  }, [selectedDocId, documents, onClearSelectedDocId]);

  const handleAddAnnotation = (docId: string, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!annotationText.trim()) return;

    const newAnn = {
      id: `ann-${Date.now()}`,
      text: annotationText.trim(),
      author: 'bekasijasaiklan@gmail.com',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    setDocuments(prevDocs => {
      const updated = prevDocs.map(doc => {
        if (doc.id === docId) {
          const newHistory = [
            ...(doc.versionHistory || []),
            {
              id: `v-ann-${Date.now()}`,
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
              action: 'Annotation Added',
              performedBy: 'bekasijasaiklan@gmail.com',
              details: `Added note: "${newAnn.text.substring(0, 60)}${newAnn.text.length > 60 ? '...' : ''}"`
            }
          ];
          return {
            ...doc,
            annotations: [...(doc.annotations || []), newAnn],
            versionHistory: newHistory
          };
        }
        return doc;
      });

      const updatedPreviewDoc = updated.find(d => d.id === docId);
      if (updatedPreviewDoc) {
        setPreviewDoc(updatedPreviewDoc);
      }

      return updated;
    });

    setAnnotationText('');
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) return;

    setIsClassifying(true);
    let assignedFolderId: string | undefined = newDocFolder || undefined;
    let assignedFolderName = '';
    let classificationReason = '';

    const finalDocName = newDocName.endsWith('.pdf') ? newDocName : `${newDocName}.pdf`;

    if (enableAutomatedSorting) {
      try {
        const response = await fetch('/api/ai/classify-document', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            documentName: finalDocName,
            documentType: newDocType,
            notes: newDocNotes,
            existingFolders: folders
          })
        });
        
        if (response.ok) {
          const result = await response.json();
          if (result.createNewFolder && result.newFolder) {
            const newFolderId = `f-auto-${Date.now()}`;
            const folderRecord: CustomFolder = {
              id: newFolderId,
              name: result.newFolder.name,
              category: result.newFolder.category || 'other',
              description: result.newFolder.description || 'AI Auto-categorized folder'
            };
            setFolders(prev => [...prev, folderRecord]);
            assignedFolderId = newFolderId;
            assignedFolderName = result.newFolder.name;
          } else if (result.folderId) {
            assignedFolderId = result.folderId;
            const found = folders.find(f => f.id === result.folderId);
            assignedFolderName = found ? found.name : 'Matched Folder';
          } else if (result.newFolder) {
            // Edge case: classification returned newFolder detail but forgot createNewFolder flag
            const newFolderId = `f-auto-${Date.now()}`;
            const folderRecord: CustomFolder = {
              id: newFolderId,
              name: result.newFolder.name,
              category: result.newFolder.category || 'other',
              description: result.newFolder.description || 'AI Auto-categorized folder'
            };
            setFolders(prev => [...prev, folderRecord]);
            assignedFolderId = newFolderId;
            assignedFolderName = result.newFolder.name;
          }
          classificationReason = result.reasoning || '';
        }
      } catch (err) {
        console.error('Error classifying document with AI', err);
      }
    } else if (newDocFolder) {
      const found = folders.find(f => f.id === newDocFolder);
      if (found) {
        assignedFolderName = found.name;
      }
    }

    const aiAnnotation = classificationReason ? [
      {
        id: `ann-ai-${Date.now()}`,
        text: `🤖 AI Automated Sorting: Categorized in '${assignedFolderName || 'Invoices/Customs/Logistics'}' folder. Reasoning: ${classificationReason}`,
        author: 'AETHERIS AI Agent',
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
      }
    ] : [];

    const initialHistory = [
      {
        id: `v-up-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        action: 'Document Uploaded',
        performedBy: 'Apex Forwarder User',
        details: 'Uploaded to secure digital vault.'
      }
    ];

    if (enableAutomatedSorting && classificationReason) {
      initialHistory.push({
        id: `v-ai-sort-${Date.now() + 1}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        action: 'AI Automated Sorting',
        performedBy: 'AETHERIS AI Agent',
        details: `Categorized into '${assignedFolderName}' folder. Reasoning: ${classificationReason}`
      });
    } else if (assignedFolderName) {
      initialHistory.push({
        id: `v-man-sort-${Date.now() + 1}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        action: 'Folder Assigned',
        performedBy: 'Apex Forwarder User',
        details: `Manually placed in '${assignedFolderName}' folder.`
      });
    }

    const newDocument: ShippingDocument = {
      id: `doc-${Date.now()}`,
      name: finalDocName,
      documentType: newDocType,
      awbOrBolNumber: newDocAwb,
      fileSize: `${(Math.random() * 3 + 0.8).toFixed(1)} MB`,
      uploadDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      uploadedBy: 'Apex Forwarder User',
      status: 'Pending Verification',
      notes: newDocNotes || 'Newly uploaded shipping document.',
      annotations: aiAnnotation,
      folderId: assignedFolderId,
      ocrStatus: 'Processing',
      versionHistory: initialHistory
    };

    setDocuments(prev => [newDocument, ...prev]);
    setIsUploadModalOpen(false);
    setNewDocName('');
    setNewDocNotes('');
    setNewDocFolder('');
    setIsClassifying(false);

    if (classificationReason) {
      setClassificationAlert({
        docName: finalDocName,
        folderName: assignedFolderName || 'Unassigned',
        reasoning: classificationReason
      });
      // Automatically clear after 7 seconds
      setTimeout(() => {
        setClassificationAlert(null);
      }, 7000);
    }

    // Simulate OCR Indexing process taking 3 seconds
    const docId = newDocument.id;
    setTimeout(() => {
      setDocuments(prev => prev.map(doc => {
        if (doc.id === docId) {
          const confidence = parseFloat((94 + Math.random() * 5.5).toFixed(1));
          let generatedSnippet = `OCR DIGITAL EXTRACTED SUMMARY\nDocument Name: ${doc.name}\nDocument Class: ${doc.documentType}\nStatus: Scanned and Parsed successfully\nCompliance Index Ref: SEC-X${Math.floor(Math.random() * 90000 + 10000)}\nDigital Sign: VALID_STAMP`;
          
          const newHistory = [
            ...(doc.versionHistory || []),
            {
              id: `v-ocr-${Date.now()}`,
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
              action: 'OCR Extracted',
              performedBy: 'AI OCR Extraction Engine',
              details: `Scanned text automatically with ${confidence}% confidence.`
            }
          ];

          return {
            ...doc,
            ocrStatus: 'Indexed' as const,
            ocrData: {
              confidence,
              extractedTextSnippet: generatedSnippet,
              indexedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
            },
            versionHistory: newHistory
          };
        }
        return doc;
      }));
    }, 3000);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this shipping document?')) {
      setDocuments(prev => prev.filter(d => d.id !== id));
    }
  };

  const getDocOcrNumericValue = (doc: ShippingDocument, fieldName: string): number => {
    if (!doc.ocrData?.extractedTextSnippet) return 0;
    const snippet = doc.ocrData.extractedTextSnippet;
    const lines = snippet.split('\n');
    for (const line of lines) {
      if (line.toLowerCase().includes(fieldName.toLowerCase())) {
        const parts = line.split(':');
        if (parts.length > 1) {
          const numStr = parts[1].replace(/[^0-9.]/g, '');
          const val = parseFloat(numStr);
          if (!isNaN(val)) return val;
        }
      }
    }
    if (fieldName.toLowerCase().includes('value') && doc.documentType === 'Commercial Invoice') {
      return 142500;
    }
    if (fieldName.toLowerCase().includes('weight') && doc.documentType === 'Packing List') {
      return 3450;
    }
    return 0;
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.awbOrBolNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.uploadedBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.ocrData?.extractedTextSnippet && doc.ocrData.extractedTextSnippet.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesType = selectedTypeFilter === 'All' || doc.documentType === selectedTypeFilter;
    const matchesAwb = selectedAwbFilter === 'All' || doc.awbOrBolNumber === selectedAwbFilter;
    const matchesFolder = selectedFolderId === 'All'
      ? true
      : (selectedFolderId === 'unassigned' ? !doc.folderId : doc.folderId === selectedFolderId);

    // Advanced OCR filters
    let matchesAdvancedOcr = true;
    if (minTotalValue) {
      const minVal = parseFloat(minTotalValue);
      if (!isNaN(minVal)) {
        const docVal = getDocOcrNumericValue(doc, 'Total Value');
        if (docVal < minVal) matchesAdvancedOcr = false;
      }
    }
    if (minGrossWeight) {
      const minWt = parseFloat(minGrossWeight);
      if (!isNaN(minWt)) {
        const docWt = getDocOcrNumericValue(doc, 'Gross Weight');
        if (docWt < minWt) matchesAdvancedOcr = false;
      }
    }
    if (minOcrConfidence) {
      const minConf = parseFloat(minOcrConfidence);
      if (!isNaN(minConf)) {
        const docConf = doc.ocrData?.confidence || 0;
        if (docConf < minConf) matchesAdvancedOcr = false;
      }
    }
    if (ocrQueryKeyword.trim()) {
      const kw = ocrQueryKeyword.trim().toLowerCase();
      const snippet = doc.ocrData?.extractedTextSnippet?.toLowerCase() || '';
      const notes = doc.notes?.toLowerCase() || '';
      if (!snippet.includes(kw) && !notes.includes(kw)) {
        matchesAdvancedOcr = false;
      }
    }

    return matchesSearch && matchesType && matchesAwb && matchesFolder && matchesAdvancedOcr;
  });

  const documentTypes: ShippingDocument['documentType'][] = [
    'Commercial Invoice',
    'Packing List',
    'Certificate of Origin',
    'Bill of Lading / AWB',
    'Customs Declaration',
    'Insurance Certificate',
    'Other'
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-cyan-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-widest">
            <FolderOpen className="w-4 h-4" />
            <span>Secure Compliance & Documentation Repository</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Shipping Document Vault</h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Upload, verify, and manage essential shipping documents (Commercial Invoices, Packing Lists, Certificates of Origin, and AWB/BOL records) linked directly to active shipments.
          </p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-5 py-3 rounded-xl transition-all shadow-lg flex items-center justify-center space-x-2 shrink-0 cursor-pointer border border-cyan-400/30 transform hover:scale-105"
        >
          <Upload className="w-5 h-5" />
          <span>Upload New Document</span>
        </button>
      </div>

      {classificationAlert && (
        <div className="bg-gradient-to-r from-cyan-50 via-sky-50 to-indigo-50 border border-cyan-100 rounded-2xl p-4 flex items-start space-x-3.5 shadow-md animate-fadeIn relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-cyan-200/10 to-transparent pointer-events-none" />
          <div className="w-9 h-9 rounded-xl bg-cyan-600/10 text-cyan-600 flex items-center justify-center border border-cyan-500/20 shrink-0">
            <Sparkles className="w-5 h-5 text-cyan-600 animate-pulse" />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-cyan-800 uppercase tracking-wider flex items-center gap-1">
                AI Automated Sorting Active
              </span>
              <button 
                onClick={() => setClassificationAlert(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-800 font-bold leading-relaxed">
              Successfully sorted <span className="font-mono text-cyan-950 bg-cyan-100/50 px-1 py-0.5 rounded font-medium">{classificationAlert.docName}</span> into custom folder <span className="font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded">📁 {classificationAlert.folderName}</span>
            </p>
            <p className="text-[11px] text-slate-500 italic mt-1 leading-relaxed">
              Reasoning: &ldquo;{classificationAlert.reasoning}&rdquo;
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Folder Sidebar Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FolderOpen className="w-4 h-4 text-cyan-600" />
                <span className="text-xs font-black text-slate-900 uppercase tracking-wider">Custom Folders</span>
              </div>
              <button
                onClick={() => {
                  setEditingFolder(null);
                  setFolderName('');
                  setFolderCategory('project');
                  setFolderDescription('');
                  setIsFolderModalOpen(true);
                }}
                className="p-1.5 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                title="Create New Folder"
              >
                <FolderPlus className="w-4.5 h-4.5 text-cyan-600" />
              </button>
            </div>

            <div className="p-3 space-y-1">
              {/* All Documents */}
              <button
                onClick={() => setSelectedFolderId('All')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                  selectedFolderId === 'All'
                    ? 'bg-cyan-600 text-white shadow-sm font-extrabold'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <FolderOpen className="w-4 h-4" />
                  <span>All Documents</span>
                </div>
                <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                  selectedFolderId === 'All' ? 'bg-cyan-700 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  {documents.length}
                </span>
              </button>

              {/* Unassigned */}
              <button
                onClick={() => setSelectedFolderId('unassigned')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                  selectedFolderId === 'unassigned'
                    ? 'bg-cyan-600 text-white shadow-sm font-extrabold'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Folder className="w-4 h-4" />
                  <span>Unassigned Docs</span>
                </div>
                <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                  selectedFolderId === 'unassigned' ? 'bg-cyan-700 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  {documents.filter(d => !d.folderId).length}
                </span>
              </button>

              <div className="h-px bg-slate-100 my-2" />

              {/* Folder Groups */}
              {(['project', 'year', 'client', 'other'] as const).map(cat => {
                const groupFolders = folders.filter(f => f.category === cat);
                if (groupFolders.length === 0) return null;

                const catLabel = cat === 'project' ? 'Projects' :
                                 cat === 'year' ? 'Shipment Years' :
                                 cat === 'client' ? 'Clients' : 'Other Groups';

                const CatIcon = cat === 'project' ? Briefcase :
                                cat === 'year' ? Calendar :
                                cat === 'client' ? User : Folder;

                return (
                  <div key={cat} className="space-y-1 pt-1.5">
                    <div className="px-3 flex items-center space-x-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                      <CatIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{catLabel}</span>
                    </div>

                    {groupFolders.map(f => {
                      const isSelected = selectedFolderId === f.id;
                      const docCount = documents.filter(d => d.folderId === f.id).length;

                      return (
                        <div
                          key={f.id}
                          className={`group flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            isSelected ? 'bg-amber-500 text-white shadow-xs' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <button
                            onClick={() => setSelectedFolderId(f.id)}
                            className="flex-1 text-left flex flex-col min-w-0 cursor-pointer"
                            title={f.description}
                          >
                            <span className="truncate">{f.name}</span>
                            {f.description && (
                              <span className={`text-[9px] font-normal truncate mt-0.5 ${
                                isSelected ? 'text-amber-100' : 'text-slate-400'
                              }`}>
                                {f.description}
                              </span>
                            )}
                          </button>

                          <div className="flex items-center space-x-1 shrink-0 ml-2">
                            <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                              isSelected ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {docCount}
                            </span>
                            
                            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingFolder(f);
                                  setFolderName(f.name);
                                  setFolderCategory(f.category);
                                  setFolderDescription(f.description || '');
                                  setIsFolderModalOpen(true);
                                }}
                                className={`p-1 rounded-md transition-colors cursor-pointer ${
                                  isSelected ? 'hover:bg-amber-600 text-white' : 'hover:bg-slate-200 text-slate-500'
                                }`}
                                title="Edit Folder"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (window.confirm(`Are you sure you want to delete the folder "${f.name}"? Documents in this folder will not be deleted.`)) {
                                    setDocuments(prev => prev.map(d => d.folderId === f.id ? { ...d, folderId: undefined } : d));
                                    setFolders(prev => prev.filter(item => item.id !== f.id));
                                    if (selectedFolderId === f.id) {
                                      setSelectedFolderId('All');
                                    }
                                  }
                                }}
                                className={`p-1 rounded-md transition-colors cursor-pointer ${
                                  isSelected ? 'hover:bg-amber-600 text-rose-100' : 'hover:bg-rose-50 text-rose-500'
                                }`}
                                title="Delete Folder"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Documents Content Panel */}
        <div className="lg:col-span-3 space-y-6">
          {/* Advanced OCR Search & Metadata Filter Panel */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-cyan-50 text-cyan-600 rounded-xl">
                  <ScanLine className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Advanced OCR Metadata Filter</h3>
                  <p className="text-[11px] text-slate-500">Query indexed extracted text parameters like Total Value, Gross Weight, and Confidence.</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAdvancedOcrFilterOpen(!isAdvancedOcrFilterOpen)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                    isAdvancedOcrFilterOpen || minTotalValue || minGrossWeight || minOcrConfidence || ocrQueryKeyword
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>{isAdvancedOcrFilterOpen ? 'Hide Advanced Filters' : 'Advanced OCR Filters'}</span>
                  {(minTotalValue || minGrossWeight || minOcrConfidence || ocrQueryKeyword) && (
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse ml-1" />
                  )}
                </button>
              </div>
            </div>

            {/* Quick preset chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quick OCR Filters:</span>
              <button
                onClick={() => {
                  setMinTotalValue('10000');
                  setSelectedTypeFilter('Commercial Invoice');
                  setIsAdvancedOcrFilterOpen(true);
                }}
                className="bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-[11px] font-bold px-2.5 py-1 rounded-lg transition-colors border border-cyan-200/60 cursor-pointer flex items-center space-x-1"
              >
                <span>💡 Total Value &gt; $10,000</span>
              </button>
              <button
                onClick={() => {
                  setMinGrossWeight('2000');
                  setSelectedTypeFilter('Packing List');
                  setIsAdvancedOcrFilterOpen(true);
                }}
                className="bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold px-2.5 py-1 rounded-lg transition-colors border border-amber-200/60 cursor-pointer flex items-center space-x-1"
              >
                <span>⚖️ Gross Weight &gt; 2,000 kg</span>
              </button>
              <button
                onClick={() => {
                  setMinOcrConfidence('95');
                  setIsAdvancedOcrFilterOpen(true);
                }}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-lg transition-colors border border-emerald-200/60 cursor-pointer flex items-center space-x-1"
              >
                <span>🛡️ High Confidence (&gt;95%)</span>
              </button>
              {(minTotalValue || minGrossWeight || minOcrConfidence || ocrQueryKeyword || selectedTypeFilter !== 'All' || selectedAwbFilter !== 'All') && (
                <button
                  onClick={() => {
                    setMinTotalValue('');
                    setMinGrossWeight('');
                    setMinOcrConfidence('');
                    setOcrQueryKeyword('');
                    setSelectedTypeFilter('All');
                    setSelectedAwbFilter('All');
                  }}
                  className="text-rose-600 hover:text-rose-700 text-[11px] font-bold px-2.5 py-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer ml-auto"
                >
                  Clear All Filters
                </button>
              )}
            </div>

            {isAdvancedOcrFilterOpen && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-slate-100 animate-fadeIn">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-600 tracking-wider">
                    Min Total Value ($ USD)
                  </label>
                  <input
                    type="number"
                    value={minTotalValue}
                    onChange={(e) => setMinTotalValue(e.target.value)}
                    placeholder="e.g. 10000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-600 tracking-wider">
                    Min Gross Weight (kg)
                  </label>
                  <input
                    type="number"
                    value={minGrossWeight}
                    onChange={(e) => setMinGrossWeight(e.target.value)}
                    placeholder="e.g. 2000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-600 tracking-wider">
                    Min OCR Confidence (%)
                  </label>
                  <input
                    type="number"
                    value={minOcrConfidence}
                    onChange={(e) => setMinOcrConfidence(e.target.value)}
                    placeholder="e.g. 95"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-600 tracking-wider">
                    OCR Snippet / Keyword Search
                  </label>
                  <input
                    type="text"
                    value={ocrQueryKeyword}
                    onChange={(e) => setOcrQueryKeyword(e.target.value)}
                    placeholder="e.g. H.S. Code, Singapore..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Filters & Search Bar */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by document name, AWB/BOL number, or uploader..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-slate-500 shrink-0">Type:</span>
            <select
              value={selectedTypeFilter}
              onChange={(e) => setSelectedTypeFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            >
              <option value="All">All Types ({documents.length})</option>
              {documentTypes.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-slate-500 shrink-0">AWB/BOL:</span>
            <select
              value={selectedAwbFilter}
              onChange={(e) => setSelectedAwbFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            >
              <option value="All">All Shipments</option>
              {Array.from(new Set(documents.map(d => d.awbOrBolNumber))).map(awb => (
                <option key={awb} value={awb}>{awb}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Action Panel */}
      {selectedDocIds.length > 0 && (
        <div className="bg-cyan-50/70 border border-cyan-200/80 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in slide-in-from-top duration-200 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="bg-cyan-600 text-white rounded-xl p-2 shrink-0 shadow-xs">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-black text-slate-900">
                {selectedDocIds.length} Document{selectedDocIds.length > 1 ? 's' : ''} Selected
              </p>
              <p className="text-[10px] text-slate-500 font-bold">
                {selectedPendingDocs.length > 0 ? (
                  <span className="text-cyan-700 font-extrabold">
                    Ready for bulk verification ({selectedPendingDocs.length} pending) and offline compliance record ZIP export.
                  </span>
                ) : (
                  <span>Ready for bulk compilation and offline compliance record ZIP archive export.</span>
                )}
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-start md:justify-end">
            <button
              type="button"
              onClick={() => setSelectedDocIds([])}
              className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold cursor-pointer transition-colors shadow-xs"
            >
              Clear Selection
            </button>

            {/* Bulk Folder Assignment */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-800 shadow-xs">
              <span className="text-slate-400 font-semibold text-[10px] uppercase">Move to:</span>
              <select
                onChange={(e) => {
                  const folderId = e.target.value;
                  if (!folderId) return;
                  setDocuments(prev =>
                    prev.map(doc =>
                      selectedDocIds.includes(doc.id)
                        ? { ...doc, folderId: folderId === 'unassigned' ? undefined : folderId }
                        : doc
                    )
                  );
                  setSelectedDocIds([]);
                  e.target.value = '';
                }}
                defaultValue=""
                className="bg-transparent border-none text-xs font-black text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="" disabled>Select Folder...</option>
                <option value="unassigned">📁 Unassigned</option>
                {folders.map(f => (
                  <option key={f.id} value={f.id}>📁 {f.name}</option>
                ))}
              </select>
            </div>
            
            {selectedPendingDocs.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => handleBulkStatusUpdate('Verified')}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-black flex items-center gap-1.5 shadow-sm border border-emerald-400/20 cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-100" />
                  <span>Approve Pending ({selectedPendingDocs.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkStatusUpdate('Rejected')}
                  className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-black flex items-center gap-1.5 shadow-sm border border-rose-400/20 cursor-pointer transition-colors"
                >
                  <AlertCircle className="w-3.5 h-3.5 text-rose-100" />
                  <span>Reject Pending ({selectedPendingDocs.length})</span>
                </button>
              </>
            )}

            <button
              type="button"
              disabled={isBulkDownloading}
              onClick={handleBulkDownload}
              className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-600/50 text-white rounded-lg text-xs font-black flex items-center justify-center gap-1.5 shadow-sm border border-cyan-400/20 cursor-pointer disabled:cursor-not-allowed transition-all"
            >
              {isBulkDownloading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Compiling ZIP...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Bulk Download Selected (ZIP)</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Documents Grid / Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wider">
                <th className="py-4 px-6 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={filteredDocuments.length > 0 && filteredDocuments.every(d => selectedDocIds.includes(d.id))}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 cursor-pointer"
                    title="Select / Deselect All on current page"
                  />
                </th>
                <th className="py-4 px-6">Document Name</th>
                <th className="py-4 px-6">Category</th>
                <th className="py-4 px-6">Linked AWB / BOL</th>
                <th className="py-4 px-6">Size & Upload</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Signatures</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-800 font-medium">
              {filteredDocuments.map(doc => {
                const isSelected = selectedDocIds.includes(doc.id);
                return (
                  <tr key={doc.id} className={`hover:bg-slate-50/80 transition-colors ${isSelected ? 'bg-cyan-50/20' : ''}`}>
                    <td className="py-4 px-6 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectDoc(doc.id)}
                        className="w-4 h-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 cursor-pointer"
                      />
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-100 shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <button 
                            type="button"
                            onClick={() => handleOpenPreview(doc)}
                            className="font-bold text-slate-900 block hover:text-cyan-600 text-left cursor-pointer transition-colors"
                          >
                            {doc.name}
                          </button>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-slate-400 line-clamp-1">{doc.notes || 'No description provided'}</span>
                            {doc.annotations && doc.annotations.length > 0 && (
                              <span className="inline-flex items-center gap-1 bg-cyan-50 text-cyan-700 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-cyan-100/60 shrink-0">
                                <MessageSquare className="w-3 h-3 text-cyan-600" />
                                {doc.annotations.length} team note{doc.annotations.length > 1 ? 's' : ''}
                              </span>
                            )}

                            {/* Inline Interactive Folder Assign Selector */}
                            <div className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200/50 rounded-md text-[10px] font-extrabold px-1.5 py-0.5 relative cursor-pointer hover:bg-amber-100 transition-colors shrink-0">
                              <Folder className="w-3 h-3 text-amber-600 pointer-events-none" />
                              <select
                                value={doc.folderId || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const targetFolderName = val ? folders.find(f => f.id === val)?.name || 'Custom Folder' : 'Unassigned';
                                  setDocuments(prev => prev.map(d => {
                                    if (d.id === doc.id) {
                                      const newHistory = [
                                        ...(d.versionHistory || []),
                                        {
                                          id: `v-folder-${Date.now()}`,
                                          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
                                          action: 'Folder Assignment Changed',
                                          performedBy: 'bekasijasaiklan@gmail.com',
                                          details: `Moved document to folder: "${targetFolderName}"`
                                        }
                                      ];
                                      return { ...d, folderId: val || undefined, versionHistory: newHistory };
                                    }
                                    return d;
                                  }));
                                }}
                                className="bg-transparent border-none p-0 pr-4 text-[10px] font-black focus:outline-none appearance-none cursor-pointer"
                                title="Click to assign or change folder"
                              >
                                <option value="">📁 Unassigned</option>
                                {folders.map(f => (
                                  <option key={f.id} value={f.id}>📁 {f.name}</option>
                                ))}
                              </select>
                              <span className="absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none text-amber-600">▼</span>
                            </div>

                            {/* OCR Status Visual Indicator */}
                            {doc.ocrStatus === 'Indexed' && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenPreview(doc);
                                }}
                                className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/50 hover:bg-emerald-100 rounded-md text-[10px] font-extrabold px-1.5 py-0.5 cursor-pointer transition-all shrink-0"
                                title="OCR Indexing Completed successfully. Click to view extracted content."
                              >
                                <Cpu className="w-3 h-3 text-emerald-600" />
                                <span>OCR Indexed ({doc.ocrData?.confidence || 98}%)</span>
                              </button>
                            )}
                            {doc.ocrStatus === 'Processing' && (
                              <span
                                className="inline-flex items-center gap-1.5 bg-sky-50 text-sky-800 border border-sky-200/50 rounded-md text-[10px] font-extrabold px-1.5 py-0.5 shrink-0"
                                title="System is currently parsing text with OCR..."
                              >
                                <Cpu className="w-3 h-3 text-sky-600 animate-spin" />
                                <span>OCR Processing...</span>
                              </span>
                            )}
                            {doc.ocrStatus === 'Failed' && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRunOCR(doc.id);
                                }}
                                className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-800 border border-rose-200/50 hover:bg-rose-100 rounded-md text-[10px] font-extrabold px-1.5 py-0.5 cursor-pointer transition-all shrink-0 animate-pulse"
                                title="OCR analysis failed. Click to re-run OCR scan."
                              >
                                <AlertCircle className="w-3 h-3 text-rose-600" />
                                <span>OCR Failed (Retry)</span>
                              </button>
                            )}
                            {!doc.ocrStatus && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRunOCR(doc.id);
                                }}
                                className="inline-flex items-center gap-1.5 bg-slate-50 text-slate-800 border border-slate-200/50 hover:bg-slate-100 rounded-md text-[10px] font-extrabold px-1.5 py-0.5 cursor-pointer transition-all shrink-0"
                                title="Click to queue document for OCR text extraction"
                              >
                                <Cpu className="w-3 h-3 text-slate-500" />
                                <span>Run OCR</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-semibold text-[11px]">
                        {doc.documentType}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-mono bg-cyan-50 text-cyan-800 px-2.5 py-1 rounded-md font-bold text-[11px] border border-cyan-200/60">
                        {doc.awbOrBolNumber}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-slate-700">{doc.fileSize}</div>
                        <div className="text-[10px] text-slate-400">{doc.uploadDate}</div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {doc.status === 'Verified' && (
                        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-[11px] font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified
                        </span>
                      )}
                      {doc.status === 'Pending Verification' && (
                        <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full text-[11px] font-bold">
                          <Clock className="w-3.5 h-3.5 text-amber-600" /> Pending
                        </span>
                      )}
                      {doc.status === 'Rejected' && (
                        <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-full text-[11px] font-bold">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-600" /> Rejected
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      {(() => {
                        const sigs = doc.signatures || [];
                        const signedCount = sigs.filter(s => s.status === 'Signed').length;
                        const pendingCount = sigs.filter(s => s.status === 'Pending').length;
                        const totalCount = sigs.length;

                        if (totalCount === 0) {
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewDoc(doc);
                                setActiveRightTab('signatures');
                                setIsRequestingSignature(true);
                              }}
                              className="text-slate-400 hover:text-cyan-600 font-bold text-[10px] uppercase tracking-wider inline-flex items-center gap-1 px-2 py-1 hover:bg-slate-50 border border-dashed border-slate-200 hover:border-cyan-200 rounded-md transition-colors"
                              title="Request electronic compliance signatures"
                            >
                              <PenTool className="w-3 h-3 text-slate-400" /> Request Sign
                            </button>
                          );
                        }

                        if (signedCount === totalCount) {
                          return (
                            <span 
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewDoc(doc);
                                setActiveRightTab('signatures');
                              }}
                              className="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors" 
                              title="All signatures applied successfully"
                            >
                              <FileCheck className="w-3.5 h-3.5 text-emerald-600" /> Signed ({signedCount}/{totalCount})
                            </span>
                          );
                        }

                        if (pendingCount > 0) {
                          return (
                            <span 
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewDoc(doc);
                                setActiveRightTab('signatures');
                              }}
                              className="inline-flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-all animate-pulse" 
                              title="Pending electronic signature verification"
                            >
                              <Clock className="w-3.5 h-3.5 text-amber-600" /> Pending ({signedCount}/{totalCount})
                            </span>
                          );
                        }

                        return (
                          <span 
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewDoc(doc);
                              setActiveRightTab('signatures');
                            }}
                            className="inline-flex items-center gap-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors"
                          >
                            <PenTool className="w-3.5 h-3.5 text-slate-500" /> Signed ({signedCount}/{totalCount})
                          </span>
                        );
                      })()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleOpenPreview(doc)}
                          className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                          title="Preview Document"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setPreviewDoc(doc)}
                          className="p-2 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 rounded-lg transition-colors cursor-pointer"
                          title="View Secure QR Compliance Pass"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setPreviewDoc(doc)}
                          className="p-2 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 rounded-lg transition-colors cursor-pointer relative"
                          title="Add or View Team Annotations"
                        >
                          <MessageSquare className="w-4 h-4" />
                          {doc.annotations && doc.annotations.length > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-[9px] font-black text-white ring-2 ring-white animate-pulse">
                              {doc.annotations.length}
                            </span>
                          )}
                        </button>
                        <button
                          onClick={() => {
                            // Trigger single file download
                            if (doc.fileUrl && doc.fileUrl.startsWith('data:')) {
                              const link = document.createElement('a');
                              link.href = doc.fileUrl;
                              link.download = doc.name;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            } else {
                              alert(`Downloading secure document: ${doc.name}`);
                            }
                          }}
                          className="p-2 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 rounded-lg transition-colors cursor-pointer"
                          title="Download Document"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                          title="Delete Document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredDocuments.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600">No matching shipping documents found</p>
                    <p className="text-xs text-slate-400 mt-1">Try adjusting your search query or filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      </div> {/* closing lg:col-span-3 */}
    </div> {/* closing grid grid-cols-1 lg:grid-cols-4 */}

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setIsUploadModalOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 flex items-center justify-center font-bold border border-cyan-500/20">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Upload Shipping Document</h3>
                <p className="text-xs text-slate-500">Securely store and link compliance documents to your shipments.</p>
              </div>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Document Name / Title</label>
                <input
                  type="text"
                  required
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  placeholder="e.g. Commercial_Invoice_Shipment_9028.pdf"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Document Category</label>
                  <select
                    value={newDocType}
                    onChange={(e) => setNewDocType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    {documentTypes.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Linked AWB or BOL Number</label>
                  <select
                    value={newDocAwb}
                    onChange={(e) => setNewDocAwb(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                  >
                    {bookings.length > 0 ? (
                      bookings.map(b => (
                        <option key={b.id} value={b.awbOrBolNumber}>
                          {b.awbOrBolNumber} ({b.carrierName})
                        </option>
                      ))
                    ) : (
                      <option value="AWB-176-92837492">AWB-176-92837492 (Emirates)</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Description (Optional)</label>
                <textarea
                  value={newDocNotes}
                  onChange={(e) => setNewDocNotes(e.target.value)}
                  rows={2}
                  placeholder="Enter any specific customs notes, HS codes, or clearance remarks..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-cyan-600 animate-pulse" />
                    <span className="text-xs font-bold text-slate-800">AI Automated Sorting</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableAutomatedSorting}
                      onChange={(e) => setEnableAutomatedSorting(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-600"></div>
                  </label>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Uses AI metadata and semantic analysis to automatically categorize newly uploaded documents into custom folders based on their content, such as <strong className="text-cyan-700 font-black">Invoices</strong>, <strong className="text-cyan-700 font-black">Customs</strong>, or <strong className="text-cyan-700 font-black">Logistics</strong>.
                </p>
                {enableAutomatedSorting && (
                  <div className="flex items-center space-x-1.5 bg-cyan-50/70 border border-cyan-100/50 rounded-xl px-3 py-1.5 text-[10px] font-bold text-cyan-800 animate-pulse">
                    <Cpu className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                    <span>AI auto-classification active on upload</span>
                  </div>
                )}
              </div>

              {!enableAutomatedSorting && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Assign to Custom Folder (Optional)</label>
                  <select
                    value={newDocFolder}
                    onChange={(e) => setNewDocFolder(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">No Folder (Unassigned)</option>
                    {folders.map(f => (
                      <option key={f.id} value={f.id}>📁 {f.name} ({f.category})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer">
                <div className="w-10 h-10 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center mx-auto mb-2 border border-cyan-100">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-800">Drag & drop document file here, or click to browse</p>
                <p className="text-[11px] text-slate-400 mt-1">Supports PDF, PNG, JPG, or TIFF up to 25MB</p>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isClassifying}
                  className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-400 text-white font-bold px-5 py-2 rounded-xl text-xs transition-colors cursor-pointer shadow-sm flex items-center justify-center space-x-1.5"
                >
                  {isClassifying ? (
                    <>
                      <Cpu className="w-3.5 h-3.5 animate-spin text-white" />
                      <span>AI Classifying...</span>
                    </>
                  ) : (
                    <span>Upload & Secure Store</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-slate-200 relative flex flex-col max-h-[90vh]">
            <button
              onClick={() => setPreviewDoc(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4 pr-10">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 flex items-center justify-center font-bold border border-cyan-500/20 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">{previewDoc.name}</h3>
                <div className="flex items-center space-x-2 text-xs text-slate-500">
                  <span className="font-semibold text-cyan-700">{previewDoc.documentType}</span>
                  <span>•</span>
                  <span className="font-mono font-bold text-slate-700">{previewDoc.awbOrBolNumber}</span>
                </div>
              </div>
            </div>

            {previewDoc.ocrStatus === 'Indexed' && (
              <div className="flex border-b border-slate-100 mb-4 pb-0.5 gap-4 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewModalTab('workspace')}
                  className={`pb-2.5 text-xs font-black relative transition-all cursor-pointer flex items-center gap-1.5 ${
                    previewModalTab === 'workspace' 
                      ? 'text-cyan-600 font-extrabold' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span>📄 Standard Workspace & Signatures</span>
                  {previewModalTab === 'workspace' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-600 rounded-full" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewModalTab('ocr-drilldown')}
                  className={`pb-2.5 text-xs font-black relative transition-all cursor-pointer flex items-center gap-1.5 ${
                    previewModalTab === 'ocr-drilldown' 
                      ? 'text-cyan-600 font-extrabold' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                  <span>🔍 OCR Side-by-Side Review</span>
                  <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                    Machine Readable
                  </span>
                  {previewModalTab === 'ocr-drilldown' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-600 rounded-full" />
                  )}
                </button>
              </div>
            )}

            {previewModalTab === 'ocr-drilldown' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 overflow-y-auto min-h-0 my-2 animate-in fade-in duration-200">
                
                {/* Left Panel (Raw simulated document): Columns 5 of 12 */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Raw File Scan (Tactile Source)</span>
                    <span className="text-[10px] font-bold text-slate-400">
                      Hover fields on right to locate OCR regions
                    </span>
                  </div>
                  {renderRawDocumentSim(previewDoc)}
                </div>

                {/* Right Panel (Extracted Machine-Readable Data): Columns 7 of 12 */}
                <div className="lg:col-span-7 flex flex-col h-full bg-slate-50 rounded-xl border border-slate-200 p-5 overflow-y-auto max-h-[600px] min-h-[500px]">
                  
                  {/* Right Sub-Tabs (Interactive Form vs Raw JSON) */}
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4 shrink-0">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setOcrRightSubTab('editor')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          ocrRightSubTab === 'editor'
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        ✏️ Interactive Inspector
                      </button>
                      <button
                        type="button"
                        onClick={() => setOcrRightSubTab('json')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          ocrRightSubTab === 'json'
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {"{ }"} Structured JSON Export
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-slate-400 font-semibold uppercase text-[10px]">AI CONFIDENCE:</span>
                      <span className={`px-2 py-0.5 rounded-full font-black text-[10px] uppercase ${
                        previewDoc.ocrData?.confidence && previewDoc.ocrData.confidence >= 95
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {previewDoc.ocrData?.confidence || 98.4}%
                      </span>
                    </div>
                  </div>

                  {/* Inline Success Banner */}
                  {ocrSuccessMessage && (
                    <div className="mb-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl p-3 text-xs font-bold animate-in fade-in duration-200 flex items-center gap-2 shadow-xs shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{ocrSuccessMessage}</span>
                    </div>
                  )}

                  {/* Content Switcher */}
                  {ocrRightSubTab === 'editor' ? (
                    <div className="flex-1 flex flex-col justify-between space-y-5">
                      
                      {/* Fields Form list */}
                      <div className="space-y-3.5">
                        <p className="text-[11px] text-slate-400 leading-normal">
                          The optical AI has indexed these compliance parameters. Check for structural layout accuracy, make corrections if required, and commit changes to the cryptographic audit trail.
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {Object.entries(ocrForm).map(([key, val]) => (
                            <div 
                              key={key} 
                              onMouseEnter={() => setHoveredOcrField(key)}
                              onMouseLeave={() => setHoveredOcrField(null)}
                              className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs hover:border-cyan-200 hover:shadow-xs transition-all duration-200"
                            >
                              <div className="flex items-center justify-between">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                                  {key}
                                </label>
                                {ocrForm[key] !== ocrFormOriginal[key] && (
                                  <span className="text-[9px] text-amber-600 font-bold bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200/50">
                                    Modified
                                  </span>
                                )}
                              </div>
                              <input
                                type="text"
                                value={val}
                                onFocus={() => setHoveredOcrField(key)}
                                onBlur={() => setHoveredOcrField(null)}
                                onChange={(e) => {
                                  const updatedVal = e.target.value;
                                  setOcrForm(prev => ({ ...prev, [key]: updatedVal }));
                                }}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs text-slate-900 font-semibold focus:bg-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Bottom Audit & Commit Block */}
                      <div className="bg-slate-100 p-4 rounded-xl border border-slate-200/60 space-y-3.5 mt-4 shrink-0">
                        <div className="flex items-start gap-2.5">
                          <ShieldCheck className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <h5 className="text-[11px] font-black text-slate-800 uppercase">Automatic OCR Compliance Guard</h5>
                            <p className="text-[10px] text-slate-400 leading-normal">
                              All metadata modifications are cryptographically signed and archived directly into the document version ledger.
                            </p>
                          </div>
                        </div>

                        {/* Save / Reset controls */}
                        {JSON.stringify(ocrForm) !== JSON.stringify(ocrFormOriginal) && (
                          <div className="flex justify-end gap-2 pt-1.5 border-t border-slate-200 animate-in fade-in slide-in-from-bottom-2 duration-200">
                            <button
                              type="button"
                              onClick={() => setOcrForm({ ...ocrFormOriginal })}
                              className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-lg text-xs font-black cursor-pointer shadow-xs transition-colors"
                            >
                              Reset Changes
                            </button>
                            <button
                              type="button"
                              onClick={handleSaveOcrCorrections}
                              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-black cursor-pointer shadow-sm flex items-center gap-1.5 transition-colors"
                            >
                              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span>Commit & Save Corrections</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <p className="text-[11px] text-slate-400 leading-normal">
                          This structured JSON represents the machine-readable output generated by the AI OCR Parser, ready for immediate system-to-system customs filing and WMS integration:
                        </p>
                        
                        <div className="relative">
                          <pre className="bg-slate-900 text-cyan-400 p-4 rounded-xl font-mono text-[10px] leading-relaxed overflow-x-auto whitespace-pre border border-slate-800 shadow-inner max-h-[350px]">
                            {JSON.stringify({
                              documentId: previewDoc.id,
                              documentType: previewDoc.documentType,
                              linkedShipment: previewDoc.awbOrBolNumber,
                              confidenceScore: previewDoc.ocrData?.confidence || 98.4,
                              indexedTimestamp: previewDoc.ocrData?.indexedAt || previewDoc.uploadDate,
                              structuredData: ocrForm
                            }, null, 2)}
                          </pre>
                          <button
                            type="button"
                            onClick={() => {
                              const jsonStr = JSON.stringify({
                                documentId: previewDoc.id,
                                documentType: previewDoc.documentType,
                                linkedShipment: previewDoc.awbOrBolNumber,
                                confidenceScore: previewDoc.ocrData?.confidence || 98.4,
                                indexedTimestamp: previewDoc.ocrData?.indexedAt || previewDoc.uploadDate,
                                structuredData: ocrForm
                              }, null, 2);
                              navigator.clipboard.writeText(jsonStr)
                                .then(() => {
                                  setOcrSuccessMessage('Structured JSON copied to clipboard.');
                                  setTimeout(() => setOcrSuccessMessage(null), 3000);
                                });
                            }}
                            className="absolute top-3 right-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-2.5 py-1.5 rounded-lg text-[10px] flex items-center gap-1.5 transition-all border border-slate-700 cursor-pointer shadow-xs"
                          >
                            <Link2 className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                            <span>Copy JSON</span>
                          </button>
                        </div>
                      </div>

                      <div className="bg-slate-100 p-4 rounded-xl border border-slate-200/60 flex items-center gap-3 shrink-0">
                        <FolderOpen className="w-5 h-5 text-slate-500 shrink-0" />
                        <div>
                          <strong className="text-slate-800 text-[11px] font-black uppercase block">EDI-Ready Schema Output</strong>
                          <span className="text-[10px] text-slate-400 block mt-0.5 leading-normal">
                            Conforms directly to UN/EDIFACT cargo manifest protocols. Can be ingested into custom ERP platforms immediately.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            ) : (
              /* Split Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 overflow-y-auto min-h-0 my-2">
              
              {/* Left Column: Secure digital vault preview & file metadata */}
              <div className="flex flex-col h-full space-y-4">
                <div className="flex-1 bg-slate-900 text-slate-200 rounded-xl p-5 font-mono text-[11px] overflow-y-auto space-y-4 border border-slate-800 shadow-inner">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-slate-400">
                    <span>SECURE DIGITAL VAULT PREVIEW</span>
                    <span className="bg-slate-800 px-2 py-0.5 rounded text-[9px] text-slate-300 font-bold">
                      STATUS: {previewDoc.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="space-y-2 py-2">
                    <div className="text-cyan-400 font-bold uppercase text-[10px] tracking-widest">// DOCUMENT METADATA RECORD</div>
                    <div><strong>File Identifier:</strong> {previewDoc.id}</div>
                    <div><strong>Uploaded By:</strong> {previewDoc.uploadedBy}</div>
                    <div><strong>Upload Date:</strong> {previewDoc.uploadDate}</div>
                    <div><strong>File Size:</strong> {previewDoc.fileSize}</div>
                    <div><strong>Compliance Notes:</strong> {previewDoc.notes || 'N/A'}</div>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80 space-y-2">
                    <div className="text-emerald-400 font-bold text-[10px] flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" /> Cryptographic Signatures Verified
                    </div>
                    <p className="text-slate-400 text-[10px] leading-relaxed">
                      This document has been cryptographically secured and verified for international trade compliance between origin hub and destination customs authority.
                    </p>
                  </div>
                </div>

                {/* OCR Text Index & Extraction Details Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3 shrink-0">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5 text-slate-800">
                      <Cpu className="w-4 h-4 text-cyan-600" />
                      <span className="font-extrabold text-[11px] uppercase tracking-wider">AI OCR Extraction Engine</span>
                    </div>
                    {previewDoc.ocrStatus === 'Indexed' && (
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/50 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Indexed successfully
                      </span>
                    )}
                    {previewDoc.ocrStatus === 'Processing' && (
                      <span className="bg-blue-50 text-blue-700 border border-blue-200/50 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                        Scanning document...
                      </span>
                    )}
                    {previewDoc.ocrStatus === 'Failed' && (
                      <span className="bg-rose-50 text-rose-700 border border-rose-200/50 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Extraction failed
                      </span>
                    )}
                    {!previewDoc.ocrStatus && (
                      <span className="bg-slate-50 text-slate-600 border border-slate-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Not Processed
                      </span>
                    )}
                  </div>

                  {previewDoc.ocrStatus === 'Indexed' && previewDoc.ocrData ? (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 gap-4 text-[11px] text-slate-500 font-medium">
                        <div>
                          <span className="block text-slate-400 text-[10px] uppercase">Confidence Rating</span>
                          <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            {previewDoc.ocrData.confidence}% (Excellent)
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-400 text-[10px] uppercase">Indexed Timestamp</span>
                          <span className="font-mono text-slate-800 mt-0.5 block">{previewDoc.ocrData.indexedAt}</span>
                        </div>
                      </div>

                      <div>
                        <span className="block text-slate-400 text-[10px] uppercase mb-1">Parsed Text Snippets</span>
                        <div className="bg-slate-950 text-slate-200 rounded-lg p-3 font-mono text-[10px] leading-relaxed overflow-x-auto whitespace-pre-wrap border border-slate-800 max-h-[120px]">
                          {previewDoc.ocrData.extractedTextSnippet}
                        </div>
                      </div>
                    </div>
                  ) : previewDoc.ocrStatus === 'Processing' ? (
                    <div className="py-4 text-center space-y-2.5">
                      <div className="w-8 h-8 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <div>
                        <p className="text-xs font-bold text-slate-700">Analyzing Document Layout</p>
                        <p className="text-[10px] text-slate-400">Performing optical character recognition & indexing key terms...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 text-center space-y-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      <div className="text-slate-400">
                        <ScanLine className="w-8 h-8 mx-auto stroke-1.5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700">
                          {previewDoc.ocrStatus === 'Failed' ? 'OCR Engine Interrupted' : 'No OCR Extracted Text Available'}
                        </p>
                        <p className="text-[10px] text-slate-400 max-w-xs mx-auto px-4 mt-0.5">
                          {previewDoc.ocrStatus === 'Failed' 
                            ? 'The system was unable to parse this scan clearly. Ensure the document is high-contrast and retry.'
                            : 'This document is currently unindexed. To enable compliance keywords search and verify metadata, run OCR indexing.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRunOCR(previewDoc.id)}
                        className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-[10px] font-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                      >
                        <Cpu className="w-3.5 h-3.5" />
                        <span>Run OCR Indexing Scan</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Secure QR Compliance Pass Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4 shadow-sm shrink-0">
                  <DocQRCode docId={previewDoc.id} size={110} />
                  <div className="flex-1 space-y-2 text-center sm:text-left min-w-0">
                    <div>
                      <div className="flex items-center justify-center sm:justify-start space-x-1.5 text-cyan-700 font-black text-[10px] uppercase tracking-wider">
                        <QrCode className="w-3.5 h-3.5 text-cyan-600" />
                        <span>Secure Compliance QR Pass</span>
                      </div>
                      <h4 className="text-slate-900 font-black text-xs mt-0.5">Port Authority & Customs Gate Pass</h4>
                    </div>
                    <p className="text-slate-500 text-[10px] leading-relaxed font-medium">
                      Scanners are securely directed to this compliance pass. Mount this code onto airway bills or ocean manifests.
                    </p>
                    
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const secureUrl = `${window.location.origin}${window.location.pathname}?docId=${encodeURIComponent(previewDoc.id)}`;
                          navigator.clipboard.writeText(secureUrl)
                            .then(() => {
                              setCopiedId(previewDoc.id);
                              setTimeout(() => setCopiedId(null), 2000);
                            });
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                          copiedId === previewDoc.id
                            ? 'bg-emerald-500 text-white border border-emerald-500'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-xs'
                        }`}
                      >
                        {copiedId === previewDoc.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 animate-in zoom-in duration-100" />
                            <span>Link Copied</span>
                          </>
                        ) : (
                          <>
                            <Link2 className="w-3.5 h-3.5" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const secureUrl = `${window.location.origin}${window.location.pathname}?docId=${encodeURIComponent(previewDoc.id)}`;
                            const dataUrl = await QRCode.toDataURL(secureUrl, { width: 400, margin: 2 });
                            const link = document.createElement('a');
                            link.href = dataUrl;
                            link.download = `${previewDoc.name.replace(/\.[^/.]+$/, "")}_compliance_qr.png`;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          } catch (err) {
                            console.error('Failed to download QR code', err);
                          }
                        }}
                        className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-2.5 py-1.5 rounded-lg text-[10px] flex items-center gap-1 transition-all cursor-pointer shadow-xs border border-cyan-400/20"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download QR</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Team Annotations & Signatures tabbed container */}
              <div className="flex flex-col h-full bg-slate-50 rounded-xl border border-slate-200/80 p-4">
                {/* Tab Selector */}
                <div className="flex border-b border-slate-200 pb-2.5 mb-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveRightTab('annotations')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-black rounded-lg transition-all cursor-pointer ${
                      activeRightTab === 'annotations'
                        ? 'bg-cyan-600 text-white shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Annotations ({previewDoc.annotations?.length || 0})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRightTab('signatures');
                      setIsRequestingSignature(false);
                      setIsSigningDoc(false);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-black rounded-lg transition-all cursor-pointer ${
                      activeRightTab === 'signatures'
                        ? 'bg-cyan-600 text-white shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    <span>Signatures ({(previewDoc.signatures || []).length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRightTab('history');
                      setIsRequestingSignature(false);
                      setIsSigningDoc(false);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-black rounded-lg transition-all cursor-pointer ${
                      activeRightTab === 'history'
                        ? 'bg-cyan-600 text-white shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>History ({previewDoc.versionHistory?.length || 0})</span>
                  </button>
                </div>

                {activeRightTab === 'annotations' && (
                  <div className="flex flex-col flex-1 min-h-0">
                    {/* List of annotations */}
                    <div className="flex-1 overflow-y-auto space-y-3 min-h-[180px] max-h-[300px] pr-1">
                      {previewDoc.annotations && previewDoc.annotations.length > 0 ? (
                        previewDoc.annotations.map((ann) => {
                          const isCurrentUser = ann.author.includes('bekasijasaiklan');
                          const initials = ann.author.substring(0, 2).toUpperCase();
                          return (
                            <div key={ann.id} className="bg-white p-3 rounded-xl border border-slate-200/60 shadow-xs space-y-1">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black text-white shrink-0 ${
                                    isCurrentUser ? 'bg-cyan-600' : 'bg-slate-600'
                                  }`}>
                                    {initials}
                                  </div>
                                  <span className="font-bold text-[11px] text-slate-900 truncate max-w-[150px]">
                                    {isCurrentUser ? 'You' : ann.author}
                                  </span>
                                </div>
                                <span className="text-[9px] text-slate-400 font-mono font-medium">{ann.timestamp}</span>
                              </div>
                              <p className="text-slate-600 text-[11px] leading-relaxed font-medium pl-7 break-words">
                                {ann.text}
                              </p>
                            </div>
                          );
                        })
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full py-8 text-center text-slate-400 space-y-2">
                          <MessageSquare className="w-8 h-8 text-slate-300" />
                          <div>
                            <p className="font-bold text-slate-600 text-xs">No team annotations yet</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">Attach text notes or customs remarks below.</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Add Annotation Form */}
                    <form
                      onSubmit={(e) => handleAddAnnotation(previewDoc.id, e)}
                      className="mt-3 pt-3 border-t border-slate-200"
                    >
                      <label htmlFor="annotationInput" className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">
                        Add Team Annotation
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="annotationInput"
                          type="text"
                          required
                          value={annotationText}
                          onChange={(e) => setAnnotationText(e.target.value)}
                          placeholder="Type a compliance remark or note..."
                          className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                        />
                        <button
                          type="submit"
                          className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-3 py-2 rounded-xl transition-colors cursor-pointer shrink-0 flex items-center justify-center shadow-sm"
                          title="Post Annotation"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {activeRightTab === 'signatures' && (
                  <div className="flex flex-col flex-1 min-h-0 space-y-3">
                    {isRequestingSignature ? (
                      <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs space-y-3 animate-in slide-in-from-bottom duration-200">
                        <div className="flex items-center gap-1.5 text-slate-800 border-b border-slate-100 pb-2">
                          <PenTool className="w-4 h-4 text-cyan-600" />
                          <span className="font-extrabold text-[11px] uppercase tracking-wider">Request Signature Path</span>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Signer Full Name</label>
                            <input
                              type="text"
                              required
                              value={requestSignerName}
                              onChange={(e) => setRequestSignerName(e.target.value)}
                              placeholder="e.g. Captain Jean-Luc"
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Signer Email Address</label>
                            <input
                              type="email"
                              required
                              value={requestSignerEmail}
                              onChange={(e) => setRequestSignerEmail(e.target.value)}
                              placeholder="e.g. jl.picard@enterprise.org"
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                            />
                          </div>
                          <div className="flex justify-end gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => setIsRequestingSignature(false)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRequestSignature(previewDoc.id, requestSignerName, requestSignerEmail)}
                              className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-black transition-colors shadow-sm cursor-pointer"
                            >
                              Submit Request
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : isSigningDoc ? (
                      <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs space-y-3 animate-in slide-in-from-bottom duration-200">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <div className="flex items-center gap-1.5 text-slate-800">
                            <ShieldCheck className="w-4 h-4 text-cyan-600" />
                            <span className="font-extrabold text-[11px] uppercase tracking-wider">
                              {activeRequestToSign 
                                ? `Sign as ${previewDoc.signatures?.find(s => s.id === activeRequestToSign)?.signerName}`
                                : 'Apply Digital Signature'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsSigningDoc(false);
                              setActiveRequestToSign(null);
                            }}
                            className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Signature Method Tabs */}
                        <div className="flex border-b border-slate-100 pb-2 gap-1">
                          {(['type', 'draw', 'digital'] as const).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setSignatureMode(mode)}
                              className={`flex-1 text-center py-1 text-[10px] font-bold rounded-md transition-colors capitalize cursor-pointer ${
                                signatureMode === mode
                                  ? 'bg-cyan-50 text-cyan-700 border border-cyan-200/40'
                                  : 'hover:bg-slate-50 text-slate-500'
                              }`}
                            >
                              {mode === 'type' ? 'Type Font' : mode === 'draw' ? 'Draw Board' : 'Digital ID'}
                            </button>
                          ))}
                        </div>

                        {signatureMode === 'draw' && (
                          <div className="animate-in fade-in duration-100">
                            <SignaturePad
                              onSave={(dataUrl) => {
                                const signer = activeRequestToSign 
                                  ? previewDoc.signatures?.find(s => s.id === activeRequestToSign)
                                  : null;
                                handleApplySignature(
                                  previewDoc.id, 
                                  dataUrl, 
                                  'Draw', 
                                  signer?.signerName, 
                                  signer?.signerEmail
                                );
                              }}
                              onCancel={() => {
                                setIsSigningDoc(false);
                                setActiveRequestToSign(null);
                              }}
                            />
                          </div>
                        )}

                        {signatureMode === 'type' && (
                          <div className="space-y-3 animate-in fade-in duration-100">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Enter Signature Name</label>
                              <input
                                type="text"
                                value={typedSigName}
                                onChange={(e) => setTypedSigName(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                              />
                            </div>

                            {/* Presets Grid */}
                            <div className="grid grid-cols-1 gap-2.5">
                              {[
                                'font-serif italic text-lg tracking-wider text-slate-800',
                                'font-mono italic text-sm text-slate-800 font-extrabold tracking-widest',
                                'font-sans italic text-base text-cyan-800 font-bold underline decoration-slate-300'
                              ].map((fontStyle, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => setSelectedSigFont(i)}
                                  className={`p-3 rounded-lg border text-left bg-slate-50 hover:bg-slate-100/50 transition-all cursor-pointer ${
                                    selectedSigFont === i ? 'border-cyan-500 bg-white shadow-xs' : 'border-slate-200'
                                  }`}
                                >
                                  <div className="text-[9px] text-slate-400 font-bold mb-1">Style Preset {i+1}</div>
                                  <div className={fontStyle}>{typedSigName || 'Your Signature'}</div>
                                </button>
                              ))}
                            </div>

                            <div className="flex justify-end gap-1.5 pt-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsSigningDoc(false);
                                  setActiveRequestToSign(null);
                                }}
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md font-bold text-[11px] transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const signer = activeRequestToSign 
                                    ? previewDoc.signatures?.find(s => s.id === activeRequestToSign)
                                    : null;
                                  handleApplySignature(
                                    previewDoc.id,
                                    typedSigName,
                                    'Type',
                                    signer?.signerName || typedSigName,
                                    signer?.signerEmail
                                  );
                                }}
                                className="px-3.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-md font-black text-[11px] transition-colors cursor-pointer shadow-xs"
                              >
                                Apply Typed Signature
                              </button>
                            </div>
                          </div>
                        )}

                        {signatureMode === 'digital' && (
                          <div className="space-y-3 animate-in fade-in duration-100">
                            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 font-mono text-[10px] text-slate-200 space-y-1.5 leading-relaxed relative overflow-hidden">
                              <div className="absolute right-2 top-2 text-slate-850">
                                <Fingerprint className="w-12 h-12 stroke-1 text-slate-800/60" />
                              </div>
                              <div className="text-cyan-400 font-bold uppercase tracking-widest text-[9px] border-b border-slate-800 pb-1 mb-2 flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Compliant Cryptographic ID Pass
                              </div>
                              <div><strong>Signer ID:</strong> {activeRequestToSign ? (previewDoc.signatures?.find(s => s.id === activeRequestToSign)?.signerName) : 'bekasijasaiklan'}</div>
                              <div><strong>IP Address:</strong> 172.56.29.104 (Verified Port Ingress)</div>
                              <div><strong>User Email:</strong> {activeRequestToSign ? (previewDoc.signatures?.find(s => s.id === activeRequestToSign)?.signerEmail) : 'bekasijasaiklan@gmail.com'}</div>
                              <div><strong>Timestamp:</strong> {new Date().toISOString().replace('T', ' ').substring(0, 16)} UTC</div>
                              <div><strong>Audit Sign:</strong> SHA256-D78A...9F21-OK</div>
                            </div>

                            <p className="text-[10px] text-slate-400 leading-normal">
                              Applying a one-click digital stamp embeds secure system audit details into the shipping document compliance logs.
                            </p>

                            <div className="flex justify-end gap-1.5 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsSigningDoc(false);
                                  setActiveRequestToSign(null);
                                }}
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md font-bold text-[11px] transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const signer = activeRequestToSign 
                                    ? previewDoc.signatures?.find(s => s.id === activeRequestToSign)
                                    : null;
                                  const stampText = `Stamped: SEC-ID-${Math.floor(Math.random() * 90000 + 10000)} / ${signer?.signerName || 'bekasijasaiklan'} / IP: 172.56.29.104 / ${new Date().toISOString().substring(0, 10)}`;
                                  handleApplySignature(
                                    previewDoc.id,
                                    stampText,
                                    'Digital ID',
                                    signer?.signerName || 'bekasijasaiklan',
                                    signer?.signerEmail
                                  );
                                }}
                                className="px-3.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-md font-black text-[11px] transition-colors cursor-pointer shadow-xs"
                              >
                                Apply Security ID Stamp
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col flex-1 min-h-0">
                        {/* Signature Progress Status */}
                        {(() => {
                          const sigs = previewDoc.signatures || [];
                          const signedCount = sigs.filter(s => s.status === 'Signed').length;
                          const totalCount = sigs.length;

                          if (totalCount > 0) {
                            return (
                              <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs mb-3 space-y-1.5 shrink-0">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="font-bold text-slate-600 uppercase tracking-wider">Audit Progress</span>
                                  <span className="font-mono font-bold text-cyan-600">
                                    {signedCount} of {totalCount} signed
                                  </span>
                                </div>
                                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                  <div 
                                    className="bg-cyan-500 h-full transition-all duration-300"
                                    style={{ width: `${(signedCount / totalCount) * 100}%` }}
                                  />
                                </div>
                              </div>
                            );
                          }
                          return null;
                        })()}

                        {/* List of signatures and requests */}
                        <div className="flex-1 overflow-y-auto space-y-3 min-h-[160px] max-h-[280px] pr-1">
                          {previewDoc.signatures && previewDoc.signatures.length > 0 ? (
                            previewDoc.signatures.map((sig) => {
                              return (
                                <div key={sig.id} className="bg-white p-3 rounded-xl border border-slate-200/60 shadow-xs space-y-2">
                                  <div className="flex items-start justify-between">
                                    <div className="min-w-0">
                                      <p className="font-black text-slate-800 text-[11px] truncate">{sig.signerName}</p>
                                      <p className="text-slate-400 text-[10px] truncate">{sig.signerEmail}</p>
                                    </div>
                                    <div>
                                      {sig.status === 'Signed' && (
                                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/50 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                                          Signed
                                        </span>
                                      )}
                                      {sig.status === 'Pending' && (
                                        <span className="bg-amber-50 text-amber-700 border border-amber-200/50 text-[9px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                                          Awaiting Sign
                                        </span>
                                      )}
                                      {sig.status === 'Declined' && (
                                        <span className="bg-rose-50 text-rose-700 border border-rose-200/50 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                                          Declined
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {sig.status === 'Signed' && (
                                    <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                                      {sig.signatureType === 'Draw' ? (
                                        <div className="flex items-center gap-2">
                                          <span className="text-[9px] text-slate-400 font-semibold shrink-0 uppercase">Draw Sign:</span>
                                          <img src={sig.signatureData} alt="drawn signature" className="max-h-8 object-contain bg-white rounded border border-slate-200 px-1.5 py-0.5" referrerPolicy="no-referrer" />
                                        </div>
                                      ) : sig.signatureType === 'Type' ? (
                                        <div className="flex items-center justify-between">
                                          <span className="text-[9px] text-slate-400 font-semibold uppercase">Type Sign:</span>
                                          <span className="font-serif italic font-black text-slate-800 text-sm tracking-wider px-2">
                                            {sig.signatureData}
                                          </span>
                                        </div>
                                      ) : (
                                        <div className="text-[9px] text-emerald-700 font-semibold font-mono truncate leading-normal flex items-center gap-1.5">
                                          <Fingerprint className="w-4 h-4 text-emerald-600 shrink-0" />
                                          <span className="truncate">{sig.signatureData}</span>
                                        </div>
                                      )}
                                      <div className="text-[9px] text-slate-400 font-mono text-right mt-1">Verified on {sig.signedAt}</div>
                                    </div>
                                  )}

                                  {sig.status === 'Declined' && (
                                    <div className="bg-rose-50/50 rounded-lg p-2 border border-rose-100 text-[10px] text-rose-800">
                                      <span className="font-bold">Reason:</span> {sig.declinedReason || 'No reason provided'}
                                      <div className="text-[9px] text-slate-400 font-mono text-right mt-1">{sig.signedAt}</div>
                                    </div>
                                  )}

                                  {sig.status === 'Pending' && (
                                    <div className="flex items-center justify-between bg-slate-50 rounded-lg p-2 border border-slate-100">
                                      <span className="text-[10px] text-slate-400 font-mono">Sent {sig.requestedAt}</span>
                                      <div className="flex gap-1">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const reason = prompt('Enter a brief reason for declining:');
                                            if (reason !== null) {
                                              handleDeclineSignature(previewDoc.id, sig.id, reason || 'Declined by reviewer');
                                            }
                                          }}
                                          className="bg-white hover:bg-rose-50 hover:text-rose-700 text-slate-500 border border-slate-200 hover:border-rose-200 rounded px-2 py-1 text-[10px] font-bold transition-all cursor-pointer"
                                        >
                                          Decline
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setActiveRequestToSign(sig.id);
                                            setTypedSigName(sig.signerName);
                                            setIsSigningDoc(true);
                                          }}
                                          className="bg-cyan-600 hover:bg-cyan-500 text-white rounded px-2.5 py-1 text-[10px] font-black transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
                                        >
                                          <PenTool className="w-3 h-3" /> Sign Now
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          ) : (
                            <div className="flex flex-col items-center justify-center h-full py-8 text-center text-slate-400 space-y-2">
                              <PenTool className="w-8 h-8 text-slate-300 stroke-1.5" />
                              <div className="max-w-[200px]">
                                <p className="font-bold text-slate-600 text-xs">No signatures requested</p>
                                <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
                                  Securely request electronic signatures from custom partners or stamp this file directly.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Signatures Actions Footer */}
                        <div className="flex gap-2 pt-3 border-t border-slate-200">
                          <button
                            type="button"
                            onClick={() => setIsRequestingSignature(true)}
                            className="flex-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-xs py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-slate-500" />
                            <span>Request Sign</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveRequestToSign(null);
                              setTypedSigName('bekasijasaiklan');
                              setIsSigningDoc(true);
                            }}
                            className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white shadow-xs py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-cyan-500/25"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Sign Document</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeRightTab === 'history' && (
                  <div className="flex flex-col flex-1 min-h-0">
                    <div className="flex items-center gap-1.5 bg-slate-100/80 px-3 py-2 rounded-xl border border-slate-200/40 text-[11px] text-slate-600 mb-3 font-semibold shrink-0">
                      <History className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                      <span>Compliant digital timeline logs & version audit.</span>
                    </div>

                    {/* Timeline List */}
                    <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-[220px] max-h-[360px] relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200/80">
                      {previewDoc.versionHistory && previewDoc.versionHistory.length > 0 ? (
                        previewDoc.versionHistory.map((item) => {
                          const act = item.action.toLowerCase();
                          let isStatusChange = act.includes('verified') || act.includes('rejected') || act.includes('document');
                          let isOcr = act.includes('ocr');
                          let isSign = act.includes('sign');
                          let isUpload = act.includes('upload');
                          let isSort = act.includes('sort') || act.includes('folder');

                          let dotBg = 'bg-cyan-100 text-cyan-700 ring-4 ring-cyan-50';
                          if (isStatusChange) {
                            dotBg = act.includes('verified') || act.includes('approve')
                              ? 'bg-emerald-100 text-emerald-700 ring-4 ring-emerald-50'
                              : 'bg-rose-100 text-rose-700 ring-4 ring-rose-50';
                          } else if (isOcr) {
                            dotBg = 'bg-indigo-100 text-indigo-700 ring-4 ring-indigo-50';
                          } else if (isSign) {
                            dotBg = act.includes('decline')
                              ? 'bg-rose-100 text-rose-700 ring-4 ring-rose-50'
                              : 'bg-amber-100 text-amber-700 ring-4 ring-amber-50';
                          } else if (isUpload) {
                            dotBg = 'bg-teal-100 text-teal-700 ring-4 ring-teal-50';
                          } else if (isSort) {
                            dotBg = 'bg-amber-100 text-amber-800 ring-4 ring-amber-50';
                          }

                          return (
                            <div key={item.id} className="relative pl-10 flex gap-3 select-none">
                              {/* Timeline indicator node */}
                              <div className={`absolute left-2.5 top-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${dotBg}`}>
                                <div className="w-1.5 h-1.5 rounded-full bg-current" />
                              </div>

                              <div className="flex-1 space-y-0.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-extrabold text-slate-800 text-[11px] uppercase tracking-wide">
                                    {item.action}
                                  </span>
                                  <span className="text-[9px] text-slate-400 font-mono font-medium shrink-0">
                                    {item.timestamp}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-500 font-medium leading-relaxed">
                                  {item.details}
                                </div>
                                <div className="text-[9px] font-bold text-slate-400 flex items-center gap-1 pt-0.5">
                                  <span>By:</span>
                                  <span className="text-slate-500 truncate max-w-[160px]">{item.performedBy}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full py-8 text-center text-slate-400 space-y-2">
                          <History className="w-8 h-8 text-slate-300 stroke-1.5 animate-pulse" />
                          <div className="max-w-[200px]">
                            <p className="font-bold text-slate-600 text-xs">No modification history</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
                              No modification or compliance verification actions are logged yet.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

            </div>)}

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2">
              <span className="text-[10px] text-slate-400 font-semibold">Uploaded by {previewDoc.uploadedBy} on {previewDoc.uploadDate}</span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => alert(`Downloading ${previewDoc.name}`)}
                  className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Folder Modal */}
      {isFolderModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setIsFolderModalOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold border border-amber-500/20">
                <FolderPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingFolder ? 'Edit Custom Folder' : 'Create Custom Folder'}
                </h3>
                <p className="text-xs text-slate-500">Group compliance documents by project, year, or client.</p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!folderName.trim()) return;

                if (editingFolder) {
                  // Edit mode
                  setFolders(prev => prev.map(f => f.id === editingFolder.id ? {
                    ...f,
                    name: folderName.trim(),
                    category: folderCategory,
                    description: folderDescription.trim() || undefined
                  } : f));
                } else {
                  // Create mode
                  const newFolder: CustomFolder = {
                    id: `f-${Date.now()}`,
                    name: folderName.trim(),
                    category: folderCategory,
                    description: folderDescription.trim() || undefined
                  };
                  setFolders(prev => [...prev, newFolder]);
                  // Auto select newly created folder
                  setSelectedFolderId(newFolder.id);
                }

                setIsFolderModalOpen(false);
                setFolderName('');
                setFolderCategory('project');
                setFolderDescription('');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Folder Name / Title</label>
                <input
                  type="text"
                  required
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="e.g. Q3 Electronics Import, FY 2026, Apple Inc"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Grouping Category</label>
                <select
                  value={folderCategory}
                  onChange={(e) => setFolderCategory(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="project">📁 Project</option>
                  <option value="year">📅 Shipment Year</option>
                  <option value="client">👥 Client</option>
                  <option value="other">📂 General / Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description (Optional)</label>
                <textarea
                  value={folderDescription}
                  onChange={(e) => setFolderDescription(e.target.value)}
                  rows={2}
                  placeholder="Describe the purpose of this custom folder..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFolderModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
                >
                  {editingFolder ? 'Save Changes' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
