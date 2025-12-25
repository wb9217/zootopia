
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Agent, WorldState, LocationPoint } from '../types';
import { ZOOTOPIA_LOCATIONS } from '../constants';
import { translations, Language } from '../translations';
import Avatar from './Avatar';

interface ViewportProps {
  agents: Agent[];
  world: WorldState;
  selectedId: string | null;
  onSelect: (id: string) => void;
  lang: Language;
  showLocations: boolean;
  onToggleLocations: () => void;
  onTriggerEvent: () => void;
  onUpdateWorldLocation: (locationName: string) => void;
  pendingEvent: { agent: Agent, message: string, category?: string } | null;
  onAcceptEvent: () => void;
  onIgnoreEvent: () => void;
}

const Viewport: React.FC<ViewportProps> = ({ 
  agents, 
  world, 
  selectedId, 
  onSelect, 
  lang,
  showLocations,
  onToggleLocations,
  onTriggerEvent,
  onUpdateWorldLocation,
  pendingEvent,
  onAcceptEvent,
  onIgnoreEvent
}) => {
  const t = translations[lang];
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isJumperOpen, setIsJumperOpen] = useState(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number>(0);

  const getVisualOffset = (agentId: string, agentsList: Agent[]) => {
    const current = agentsList.find(a => a.id === agentId);
    if (!current) return { dx: 0, dy: 0 };

    const nearby = agentsList.filter(a => 
      a.id !== agentId && 
      Math.abs(a.pos.x - current.pos.x) < 2 && 
      Math.abs(a.pos.y - current.pos.y) < 2
    );

    if (nearby.length === 0) return { dx: 0, dy: 0 };

    const index = agentsList.indexOf(current);
    const angle = (index * 137.5) * (Math.PI / 180);
    const radius = 8;
    return {
      dx: Math.cos(angle) * radius,
      dy: Math.sin(angle) * radius
    };
  };

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const zoomSpeed = 0.15;
    const direction = e.deltaY > 0 ? -1 : 1;
    const newScale = Math.max(0.4, Math.min(5, scale + direction * zoomSpeed));

    if (newScale !== scale) {
      const worldX = (mouseX - offset.x) / scale;
      const worldY = (mouseY - offset.y) / scale;

      setOffset({
        x: mouseX - worldX * newScale,
        y: mouseY - worldY * newScale
      });
      setScale(newScale);
    }
  }, [scale, offset]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsDragging(true);
      lastMousePos.current = { x: e.clientX, y: e.clientY };
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    }
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    
    setOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const smoothJumpTo = useCallback((targetWorldX: number, targetWorldY: number, targetScale: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const startX = offset.x;
    const startY = offset.y;
    const startScale = scale;

    const endX = centerX - (targetWorldX * targetScale);
    const endY = centerY - (targetWorldY * targetScale);

    const startTime = performance.now();
    const duration = 1200; // ms

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4); 

      const currentX = startX + (endX - startX) * ease;
      const currentY = startY + (endY - startY) * ease;
      const currentScale = startScale + (targetScale - startScale) * ease;

      setOffset({ x: currentX, y: currentY });
      setScale(currentScale);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [offset, scale]);

  const handleLocationJump = (loc: LocationPoint) => {
    setIsJumperOpen(false);
    onUpdateWorldLocation(loc.name);
    smoothJumpTo(loc.pos.x, loc.pos.y, 1.2);
  };

  const getCategoryTheme = (cat?: string) => {
    const c = (cat || "").toLowerCase();
    if (c.includes('nature') || c.includes('eco')) return { border: 'border-emerald-500/30', text: 'text-emerald-500', label: 'Nature Sync' };
    if (c.includes('personal') || c.includes('indiv')) return { border: 'border-purple-500/30', text: 'text-purple-500', label: 'Personal Tick' };
    if (c.includes('family') || c.includes('home')) return { border: 'border-amber-400/30', text: 'text-amber-400', label: 'Domestic Life' };
    if (c.includes('org') || c.includes('zpd')) return { border: 'border-blue-500/30', text: 'text-blue-500', label: 'Org Dynamic' };
    return { border: 'border-amber-500/30', text: 'text-amber-500', label: 'Active Event' };
  };

  const pendingTheme = getCategoryTheme(pendingEvent?.category);
  const worldEventTheme = getCategoryTheme(world.lastEventCategory);

  // Unified button base styling - Transparent background in default state
  const btnBaseClass = "w-12 h-12 flex items-center justify-center bg-transparent rounded-full border border-white/10 text-slate-400 transition-all duration-300 shadow-lg hover:scale-110 active:scale-95 group hover:border-white/30 hover:text-white hover:bg-white/5";
  const btnActiveClass = "border-white/30 text-white bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.1)]";

  return (
    <div 
      ref={containerRef}
      className={`flex-1 relative overflow-hidden grid-bg bg-[#0c0c0e] select-none transition-colors duration-300 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
    >
      {/* Unified Notification Container */}
      <div className="absolute top-6 left-6 z-50 pointer-events-none flex flex-col gap-2 items-start">
        <div className="glass px-4 py-2 rounded-full flex items-center gap-3 border border-white/10 shadow-lg shadow-black/50 pointer-events-auto transition-all">
          <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            {t.simulationLive}: {world.location}
          </span>
        </div>
        
        {world.lastEvent && (
          <div className={`glass px-4 py-2 rounded-xl border ${worldEventTheme.border} shadow-lg shadow-black/50 pointer-events-auto animate-in slide-in-from-left duration-500 max-w-xs`}>
             <div className="flex items-center gap-2 mb-1">
               <i className={`fa-solid fa-bolt ${worldEventTheme.text} text-[10px]`}></i>
               <span className={`text-[8px] font-black uppercase ${worldEventTheme.text} tracking-widest`}>
                 {worldEventTheme.label}
               </span>
             </div>
             <p className="text-[11px] text-slate-200 leading-tight font-medium">{world.lastEvent}</p>
          </div>
        )}

        {pendingEvent && (
          <div className={`glass border-2 ${pendingTheme.border.replace('30', '50')} rounded-2xl p-3 flex items-center gap-3 shadow-[0_10px_30px_rgba(0,0,0,0.5)] animate-in slide-in-from-left-4 duration-500 w-[260px] pointer-events-auto`}>
             <div className="relative shrink-0">
               <Avatar src={pendingEvent.agent.avatar} name={pendingEvent.agent.name} species={pendingEvent.agent.species} size="sm" className="rounded-full ring-2 ring-amber-500/30" />
               <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
               </span>
             </div>
             <div className="flex-1 min-w-0">
               <h4 className={`text-[8px] font-black ${pendingTheme.text} uppercase tracking-widest mb-0.5`}>Neural Link</h4>
               <p className="text-xs font-bold text-white truncate">{pendingEvent.agent.name}</p>
               <div className="flex gap-2 mt-2">
                  <button 
                    onClick={(e) => { e.stopPropagation(); onAcceptEvent(); }}
                    className={`flex-1 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 rounded-lg text-[9px] font-black text-amber-400 uppercase tracking-widest transition-all active:scale-95 shadow-lg whitespace-nowrap`}
                  >
                    {lang === 'zh' ? '建立链接' : 'Connect'}
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onIgnoreEvent(); }}
                    className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[9px] font-black text-slate-400 uppercase tracking-widest transition-all active:scale-95 whitespace-nowrap"
                  >
                    {lang === 'zh' ? '忽略' : 'Ignore'}
                  </button>
               </div>
             </div>
          </div>
        )}
      </div>

      {/* Top-Right Tools */}
      <div className="absolute top-6 right-6 z-50">
        <div className="flex gap-3 items-center">
          
          {/* 1. Trigger Random Event (Shifted right from original leftmost pos) */}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onTriggerEvent();
            }}
            title="Trigger Random Event"
            className={btnBaseClass}
          >
            <i className="fa-solid fa-lightbulb text-lg group-hover:animate-pulse"></i>
          </button>

          {/* 2. Location Jumper Button (Shifted right, Icon changed from Compass to Map) */}
          <div className="relative">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsJumperOpen(!isJumperOpen);
              }}
              title={t.jumpTo}
              className={`${btnBaseClass} ${isJumperOpen ? btnActiveClass : ''}`}
            >
              <i className={`fa-solid fa-map-location-dot text-sm ${isJumperOpen ? 'animate-pulse' : ''}`}></i>
            </button>

            {isJumperOpen && (
              <div className="absolute top-14 right-0 w-56 glass border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 py-2 z-50 pointer-events-auto">
                <div className="px-4 py-2 border-b border-white/5 mb-1">
                   <h3 className="text-[9px] font-black uppercase tracking-widest text-slate-500">{t.jumpTo}</h3>
                </div>
                <div className="max-h-[300px] overflow-y-auto no-scrollbar">
                  {ZOOTOPIA_LOCATIONS.map(loc => (
                    <button
                      key={loc.id}
                      onClick={() => handleLocationJump(loc)}
                      className="w-full text-left px-4 py-2 hover:bg-white/5 flex items-center gap-3 group transition-colors"
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: loc.color }}></span>
                      <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors">
                        {lang === 'zh' ? loc.zhName : loc.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="w-full h-full relative flex items-center justify-center pointer-events-none">
        <svg 
          className="w-full h-full overflow-visible pointer-events-auto" 
          viewBox="0 0 1000 800"
          preserveAspectRatio="xMidYMid slice"
        >
          <g transform={`translate(${offset.x}, ${offset.y}) scale(${scale})`}>
            <rect x="-5000" y="-5000" width="10000" height="10000" fill="transparent" pointerEvents="all" />
            
            <text x="500" y="400" textAnchor="middle" className="fill-white/5 uppercase font-bold text-6xl tracking-[2rem] pointer-events-none select-none">Zootopia</text>
            
            {showLocations && ZOOTOPIA_LOCATIONS.map(loc => (
              <g key={loc.id} transform={`translate(${loc.pos.x}, ${loc.pos.y})`} className="opacity-40 transition-opacity hover:opacity-100 group">
                <circle r="6" fill={loc.color} className="animate-pulse" />
                <circle r="25" fill="none" stroke={loc.color} strokeWidth="0.5" strokeDasharray="2 4" />
                <g transform="translate(0, 20)">
                  <g transform={`scale(${1 / scale})`}>
                    <text textAnchor="middle" className="text-[10px] font-black uppercase tracking-[0.2em] pointer-events-none select-none" style={{ fill: loc.color }}>
                      {lang === 'zh' ? loc.zhName : loc.name}
                    </text>
                  </g>
                </g>
              </g>
            ))}

            {agents.map(agent => {
              const visualOffset = getVisualOffset(agent.id, agents);
              return (
                <g 
                  key={agent.id} 
                  transform={`translate(${agent.pos.x + visualOffset.dx}, ${agent.pos.y + visualOffset.dy})`}
                  className="cursor-pointer group"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(agent.id);
                  }}
                >
                  <g transform={`scale(${1 / scale})`}>
                    <circle 
                      r={selectedId === agent.id ? 45 : 30} 
                      fill={selectedId === agent.id ? "rgba(59, 130, 246, 0.2)" : "rgba(255,255,255,0.05)"} 
                      stroke={selectedId === agent.id ? "rgba(59, 130, 246, 0.8)" : "rgba(255,255,255,0.15)"} 
                      strokeWidth={selectedId === agent.id ? "2" : "1.5"}
                      className="transition-all duration-300 group-hover:stroke-white/30"
                    />
                    <circle r="22" fill="rgba(0,0,0,0.8)" className="shadow-lg" />
                    <image href={agent.avatar} x="-20" y="-20" width="40" height="40" className="drop-shadow-lg transition-transform duration-300 group-hover:scale-110" />
                    
                    <circle r="4" cx="18" cy="18" fill={agent.isThinking ? "#fbbf24" : "#22c55e"} stroke="#0c0c0e" strokeWidth="1.5" />

                    <g transform="translate(0, -42)">
                      <rect x="-45" y="-12" width="90" height="20" rx="4" fill="rgba(0,0,0,0.9)" stroke={selectedId === agent.id ? "rgba(59, 130, 246, 0.5)" : "rgba(255,255,255,0.2)"} strokeWidth="1" />
                      <text textAnchor="middle" y="2" className="fill-white text-[11px] font-bold tracking-tight select-none">{agent.name}</text>
                    </g>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="absolute bottom-6 left-6 flex flex-col gap-2 z-10">
        <button onClick={() => setScale(s => Math.min(5, s + 0.25))} className="w-8 h-8 flex items-center justify-center glass rounded-lg border border-white/10 text-slate-400 hover:text-white transition-all active:scale-90"><i className="fa-solid fa-plus text-xs"></i></button>
        <button onClick={() => setScale(s => Math.max(0.4, s - 0.25))} className="w-8 h-8 flex items-center justify-center glass rounded-lg border border-white/10 text-slate-400 hover:text-white transition-all active:scale-90"><i className="fa-solid fa-minus text-xs"></i></button>
        <button onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }); }} className="w-8 h-8 flex items-center justify-center glass rounded-lg border border-white/10 text-slate-400 hover:text-white transition-all active:scale-90" title="Reset View"><i className="fa-solid fa-crosshairs text-xs"></i></button>
      </div>
    </div>
  );
};

export default Viewport;
