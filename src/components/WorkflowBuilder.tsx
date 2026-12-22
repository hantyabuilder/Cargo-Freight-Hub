import React, { useState } from 'react';
import { Plus, Trash2, Power, Zap, Play, Clock, Grid, AlertCircle, CheckCircle, Pause } from 'lucide-react';
import { WorkflowRule, WorkflowTemplate, ExecutionLog } from '../types';

export const WorkflowBuilder: React.FC = () => {
  const [rules, setRules] = useState<WorkflowRule[]>([
    { id: '1', trigger: 'Document Status: Verified', action: 'Notify Warehouse Lead', active: true },
  ]);
  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  const [activeTab, setActiveTab] = useState<'rules' | 'templates' | 'logs'>('rules');
  const [trigger, setTrigger] = useState('');
  const [action, setAction] = useState('');

  const templates: WorkflowTemplate[] = [
    { id: 't1', name: 'Notify Finance on Invoice', trigger: 'Invoice Uploaded', action: 'Notify Finance Team' },
    { id: 't2', name: 'Alert Ops on Delay', trigger: 'Transit Delayed', action: 'Alert Operations' },
  ];

  const addRule = (triggerInput: string, actionInput: string) => {
    if (triggerInput && actionInput) {
      setRules([...rules, { id: Date.now().toString(), trigger: triggerInput, action: actionInput, active: true }]);
      setTrigger('');
      setAction('');
    }
  };

  const toggleRule = (id: string) => {
    setRules(rules.map(r => r.id === id ? { ...r, active: !r.active } : r));
  };

  const removeRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
  };

  const testRun = (rule: WorkflowRule) => {
    const success = Math.random() > 0.2;
    const newLog: ExecutionLog = {
      id: Date.now().toString(),
      ruleId: rule.id,
      timestamp: new Date().toLocaleTimeString(),
      status: success ? 'success' : 'failure',
      action: rule.action,
    };
    setLogs([newLog, ...logs]);
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
      <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
        <Zap className="w-5 h-5 mr-2 text-cyan-500" />
        Automated Workflow Builder
      </h3>
      
      <div className="flex border-b border-slate-200 mb-4">
        {['rules', 'templates', 'logs'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-4 py-2 text-sm font-medium capitalize ${activeTab === tab ? 'text-cyan-600 border-b-2 border-cyan-500' : 'text-slate-500'}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'rules' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <input value={trigger} onChange={(e) => setTrigger(e.target.value)} placeholder="If (e.g. Document Verified)" className="flex-1 p-2 border rounded-lg text-sm" />
            <input value={action} onChange={(e) => setAction(e.target.value)} placeholder="Then (e.g. Notify Lead)" className="flex-1 p-2 border rounded-lg text-sm" />
            <button onClick={() => addRule(trigger, action)} className="p-2 bg-slate-900 text-white rounded-lg"><Plus className="w-4 h-4" /></button>
          </div>
          <div className="space-y-2">
            {rules.map(rule => (
              <div key={rule.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-sm">
                <span>
                  <span className="font-semibold text-slate-700">If</span> {rule.trigger} <span className="font-semibold text-slate-700">Then</span> {rule.action}
                </span>
                <div className="flex gap-2">
                  <button onClick={() => testRun(rule)} className="text-slate-500 hover:text-cyan-600"><Play className="w-4 h-4" /></button>
                  <button onClick={() => toggleRule(rule.id)} className={!rule.active ? "text-cyan-600" : "text-slate-400"}>
                    {rule.active ? <Pause className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                  </button>
                  <button onClick={() => removeRule(rule.id)} className="text-rose-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'templates' && (
        <div className="grid grid-cols-2 gap-4">
          {templates.map(t => (
            <div key={t.id} className="p-4 border rounded-lg flex flex-col gap-2">
              <span className="font-semibold">{t.name}</span>
              <span className="text-sm text-slate-500">If {t.trigger} Then {t.action}</span>
              <button onClick={() => addRule(t.trigger, t.action)} className="mt-2 text-xs bg-cyan-50 text-cyan-700 py-1 rounded">Add to Rules</button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="space-y-2">
          {logs.map(log => (
            <div key={log.id} className="flex items-center justify-between p-3 border-b text-sm">
              <div className="flex items-center gap-2">
                {log.status === 'success' ? <CheckCircle className="w-4 h-4 text-green-500" /> : <AlertCircle className="w-4 h-4 text-rose-500" />}
                <span>{log.action}</span>
              </div>
              <span className="text-slate-400">{log.timestamp}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
