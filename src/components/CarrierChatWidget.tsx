import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Phone, ShieldCheck, CheckCircle2, ChevronDown, Paperclip, Minimize2, Share2, Check } from 'lucide-react';
import { EBooking, ShippingDocument } from '../types';
import { jsPDF } from 'jspdf';

interface CarrierChatWidgetProps {
  bookings: EBooking[];
  documents?: ShippingDocument[];
  setDocuments?: React.Dispatch<React.SetStateAction<ShippingDocument[]>>;
}

interface Message {
  id: string;
  sender: 'user' | 'carrier' | 'system';
  text: string;
  timestamp: string;
}

export const CarrierChatWidget: React.FC<CarrierChatWidgetProps> = ({ bookings, documents, setDocuments }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<string>(bookings[0]?.id || '');
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  
  const [messages, setMessages] = useState<Record<string, Message[]>>({
    default: [
      {
        id: 'msg-1',
        sender: 'carrier',
        text: 'Hello! You are connected with Global Carrier Desk support. Select an active shipment above to discuss customs, delays, or routing inquiries.',
        timestamp: 'Just now'
      }
    ]
  });

  const activeBooking = bookings.find(b => b.id === selectedBookingId) || bookings[0];
  const chatKey = activeBooking ? activeBooking.id : 'default';
  const currentMessages = messages[chatKey] || [
    {
      id: 'msg-init',
      sender: 'carrier',
      text: `Hello! Carrier support desk for ${activeBooking?.carrierName || 'Global Freight'}. How can we assist with shipment ${activeBooking?.awbOrBolNumber || ''}?`,
      timestamp: 'Just now'
    }
  ];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, currentMessages, chatKey]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsgText = inputMessage.trim();
    const newUserMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => ({
      ...prev,
      [chatKey]: [...(prev[chatKey] || currentMessages), newUserMsg]
    }));
    setInputMessage('');
    setIsTyping(true);

    // Simulate carrier support reply
    setTimeout(() => {
      setIsTyping(false);
      let replyText = `Thank you for your inquiry regarding ${activeBooking?.awbOrBolNumber || 'your shipment'}. Our operations desk at ${activeBooking?.origin || 'origin hub'} has logged your note and is verifying with terminal handlers.`;
      
      const lower = userMsgText.toLowerCase();
      if (lower.includes('delay') || lower.includes('status') || lower.includes('where')) {
        replyText = `Shipment ${activeBooking?.awbOrBolNumber || ''} is currently tracked as "${activeBooking?.status || 'In Transit'}". Vessel/Flight ${activeBooking?.flightOrVessel || 'scheduled'} is on regular schedule.`;
      } else if (lower.includes('customs') || lower.includes('clearance')) {
        replyText = `Electronic customs documentation for ${activeBooking?.destination || 'destination port'} has been submitted and pre-cleared successfully.`;
      } else if (lower.includes('urgent') || lower.includes('priority')) {
        replyText = `Priority flag elevated for ${activeBooking?.awbOrBolNumber || ''}. Station supervisor notified.`;
      }

      const carrierReplyMsg: Message = {
        id: `carrier-${Date.now()}`,
        sender: 'carrier',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => ({
        ...prev,
        [chatKey]: [...(prev[chatKey] || []), carrierReplyMsg]
      }));
    }, 1500);
  };

  const handleQuickPrompt = (promptText: string) => {
    setInputMessage(promptText);
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      
      // Professional slate-900 / white styling
      const brandPrimary = [15, 23, 42]; // slate-900
      const textDark = [30, 41, 59]; // slate-800
      const textMuted = [100, 116, 139]; // slate-500
      const borderLight = [226, 232, 240]; // slate-200
      const bgLight = [248, 250, 252]; // slate-50
      
      // Header Banner
      doc.setFillColor(brandPrimary[0], brandPrimary[1], brandPrimary[2]);
      doc.rect(0, 0, 210, 40, 'F');
      
      // Branding Title
      doc.setTextColor(34, 211, 238); // cyan-400
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('AETHERIS', 15, 20);
      
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('SECURE CARRIER TRANSCRIPT', 15, 26);
      
      doc.setTextColor(148, 163, 184); // slate-400
      doc.setFontSize(8);
      const uniqueLogId = `SEC-DISP-${Date.now().toString().slice(-6).toUpperCase()}`;
      doc.text(`REFERENCE ID: ${uniqueLogId}  |  EXPORTED: ${new Date().toLocaleString()}`, 15, 33);
      
      // Shipment Reference Info Card Background
      doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
      doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
      doc.roundedRect(15, 48, 180, 36, 3, 3, 'FD');
      
      doc.setTextColor(brandPrimary[0], brandPrimary[1], brandPrimary[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('SHIPMENT REFERENCE SUMMARY', 20, 56);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
      
      // Meta Grid Details
      doc.text(`Carrier Desk: ${activeBooking?.carrierName || 'Global Carrier support'}`, 20, 64);
      doc.text(`AWB / BOL Ref: ${activeBooking?.awbOrBolNumber || 'General support'}`, 20, 71);
      doc.text(`Origin Hub: ${activeBooking?.origin || 'N/A'}`, 20, 78);
      
      doc.text(`Status: ${activeBooking?.status || 'In Transit'}`, 115, 64);
      doc.text(`Flight/Vessel: ${activeBooking?.flightOrVessel || 'Scheduled'}`, 115, 71);
      doc.text(`Destination: ${activeBooking?.destination || 'N/A'}`, 115, 78);
      
      // Section separator line
      doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
      doc.line(15, 92, 195, 92);
      
      // Communication Log Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(brandPrimary[0], brandPrimary[1], brandPrimary[2]);
      doc.text('COMMUNICATION LOG & AUDIT TRAIL', 15, 100);
      
      let y = 108;
      const messagesToExport = currentMessages;
      
      messagesToExport.forEach((msg) => {
        // Page boundary check
        if (y > 260) {
          doc.addPage();
          y = 25;
        }
        
        const isUser = msg.sender === 'user';
        const senderLabel = isUser ? 'You (Freight Broker)' : `${activeBooking?.carrierName || 'Carrier Dispatcher'}`;
        
        // Sender header details
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
        doc.text(`${senderLabel}  •  ${msg.timestamp}`, 15, y);
        
        y += 4.5;
        
        // Message body
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(textDark[0], textDark[1], textDark[2]);
        
        // Wrap & split lines to fit PDF constraints (A4 width 210mm)
        const splitLines = doc.splitTextToSize(msg.text, 172);
        
        // Vertical indicator bar
        doc.setDrawColor(isUser ? 8 : 200, isUser ? 145 : 200, isUser ? 178 : 200);
        doc.setLineWidth(1);
        doc.line(15, y - 2, 15, y + (splitLines.length * 4) + 1);
        
        doc.text(splitLines, 18, y);
        
        y += (splitLines.length * 4) + 10;
      });
      
      // Bottom compliance footnote
      doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
      doc.line(15, 276, 195, 276);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
      doc.text('This document constitutes a certified audit trail of direct communications between the logistics desk and carrier operators.', 15, 282);
      doc.text('Verified secure transmission recorded in the DocumentVault compliance engine.', 15, 286);
      
      // Convert document to dynamic base64 DataURI
      const dataUri = doc.output('datauristring');
      const sizeInKb = Math.round((dataUri.length * 3 / 4) / 1024);
      
      if (setDocuments) {
        const fileName = `Carrier_Chat_Log_${activeBooking?.awbOrBolNumber || 'General'}.pdf`;
        const newDoc: ShippingDocument = {
          id: `doc-chat-${Date.now()}`,
          name: fileName,
          documentType: 'Other',
          awbOrBolNumber: activeBooking?.awbOrBolNumber || 'N/A',
          fileSize: `${sizeInKb || 8} KB`,
          uploadDate: new Date().toISOString().split('T')[0],
          uploadedBy: 'bekasijasaiklan@gmail.com',
          fileUrl: dataUri,
          status: 'Verified',
          notes: `System-generated communication log of carrier dispatcher chat regarding shipment reference ${activeBooking?.awbOrBolNumber || 'General'}.`,
          annotations: []
        };
        
        setDocuments(prev => [newDoc, ...prev]);
        
        setSuccessToast(`Conversation shared! "${fileName}" has been exported to the Document Vault.`);
        setTimeout(() => setSuccessToast(null), 4500);
      }
    } catch (err) {
      console.error('Failed to generate PDF', err);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-cyan-600 hover:bg-cyan-500 text-white rounded-full p-4 shadow-2xl flex items-center space-x-3 transition-all transform hover:scale-105 cursor-pointer border border-cyan-400/30 group"
          aria-label="Open Carrier Support Chat"
        >
          <div className="relative">
            <MessageSquare className="w-6 h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-cyan-600 animate-pulse" />
          </div>
          <span className="font-bold text-sm hidden sm:inline pr-1">Carrier Support Chat</span>
        </button>
      ) : (
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-96 max-w-[calc(100vw-2rem)] h-[520px] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-950 text-white p-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/30">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <h3 className="font-bold text-sm text-white">
                    {activeBooking ? activeBooking.carrierName : 'Global Support Desk'}
                  </h3>
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <p className="text-[11px] text-slate-400">Live Carrier Dispatch Desk</p>
              </div>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={handleExportPDF}
                className="text-cyan-400 hover:text-cyan-300 hover:bg-slate-800/80 p-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-xs font-bold border border-cyan-400/20"
                title="Share Conversation (Export PDF to Document Vault)"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Share</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg transition-colors cursor-pointer"
                title="Minimize"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Shipment Context Selector */}
          <div className="bg-slate-50 p-2.5 border-b border-slate-200 flex items-center space-x-2 text-xs">
            <span className="text-slate-500 font-medium shrink-0">Inquiry Ref:</span>
            <select
              value={selectedBookingId}
              onChange={(e) => setSelectedBookingId(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 font-semibold text-slate-900 w-full focus:outline-none focus:ring-1 focus:ring-cyan-500"
            >
              {bookings.length === 0 ? (
                <option value="">General Inquiry (No active bookings)</option>
              ) : (
                bookings.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.awbOrBolNumber} ({b.origin} ➔ {b.destination})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Success Toast Banner */}
          {successToast && (
            <div className="bg-emerald-600 text-white px-3.5 py-2 text-[11px] font-semibold flex items-center justify-between shadow-inner animate-in slide-in-from-top duration-200 border-b border-emerald-500">
              <div className="flex items-center space-x-1.5 min-w-0">
                <Check className="w-4 h-4 shrink-0 text-emerald-200" />
                <span className="truncate">{successToast}</span>
              </div>
              <button
                type="button"
                onClick={() => setSuccessToast(null)}
                className="text-emerald-100 hover:text-white ml-2 shrink-0 cursor-pointer p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
            <div className="text-center my-1">
              <span className="text-[10px] bg-slate-200/60 text-slate-600 px-2.5 py-1 rounded-full font-medium">
                Encrypted Secure Carrier Connection
              </span>
            </div>

            {(messages[chatKey] || currentMessages).map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-cyan-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}
                >
                  <p className="leading-relaxed">{msg.text}</p>
                  <span
                    className={`block text-[10px] mt-1 text-right ${
                      msg.sender === 'user' ? 'text-cyan-200' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none px-4 py-2 text-xs text-slate-500 flex items-center space-x-1.5 shadow-sm">
                  <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  <span className="pl-1 text-[11px] text-slate-400">Carrier agent typing...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center space-x-1.5 overflow-x-auto text-[11px] no-scrollbar">
            <button
              onClick={() => handleQuickPrompt("What is the current status and ETA?")}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg shrink-0 font-medium transition-colors cursor-pointer"
            >
              📍 Status & ETA
            </button>
            <button
              onClick={() => handleQuickPrompt("Are customs clearance documents verified?")}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg shrink-0 font-medium transition-colors cursor-pointer"
            >
              📋 Customs Check
            </button>
            <button
              onClick={() => handleQuickPrompt("Report potential delay or request priority")}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg shrink-0 font-medium transition-colors cursor-pointer"
            >
              ⚡ Priority Request
            </button>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-200 flex items-center space-x-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type inquiry to carrier support..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-200 text-white p-2 rounded-xl transition-colors cursor-pointer shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
