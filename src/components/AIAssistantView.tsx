import React, { useState } from 'react';
import { Bot, Send, Sparkles, Globe, ArrowRight, CheckCircle2 } from 'lucide-react';
import Markdown from 'react-markdown';

export const AIAssistantView: React.FC = () => {
  const [query, setQuery] = useState<string>("How can I optimize our freight routes from Asia to Europe to minimize CO2 emissions and transit times?");
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/ai/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, shipmentDetails: { origin: "SIN/SHA", destination: "FRA/RTM", weight: "2000kg" } })
      });
      const data = await res.json();
      setAdvice(data.advice);
    } catch (err) {
      console.error("AI Assistant error", err);
      setAdvice("Failed to retrieve AI recommendations. Please check API key configuration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12 max-w-5xl mx-auto">
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl p-8 shadow-xl border border-slate-800">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-cyan-500/20 text-cyan-400 p-2.5 rounded-xl border border-cyan-500/30">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">WebCargo AI Route Advisor</h1>
            <p className="text-xs text-slate-400">Powered by Gemini AI Logistics Intelligence</p>
          </div>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">
          Ask our AI assistant for real-time route optimization, air vs. ocean modal split analysis, customs compliance guidance, and carbon footprint reduction strategies.
        </p>
      </div>

      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 space-y-6">
        <form onSubmit={handleAskAI} className="space-y-4">
          <label className="block text-xs font-bold uppercase text-slate-500">Ask Logistics Question or Request Route Optimization</label>
          <div className="flex gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Compare air vs ocean freight for 5 tons of electronics from Shanghai to Rotterdam..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-900 font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl shadow-md transition-all flex items-center space-x-2 text-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Get AI Advice</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            onClick={() => setQuery("What are the best strategies to mitigate port congestion delays in Rotterdam and Los Angeles?")}
            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium transition-colors"
          >
            🚢 Mitigate Port Congestion
          </button>
          <button
            onClick={() => setQuery("How to calculate carbon emissions for ULD air cargo vs FCL ocean containers?")}
            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium transition-colors"
          >
            🌱 Calculate Carbon Emissions
          </button>
          <button
            onClick={() => setQuery("What documentation is required for dangerous goods (Class 9 Lithium Batteries) air freight?")}
            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium transition-colors"
          >
            📋 Lithium Battery Air Compliance
          </button>
        </div>
      </div>

      {advice && (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 space-y-4 animate-in fade-in duration-300">
          <div className="flex items-center space-x-2 text-cyan-600 font-bold text-sm border-b border-slate-100 pb-4">
            <Sparkles className="w-5 h-5" />
            <span>AI Expert Recommendation</span>
          </div>
          <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed text-sm">
            <Markdown>{advice}</Markdown>
          </div>
        </div>
      )}
    </div>
  );
};
