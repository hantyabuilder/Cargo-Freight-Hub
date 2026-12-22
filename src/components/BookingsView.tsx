import React, { useState, useEffect } from 'react';
import { EBooking } from '../types';
import { Plane, Ship, FileText, CheckCircle2, Clock, Trash2, Download, Eye, ExternalLink, ArrowRight, CheckSquare, Square, XCircle, Search } from 'lucide-react';

interface BookingsViewProps {
  bookings: EBooking[];
  onDeleteBooking: (id: string) => void;
  onBulkDelete?: (ids: string[]) => void;
  onBulkStatus?: (ids: string[], status: string) => void;
  setActiveTab: (tab: string) => void;
  selectedCarrierFilter?: string | null;
  onClearCarrierFilter?: () => void;
}

export const BookingsView: React.FC<BookingsViewProps> = ({
  bookings,
  onDeleteBooking,
  onBulkDelete,
  onBulkStatus,
  setActiveTab,
  selectedCarrierFilter,
  onClearCarrierFilter
}) => {
  const [selectedBooking, setSelectedBooking] = useState<EBooking | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (selectedCarrierFilter) {
      setSearchQuery(selectedCarrierFilter);
    }
  }, [selectedCarrierFilter]);

  const filteredBookings = bookings.filter(b => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      b.carrierName.toLowerCase().includes(q) ||
      b.awbOrBolNumber.toLowerCase().includes(q) ||
      b.bookingRef.toLowerCase().includes(q) ||
      b.origin.toLowerCase().includes(q) ||
      b.destination.toLowerCase().includes(q) ||
      b.shipperName.toLowerCase().includes(q) ||
      b.consigneeName.toLowerCase().includes(q) ||
      b.commodity.toLowerCase().includes(q) ||
      b.flightOrVessel.toLowerCase().includes(q)
    );
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredBookings.map(b => b.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleExportSelected = () => {
    const selectedBookings = bookings.filter(b => selectedIds.includes(b.id));
    if (selectedBookings.length === 0) return;

    const headers = ['BookingRef', 'AWB_BOL', 'Carrier', 'Mode', 'Origin', 'Destination', 'Shipper', 'Consignee', 'Commodity', 'WeightKg', 'VolumeCbm', 'Status', 'TotalCost', 'DepartureDate'];
    const rows = selectedBookings.map(b => [
      b.bookingRef,
      b.awbOrBolNumber,
      `"${b.carrierName}"`,
      b.mode,
      b.origin,
      b.destination,
      `"${b.shipperName}"`,
      `"${b.consigneeName}"`,
      `"${b.commodity}"`,
      b.weightKg,
      b.volumeCbm,
      b.status,
      b.totalCost,
      b.departureDate
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `shipment_bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isAllSelected = filteredBookings.length > 0 && selectedIds.length === filteredBookings.length;
  const isSomeSelected = selectedIds.length > 0 && selectedIds.length < filteredBookings.length;

  return (
    <div className="space-y-8 pb-12 animate-fadeIn">
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">E-Bookings & AWB / BOL Management</h1>
          <p className="text-sm text-slate-500">Monitor active air waybills, bill of ladings, and shipment statuses in real-time</p>
        </div>
        <button
          onClick={() => setActiveTab('search')}
          className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-5 py-3 rounded-xl shadow-md transition-all text-sm flex items-center space-x-2 cursor-pointer"
        >
          <span>+ New E-Booking</span>
        </button>
      </div>

      {/* Global & Local Search Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="relative flex-1 w-full">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value !== selectedCarrierFilter && onClearCarrierFilter) {
                onClearCarrierFilter();
              }
            }}
            placeholder="Search e-bookings by carrier name, AWB/BOL number, booking ref, shipper..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                if (onClearCarrierFilter) onClearCarrierFilter();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Bulk Action Floating / Fixed Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4 sticky top-4 z-20 animate-fadeIn">
          <div className="flex items-center space-x-3">
            <span className="bg-cyan-500 text-slate-950 font-bold px-3 py-1 rounded-full text-xs">
              {selectedIds.length} Selected
            </span>
            <span className="text-sm text-slate-300">Choose bulk workflow action:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                if (onBulkStatus) onBulkStatus(selectedIds, 'Confirmed');
                setSelectedIds([]);
              }}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Confirmed</span>
            </button>

            <button
              onClick={() => {
                if (onBulkStatus) onBulkStatus(selectedIds, 'Cancelled');
                setSelectedIds([]);
              }}
              className="bg-amber-600 hover:bg-amber-500 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Cancel Selected</span>
            </button>

            <button
              onClick={handleExportSelected}
              className="bg-slate-800 hover:bg-slate-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 border border-slate-700 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export Selected (CSV)</span>
            </button>

            <button
              onClick={() => {
                if (confirm(`Are you sure you want to delete ${selectedIds.length} selected bookings?`)) {
                  if (onBulkDelete) onBulkDelete(selectedIds);
                  setSelectedIds([]);
                }
              }}
              className="bg-rose-600/80 hover:bg-rose-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected</span>
            </button>

            <button
              onClick={() => setSelectedIds([])}
              className="text-xs text-slate-400 hover:text-white underline ml-2 cursor-pointer"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-4 px-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    ref={input => {
                      if (input) input.indeterminate = isSomeSelected;
                    }}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 cursor-pointer"
                  />
                </th>
                <th className="py-4 px-6">Booking Ref / AWB</th>
                <th className="py-4 px-6">Carrier</th>
                <th className="py-4 px-6">Route</th>
                <th className="py-4 px-6">Shipper / Consignee</th>
                <th className="py-4 px-6">Commodity & Weight</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-500 font-semibold">
                    {bookings.length === 0 
                      ? "No bookings found. Create your first instant e-booking via Rate Search."
                      : "No bookings match your search query."}
                  </td>
                </tr>
              ) : (
                filteredBookings.map((bk) => {
                  const isSelected = selectedIds.includes(bk.id);
                  return (
                    <tr key={bk.id} className={`hover:bg-slate-50/80 transition-colors ${isSelected ? 'bg-cyan-50/40' : ''}`}>
                      <td className="py-4 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(bk.id)}
                          className="w-4 h-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 cursor-pointer"
                        />
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-900">
                        <div>{bk.bookingRef}</div>
                        <div className="text-xs font-mono font-normal text-cyan-600">{bk.awbOrBolNumber}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-2">
                          <span className="p-1 rounded bg-slate-100 text-slate-700 text-xs">
                            {bk.mode === 'air' ? '✈️' : '🚢'}
                          </span>
                          <div>
                            <div className="font-semibold text-slate-900">{bk.carrierName}</div>
                            <div className="text-xs text-slate-500">{bk.flightOrVessel}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-900">{bk.origin} → {bk.destination}</div>
                        <div className="text-xs text-slate-500">{new Date(bk.departureDate).toLocaleDateString()}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-slate-800 font-medium">{bk.shipperName}</div>
                        <div className="text-xs text-slate-500">To: {bk.consigneeName}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-slate-800 font-medium">{bk.commodity}</div>
                        <div className="text-xs text-slate-500">{bk.weightKg} kg / {bk.volumeCbm} CBM</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                          bk.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                          bk.status === 'In Transit' ? 'bg-blue-100 text-blue-800' :
                          bk.status === 'Booked' ? 'bg-cyan-100 text-cyan-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {bk.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => setSelectedBooking(bk)}
                            className="p-2 text-slate-600 hover:text-cyan-600 hover:bg-cyan-50 rounded-lg transition-colors cursor-pointer"
                            title="View e-AWB / BOL"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteBooking(bk.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Cancel Booking"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AWB / BOL Document Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl border border-slate-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedBooking(null)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
            >
              ✕
            </button>

            <div className="flex items-center justify-between pb-6 border-b border-slate-200 mb-6">
              <div>
                <span className="text-xs font-bold uppercase text-cyan-600 bg-cyan-50 px-2.5 py-1 rounded-md">
                  {selectedBooking.mode === 'air' ? 'AIR WAYBILL (AWB)' : 'BILL OF LADING (BOL)'}
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 mt-2">{selectedBooking.awbOrBolNumber}</h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Booking Reference</p>
                <p className="text-base font-bold text-slate-900">{selectedBooking.bookingRef}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6 text-sm bg-slate-50 p-5 rounded-xl border border-slate-200">
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold">Shipper</p>
                <p className="font-bold text-slate-900 mt-1">{selectedBooking.shipperName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold">Consignee</p>
                <p className="font-bold text-slate-900 mt-1">{selectedBooking.consigneeName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold">Origin & Destination</p>
                <p className="font-bold text-slate-900 mt-1">{selectedBooking.origin} → {selectedBooking.destination}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold">Carrier Service</p>
                <p className="font-bold text-slate-900 mt-1">{selectedBooking.carrierName} ({selectedBooking.flightOrVessel})</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <h3 className="font-bold text-slate-900">Shipment Details & Charges</h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="p-3">Commodity</th>
                      <th className="p-3">Pieces</th>
                      <th className="p-3">Gross Weight</th>
                      <th className="p-3">Volume</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="p-3 font-medium text-slate-900">{selectedBooking.commodity}</td>
                      <td className="p-3 text-slate-600">{selectedBooking.pieces} pcs</td>
                      <td className="p-3 text-slate-600">{selectedBooking.weightKg} kg</td>
                      <td className="p-3 text-slate-600">{selectedBooking.volumeCbm} CBM</td>
                      <td className="p-3 text-right font-bold text-slate-900">${selectedBooking.totalCost.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => alert("Document downloaded successfully!")}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center space-x-2 text-sm shadow-md cursor-pointer"
              >
                <Download className="w-4 h-4 text-cyan-400" />
                <span>Download Official PDF</span>
              </button>
              <button
                onClick={() => setSelectedBooking(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-6 py-3.5 rounded-xl transition-colors text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
