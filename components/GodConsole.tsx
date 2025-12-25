
import React, { useState } from 'react';
import { translations, Language } from '../translations';

interface GodConsoleProps {
  logs: string[];
  onCommand: (cmd: string) => void;
  lang: Language;
  style?: React.CSSProperties;
}

const GodConsole: React.FC<GodConsoleProps> = ({ logs, onCommand, lang, style }) => {
  const t = translations[lang];
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onCommand(input);
      setInput('');
    }
  };

  return (
    <div 
      className="glass border-t border-white/10 flex overflow-hidden shrink-0"
      style={style}
    >
      {/* Command Input */}
      <div className="w-1/3 border-r border-white/10 p-4 flex flex-col min-w-[200px]">
        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">{t.directorConsole}</h3>
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.placeholderCommand}
            className="flex-1 bg-black/40 border border-white/10 rounded p-2 text-xs mono text-emerald-400 placeholder:text-slate-700 focus:outline-none focus:border-emerald-500/50 resize-none"
          />
          <button 
            type="submit"
            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 text-[10px] font-bold py-2 rounded border border-emerald-500/30 uppercase transition-all"
          >
            {t.executeDirective}
          </button>
        </form>
      </div>

      {/* System Logs */}
      <div className="flex-1 p-4 overflow-hidden flex flex-col">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t.systemLog}</h3>
          <span className="text-[8px] text-slate-600 mono">MODE::GOD_OBSERVER_V2.1</span>
        </div>
        <div className="flex-1 overflow-y-auto space-y-1 mono text-[10px]">
          {logs.map((log, i) => (
            <div key={i} className="flex gap-3">
              <span className="text-slate-600">[{new Date().toLocaleTimeString()}]</span>
              <span className={log.includes('CRITICAL') ? 'text-red-400' : log.includes('SUCCESS') ? 'text-emerald-400' : 'text-slate-300'}>
                {log}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GodConsole;
