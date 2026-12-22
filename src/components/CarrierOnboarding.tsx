import React, { useState } from 'react';
import { Upload, CheckCircle2, AlertCircle, Briefcase, FileText } from 'lucide-react';
import { CarrierVettingRequest, ShippingDocument } from '../types';

interface CarrierOnboardingProps {
  onAddDocument: (doc: ShippingDocument) => void;
  onAddCarrierRequest: (req: CarrierVettingRequest) => void;
}

export const CarrierOnboarding: React.FC<CarrierOnboardingProps> = ({ onAddDocument, onAddCarrierRequest }) => {
  const [carrierName, setCarrierName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!carrierName || !contactEmail) return;

    const docId = `doc-${Date.now()}`;
    const requestId = `req-${Date.now()}`;

    // Create a mock shipping document for the insurance
    const newDoc: ShippingDocument = {
      id: docId,
      name: file ? file.name : 'Insurance_Certificate.pdf',
      documentType: 'Insurance Certificate',
      awbOrBolNumber: 'N/A',
      fileSize: file ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : '1.0 MB',
      uploadDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      uploadedBy: 'bekasijasaiklan@gmail.com',
      status: 'Pending Verification',
      notes: `Insurance document for ${carrierName}`,
    };

    const newRequest: CarrierVettingRequest = {
      id: requestId,
      carrierName,
      contactEmail,
      insuranceDocumentId: docId,
      status: 'Pending',
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };

    onAddDocument(newDoc);
    onAddCarrierRequest(newRequest);
    setCarrierName('');
    setContactEmail('');
    setFile(null);
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">Carrier Vetting & Onboarding</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Carrier Company Name</label>
          <input
            type="text"
            value={carrierName}
            onChange={(e) => setCarrierName(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Contact Email</label>
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Insurance Document</label>
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center cursor-pointer hover:border-cyan-500 transition-colors">
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm text-slate-500">Drag & Drop or Click to upload</p>
            <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="hidden" id="fileUpload" />
            <label htmlFor="fileUpload" className="cursor-pointer text-cyan-600 font-bold text-sm">Browse Files</label>
          </div>
          {file && <p className="text-xs text-emerald-600 mt-2 flex items-center"><FileText className="w-3 h-3 mr-1"/> {file.name}</p>}
        </div>
        <button type="submit" className="w-full bg-cyan-600 text-white font-bold py-3 rounded-xl hover:bg-cyan-700 transition-colors">
          Submit Vetting Request
        </button>
      </form>
    </div>
  );
};
