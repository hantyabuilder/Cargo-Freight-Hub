import React, { useState } from 'react';
import { Bell, Shield, Smartphone, Mail, Globe, Save, CheckCircle2, AlertTriangle, Plus, Trash2, Sliders, Server, Lock } from 'lucide-react';

interface AlertRule {
  id: string;
  title: string;
  eventTrigger: string;
  channel: 'SMS' | 'Email' | 'Webhook' | 'Slack';
  threshold: string;
  active: boolean;
}

export const SettingsView: React.FC = () => {
  const [rules, setRules] = useState<AlertRule[]>([
    {
      id: 'rule-1',
      title: 'Vessel Proximity Alert',
      eventTrigger: 'Vessel is within 50 nautical miles of port',
      channel: 'SMS',
      threshold: '< 50 nm',
      active: true
    },
    {
      id: 'rule-2',
      title: 'Air Freight Delay Escalation',
      eventTrigger: 'Flight arrival delayed by more than 4 hours',
      channel: 'Email',
      threshold: '> 4 hrs',
      active: true
    },
    {
      id: 'rule-3',
      title: 'Monthly Spend Variance Threshold',
      eventTrigger: 'Aggregated monthly spend deviates by > 10% from moving average',
      channel: 'Webhook',
      threshold: '> 10%',
      active: true
    },
    {
      id: 'rule-4',
      title: 'Customs Clearance Hold',
      eventTrigger: 'Shipment flagged with Customs Hold or Inspection Notice',
      channel: 'Slack',
      threshold: 'Immediate',
      active: false
    }
  ]);

  const [newTitle, setNewTitle] = useState('');
  const [newEventTrigger, setNewEventTrigger] = useState('Vessel approaches destination port');
  const [newChannel, setNewChannel] = useState<'SMS' | 'Email' | 'Webhook' | 'Slack'>('SMS');
  const [newThreshold, setNewThreshold] = useState('50 nm');
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [apiGatewayUrl, setApiGatewayUrl] = useState('https://api.webcargo.io/v2/telemetry-stream');
  const [smsPhone, setSmsPhone] = useState('+1 (555) 382-9102');
  const [alertEmail, setAlertEmail] = useState('logistics-alerts@apex.com');

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const rule: AlertRule = {
      id: `rule-${Date.now()}`,
      title: newTitle,
      eventTrigger: newEventTrigger,
      channel: newChannel,
      threshold: newThreshold,
      active: true
    };
    setRules([...rules, rule]);
    setNewTitle('');
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  const toggleRule = (id: string) => {
    setRules(rules.map(r => r.id === id ? { ...r, active: !r.active } : r));
  };

  const deleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
  };

  const handleSaveSettings = () => {
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-6 h-6 text-cyan-600" />
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Global Alert Configuration & System Settings</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Define custom notification rules, telemetry triggers, API dispatch gateways, and communication channels.
          </p>
        </div>
        <button
          onClick={handleSaveSettings}
          className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-xs cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save Configuration</span>
        </button>
      </div>

      {showSuccessToast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Settings and global alert rules successfully saved and broadcasted to telemetry nodes.</span>
        </div>
      )}

      {/* Global Alert Configuration Panel */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-50 text-cyan-600 rounded-xl">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Custom Notification & Event Rules</h2>
              <p className="text-xs text-slate-500">Configure automated event-driven triggers (e.g. SMS when vessel is within 50 nautical miles).</p>
            </div>
          </div>
          <span className="text-xs font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">
            {rules.filter(r => r.active).length} Active Rules
          </span>
        </div>

        {/* Existing Rules List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rules.map(rule => (
            <div key={rule.id} className={`p-4 rounded-xl border transition-all space-y-3 ${rule.active ? 'bg-slate-50/60 border-slate-200' : 'bg-slate-50/20 border-slate-100 opacity-60'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                      rule.channel === 'SMS' ? 'bg-indigo-100 text-indigo-700' :
                      rule.channel === 'Email' ? 'bg-blue-100 text-blue-700' :
                      rule.channel === 'Webhook' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-purple-100 text-purple-700'
                    }`}>
                      {rule.channel}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{rule.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{rule.eventTrigger}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRule(rule.id)}
                  className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${rule.active ? 'bg-cyan-500 justify-end' : 'bg-slate-300 justify-start'}`}
                >
                  <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[11px]">
                <span className="text-slate-400 font-mono">Threshold: <strong className="text-slate-700">{rule.threshold}</strong></span>
                <button
                  onClick={() => deleteRule(rule.id)}
                  className="text-rose-500 hover:text-rose-700 transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add New Rule Form */}
        <div className="bg-slate-50/80 border border-dashed border-slate-200 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-extrabold uppercase text-slate-700 tracking-wider">Add Custom Notification Rule</h3>
          <form onSubmit={handleAddRule} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Rule Title</label>
              <input
                type="text"
                placeholder="e.g. Port Proximity Alert"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Event Trigger Description</label>
              <input
                type="text"
                placeholder="e.g. Vessel within 50 nautical miles"
                value={newEventTrigger}
                onChange={(e) => setNewEventTrigger(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Channel</label>
              <select
                value={newChannel}
                onChange={(e) => setNewChannel(e.target.value as any)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 cursor-pointer"
              >
                <option value="SMS">SMS Notification</option>
                <option value="Email">Email Digest</option>
                <option value="Webhook">Webhook API</option>
                <option value="Slack">Slack Channel</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4 text-cyan-400" />
                <span>Add Rule</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Gateway & Communication Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">SMS & Mobile Dispatch</h3>
              <p className="text-[11px] text-slate-500">Destination phone number for real-time vessel proximity alerts.</p>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Recipient Mobile Number</label>
            <input
              type="text"
              value={smsPhone}
              onChange={(e) => setSmsPhone(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>
          <p className="text-[11px] text-slate-400">Twilio SMS Gateway connected and verified.</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Telemetry API Gateway</h3>
              <p className="text-[11px] text-slate-500">Webhook endpoint for real-time IoT and vessel AIS tracking feeds.</p>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Gateway URL Endpoint</label>
            <input
              type="text"
              value={apiGatewayUrl}
              onChange={(e) => setApiGatewayUrl(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>
          <p className="text-[11px] text-slate-400">Encrypted via TLS 1.3 with automated HMAC-SHA256 signature headers.</p>
        </div>
      </div>
    </div>
  );
};
