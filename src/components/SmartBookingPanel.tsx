import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, Target, Zap, Layers } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';

interface SmartBookingPanelProps {
  mode: string;
  origin: string;
  destination: string;
  weight: number;
  volume: number;
  commodity: string;
}

export const SmartBookingPanel: React.FC<SmartBookingPanelProps> = ({ mode, origin, destination, weight, volume, commodity }) => {
  const [advice, setAdvice] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/ai/smart-booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, origin, destination, weight, volume, commodity })
    })
      .then(res => res.json())
      .then(data => {
        setAdvice(data.advice);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [mode, origin, destination, weight, volume, commodity]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900 text-slate-100 rounded-2xl p-6 shadow-2xl border border-slate-700/50 backdrop-blur-sm relative overflow-hidden h-full"
    >
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-cyan-500/10 blur-3xl rounded-full"></div>
      
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="bg-cyan-500/20 p-2 rounded-lg">
            <Sparkles className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">AI Smart Booking</h2>
            <p className="text-[10px] text-cyan-500/70 font-bold uppercase tracking-widest">Intelligent Lane Advisor</p>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-12 space-y-4"
          >
            <Loader2 className="w-10 h-10 text-cyan-500 animate-spin" />
            <div className="text-center">
              <p className="text-xs font-medium text-slate-400">Analyzing historical patterns...</p>
              <p className="text-[10px] text-slate-500 mt-1">Cross-referencing live market rates</p>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="content"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-700/30 flex flex-col items-center justify-center text-center">
                <Target className="w-3.5 h-3.5 text-cyan-400 mb-1" />
                <span className="text-[10px] text-slate-400 font-bold uppercase">Carrier</span>
              </div>
              <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-700/30 flex flex-col items-center justify-center text-center">
                <Zap className="w-3.5 h-3.5 text-amber-400 mb-1" />
                <span className="text-[10px] text-slate-400 font-bold uppercase">Route</span>
              </div>
              <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-700/30 flex flex-col items-center justify-center text-center">
                <Layers className="w-3.5 h-3.5 text-emerald-400 mb-1" />
                <span className="text-[10px] text-slate-400 font-bold uppercase">Load</span>
              </div>
            </div>

            <div className="prose prose-invert prose-sm max-w-none">
              <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50 text-slate-300 leading-relaxed text-xs">
                <ReactMarkdown>{advice}</ReactMarkdown>
              </div>
            </div>

            <div className="pt-2">
              <button className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[11px] font-black py-2.5 rounded-lg transition-all shadow-lg shadow-cyan-500/20 uppercase tracking-wider flex items-center justify-center gap-2">
                Apply AI Suggestions
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
