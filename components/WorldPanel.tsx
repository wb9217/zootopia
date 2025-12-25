
import React, { useState } from 'react';
import { WorldState, Agent, Weather } from '../types';
import { translations, Language } from '../translations';
import Avatar from './Avatar';

interface WorldPanelProps {
  world: WorldState;
  agents: Agent[];
  pinnedIds: string[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onTogglePin: (id: string) => void;
  onHideAgent: (id: string) => void;
  onCommand: (cmd: string) => void;
  onUpdateTime: (time: string) => void;
  isPaused: boolean;
  onTogglePause: () => void;
  lang: Language;
  style?: React.CSSProperties;
}

const WorldPanel: React.FC<WorldPanelProps> = ({ 
  world, 
  agents, 
  pinnedIds,
  selectedId, 
  onSelect, 
  onTogglePin,
  onHideAgent,
  onCommand, 
  onUpdateTime, 
  isPaused,
  onTogglePause,
  lang, 
  style 
}) => {
  const t = translations[lang];
  const [isEditingTime, setIsEditingTime] = useState(false);
  const [tempTime, setTempTime] = useState(world.time);

  const entropyColor = world.entropy > 70 ? 'text-red-500' : world.entropy > 40 ? 'text-yellow-500' : 'text-green-500';

  const getWeatherIcon = (weather: Weather) => {
    switch (weather) {
      case Weather.Sunny: return 'fa-sun text-amber-400';
      case Weather.Rainy: return 'fa-cloud-showers-heavy text-blue-400';
      case Weather.Cloudy: return 'fa-cloud text-slate-400';
      case Weather.Stormy: return 'fa-bolt-lightning text-yellow-500';
      case Weather.Snowy: return 'fa-snowflake text-cyan-200';
      default: return 'fa-sun';
    }
  };

  const isTransitioning = world.weather !== world.targetWeather;

  const handleTimeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTime(tempTime);
    setIsEditingTime(false);
  };
  
  return (
    <div 
      className="h-full glass border-r border-white/10 p-4 flex flex-col gap-6 overflow-y-auto shrink-0"
      style={style}
    >
      {/* Time and Environment */}
      <section>
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{t.worldClock}</h2>
        <div className="bg-white/5 p-4 rounded-lg border border-white/5 relative overflow-hidden group">
          <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full blur-[40px] opacity-20 transition-all duration-1000 ${
            world.weather === Weather.Rainy ? 'bg-blue-500' : 
            world.weather === Weather.Sunny ? 'bg-amber-500' : 
            world.weather === Weather.Stormy ? 'bg-yellow-600' :
            world.weather === Weather.Snowy ? 'bg-cyan-200' :
            'bg-slate-500'
          }`}></div>

          <div className="flex justify-between items-end mb-2 relative z-10">
            <div className="flex items-center gap-3">
              {isEditingTime ? (
                <form onSubmit={handleTimeSubmit} className="flex gap-2 items-center">
                  <input 
                    autoFocus
                    value={tempTime}
                    onChange={(e) => setTempTime(e.target.value)}
                    onBlur={() => setIsEditingTime(false)}
                    className="bg-black/60 border border-blue-500/50 rounded px-2 py-1 text-xl font-bold mono tracking-tighter text-blue-400 focus:outline-none w-32"
                  />
                  <button type="submit" className="text-blue-400 hover:text-blue-300">
                    <i className="fa-solid fa-check"></i>
                  </button>
                </form>
              ) : (
                <span 
                  onClick={() => { setIsEditingTime(true); setTempTime(world.time); }}
                  className="text-3xl font-bold mono tracking-tighter cursor-pointer hover:text-blue-400 transition-colors border-b border-transparent hover:border-blue-400/30"
                  title={t.editTime}
                >
                  {world.time}
                </span>
              )}
              
              <button 
                onClick={onTogglePause}
                title={isPaused ? t.resume : t.pause}
                className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-all active:scale-90 ${
                  isPaused 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.2)]' 
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20 shadow-[0_0_8px_rgba(245,158,11,0.2)]'
                }`}
              >
                <i className={`fa-solid ${isPaused ? 'fa-play ml-0.5' : 'fa-pause'} text-[10px]`}></i>
              </button>
            </div>
            <span className="text-xs text-slate-400">{t.day} {world.day}</span>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-4 relative z-10">
            <div className="flex flex-col gap-1">
              <span className={`px-2 py-1 bg-white/5 text-slate-300 text-[10px] rounded uppercase font-bold flex items-center gap-2 border ${isTransitioning ? 'border-blue-500/30' : 'border-white/10'}`}>
                <i className={`fa-solid ${getWeatherIcon(world.weather)}`}></i>
                {world.weather}
              </span>
              {isTransitioning && (
                <div className="flex flex-col gap-1 px-1">
                   <div className="flex justify-between text-[7px] font-black uppercase text-blue-400/80">
                      <span>{t.transitioning} {t.to} {world.targetWeather}</span>
                      <span>{100 - world.weatherIntensity}%</span>
                   </div>
                   <div className="h-0.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${100 - world.weatherIntensity}%` }}></div>
                   </div>
                </div>
              )}
            </div>
            <span className="px-2 py-1 h-fit bg-white/5 text-slate-300 text-[10px] rounded uppercase font-bold border border-white/10 self-start">{world.location}</span>
          </div>
          
          <div className="space-y-1 relative z-10">
            <div className="flex justify-between text-[10px] uppercase text-slate-500 font-bold mb-1">
              <span>{t.entropyLevel}</span>
              <span className={entropyColor}>{Math.round(world.entropy)}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${world.entropy > 70 ? 'bg-red-500' : 'bg-cyan-400'}`} 
                style={{ width: `${world.entropy}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Agents List */}
      <section className="flex-1 min-h-0 flex flex-col">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t.activeAgents}</h2>
          <span className="text-[10px] font-black text-blue-500/80 mono bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">{agents.length}</span>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 no-scrollbar">
          {agents.map(agent => {
            const isPinned = pinnedIds.includes(agent.id);
            return (
              <div
                key={agent.id}
                className={`group w-full relative rounded-lg border transition-all flex items-center gap-3 pr-2 overflow-hidden ${
                  selectedId === agent.id 
                    ? 'bg-blue-600/20 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                    : isPinned 
                      ? 'bg-white/10 border-white/20' 
                      : 'bg-white/5 border-transparent hover:border-white/10'
                }`}
              >
                <div 
                  className="flex-1 flex items-center gap-3 p-2 cursor-pointer" 
                  onClick={() => onSelect(agent.id)}
                >
                  <div className="relative flex-shrink-0">
                    <Avatar src={agent.avatar} name={agent.name} species={agent.species} size="md" />
                    <span className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-[#0a0a0c] ${agent.isThinking ? 'bg-amber-400 thinking-glow shadow-[0_0_5px_#fbbf24]' : 'bg-green-500'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-sm truncate flex items-center gap-1.5">
                        {isPinned && <i className="fa-solid fa-thumbtack text-[9px] text-blue-400"></i>}
                        {agent.name}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 truncate leading-tight">{agent.currentIntention}</p>
                  </div>
                </div>

                {/* Actions: Pin & Hide */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => { e.stopPropagation(); onTogglePin(agent.id); }}
                    title={isPinned ? "Unpin" : "Pin to Top"}
                    className={`w-6 h-6 flex items-center justify-center rounded-md border transition-all ${
                      isPinned 
                        ? 'bg-blue-500/20 border-blue-500/40 text-blue-400' 
                        : 'bg-white/5 border-white/10 text-slate-500 hover:text-blue-400 hover:border-blue-500/30'
                    }`}
                  >
                    <i className="fa-solid fa-thumbtack text-[10px]"></i>
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onHideAgent(agent.id); }}
                    title="Hide from list"
                    className="w-6 h-6 flex items-center justify-center rounded-md border bg-white/5 border-white/10 text-slate-500 hover:text-red-400 hover:border-red-500/30 transition-all"
                  >
                    <i className="fa-solid fa-eye-slash text-[10px]"></i>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default WorldPanel;
