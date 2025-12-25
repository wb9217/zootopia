
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Agent, WorldState, ChatMessage } from '../types';
import { translations, Language } from '../translations';
import { chatWithAgents, generateDynamicGreeting, generateSuggestedReplies } from '../services/geminiService';
import Avatar from './Avatar';

interface InteractionModalProps {
  agent: Agent;
  allAgents: Agent[];
  world: WorldState;
  lang: Language;
  proactiveMessage?: string;
  onUpdateHistory?: (agentId: string, history: ChatMessage[], bioDelta?: { mood: number, pressure: number, social: number }) => void;
  onSwitchTarget?: (agent: Agent) => void;
  onClose: () => void;
}

const InteractionModal: React.FC<InteractionModalProps> = ({ 
  agent, 
  allAgents, 
  world, 
  lang, 
  proactiveMessage, 
  onUpdateHistory, 
  onSwitchTarget,
  onClose 
}) => {
  const t = translations[lang];

  const companionsWithMeta = allAgents
    .filter(a => a.id !== agent.id)
    .map(a => {
      const dist = Math.sqrt(Math.pow(a.pos.x - agent.pos.x, 2) + Math.pow(a.pos.y - agent.pos.y, 2));
      const probability = Math.max(0, 1 - (dist / 400));
      return { agent: a, dist, probability };
    })
    .filter(item => item.dist < 400)
    .sort((a, b) => b.probability - a.probability);

  const companions = companionsWithMeta.map(c => c.agent);
  const activeParticipants = [agent, ...companions];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState<string | null>(null); 
  const [isConnecting, setIsConnecting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });

  const getSpeakerColor = (id: string) => {
    if (id === agent.id) return 'text-blue-400';
    const colors = ['text-emerald-400', 'text-amber-400', 'text-purple-400', 'text-rose-400', 'text-cyan-400'];
    const index = companions.findIndex(c => c.id === id);
    return index !== -1 ? colors[index % colors.length] : 'text-slate-400';
  };

  useEffect(() => {
    let isMounted = true;
    async function initSession() {
      setIsTyping(null);
      setInput('');
      
      const currentHistory = agent.chatHistory || [];
      setMessages(currentHistory);
      
      if (proactiveMessage) {
        setIsConnecting(false);
        const newMsg: ChatMessage = { 
          role: 'model', 
          agentId: agent.id, 
          text: proactiveMessage, 
          timestamp: new Date().toLocaleTimeString() 
        };
        const updated = [...currentHistory, newMsg];
        setMessages(updated);
        onUpdateHistory?.(agent.id, updated, { mood: 5, pressure: -2, social: 10 });
        const initialSuggestions = await generateSuggestedReplies(agent, world, updated, lang);
        if (isMounted) setSuggestions(initialSuggestions);
        return;
      }

      if (currentHistory.length > 0) {
        setIsConnecting(false);
        const initialSuggestions = await generateSuggestedReplies(agent, world, currentHistory, lang);
        if (isMounted) setSuggestions(initialSuggestions);
        return;
      }

      setIsConnecting(true);
      try {
        const greeting = await generateDynamicGreeting(agent, world, companions, lang);
        const firstMsg: ChatMessage = { 
          role: 'model', 
          agentId: agent.id, 
          text: greeting, 
          timestamp: new Date().toLocaleTimeString() 
        };
        if (isMounted) {
          const updated = [firstMsg];
          setMessages(updated);
          onUpdateHistory?.(agent.id, updated, { mood: 2, pressure: -1, social: 5 });
          setIsConnecting(false);
          const initialSuggestions = await generateSuggestedReplies(agent, world, updated, lang);
          if (isMounted) setSuggestions(initialSuggestions);
        }
      } catch (err) {
        if (isMounted) setIsConnecting(false);
      }
    }

    initSession();
    return () => { isMounted = false; };
  }, [agent.id, proactiveMessage]);

  const handleDragMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragRef.current = { startX: e.clientX, startY: e.clientY, initialX: position.x, initialY: position.y };
    e.preventDefault();
  };

  const handleGlobalMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      setPosition({ 
        x: dragRef.current.initialX + (e.clientX - dragRef.current.startX), 
        y: dragRef.current.initialY + (e.clientY - dragRef.current.startY) 
      });
    }
  }, [isDragging]);

  const handleGlobalMouseUp = useCallback(() => setIsDragging(false), []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleGlobalMouseMove);
      window.addEventListener('mouseup', handleGlobalMouseUp);
      document.body.style.cursor = 'grabbing';
    } else {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      document.body.style.cursor = '';
    }
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, handleGlobalMouseMove, handleGlobalMouseUp]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isTyping || isConnecting) return;
    
    const userMsg: ChatMessage = { role: 'user', text: textToSend, timestamp: new Date().toLocaleTimeString() };
    const historyWithUser = [...messages, userMsg];
    setMessages(historyWithUser);
    setSuggestions([]);
    setInput('');

    try {
      const data = await chatWithAgents(agent, companions, world, historyWithUser, lang);
      let currentHistory = [...historyWithUser];
      
      for (const res of data.responses) {
        setIsTyping(res.agentId);
        await new Promise(r => setTimeout(r, 1200)); 
        const newModelMsg: ChatMessage = { 
          role: 'model', 
          agentId: res.agentId, 
          text: res.text, 
          timestamp: new Date().toLocaleTimeString() 
        };
        currentHistory.push(newModelMsg);
        setMessages([...currentHistory]);
        setIsTyping(null);
      }
      
      onUpdateHistory?.(agent.id, currentHistory, data.bioDelta);
      const nextSuggestions = await generateSuggestedReplies(agent, world, currentHistory, lang);
      setSuggestions(nextSuggestions);
    } catch (err) { 
      setIsTyping(null); 
    }
  };

  const typingAgent = activeParticipants.find(p => p.id === isTyping);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none p-4 overflow-hidden">
      <div 
        style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)`, transition: isDragging ? 'none' : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
        className={`relative w-full max-w-[380px] aspect-[9/16] glass rounded-[2.5rem] border-white/20 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300 pointer-events-auto ${isDragging ? 'shadow-[0_48px_80px_-12px_rgba(0,0,0,0.9)] ring-2 ring-blue-500/20' : ''}`}
      >
        {/* Header - Remains slightly spacious for drag handle */}
        <div onMouseDown={handleDragMouseDown} className={`p-6 border-b border-white/10 bg-gradient-to-b from-white/10 to-transparent flex justify-between items-start select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white mb-0.5">{agent.name} <span className="text-[9px] text-slate-500 font-normal ml-2 tracking-widest uppercase">Int_Node</span></h2>
            <div className="flex gap-1.5 items-center">
              <span className={`w-1.5 h-1.5 rounded-full ${isConnecting || isTyping ? 'bg-amber-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></span>
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">
                {isConnecting ? 'Establishing Neural Connection...' : isTyping ? 'Data Stream Incoming...' : 'Neural Proxy Active'}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-500/20 border border-white/10 flex items-center justify-center transition-all group pointer-events-auto"><i className="fa-solid fa-xmark text-slate-400 group-hover:text-red-400 text-xs"></i></button>
        </div>

        {/* Compressed Participant Switcher - Target Height 80px */}
        <div className="px-5 py-2 flex gap-4 overflow-x-auto no-scrollbar border-b border-white/5 bg-black/40 h-[80px] items-center">
          {activeParticipants.map((p) => {
            const isActive = p.id === agent.id;
            const isCurrentlyTalking = isTyping === p.id;
            const probability = isActive ? 1 : (companionsWithMeta.find(c => c.agent.id === p.id)?.probability || 0.5);
            
            return (
              <button 
                key={p.id} 
                onClick={() => onSwitchTarget?.(p)}
                disabled={isActive}
                style={{ opacity: 0.3 + (probability * 0.7) }}
                className={`flex flex-col items-center gap-1.5 flex-shrink-0 group transition-all duration-300 ${isActive ? 'cursor-default' : 'hover:scale-105 active:scale-95'}`}
              >
                <div className={`relative p-0.5 rounded-full border-2 transition-all duration-500 ${isActive ? 'border-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]' : isCurrentlyTalking ? 'border-white animate-pulse' : 'border-transparent'}`}>
                  <Avatar src={p.avatar} name={p.name} species={p.species} size="sm" className="rounded-full w-9 h-9" />
                  {isActive && <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-blue-500 rounded-full border-2 border-[#121216] shadow-sm animate-pulse"></span>}
                  {isCurrentlyTalking && !isActive && <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-white rounded-full border-2 border-[#121216] shadow-sm animate-bounce"></span>}
                </div>
                <span className={`text-[7px] font-black uppercase tracking-widest leading-none ${isActive ? 'text-blue-400' : isCurrentlyTalking ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`}>
                  {p.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>

        <div 
          ref={scrollRef} 
          key={agent.id}
          className="flex-1 overflow-y-auto p-5 space-y-5 no-scrollbar bg-black/20 animate-in fade-in slide-in-from-right-2 duration-500"
        >
          {isConnecting ? (
            <div className="h-full flex flex-col items-center justify-center opacity-40 gap-4">
              <div className="w-12 h-12 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
              <p className="text-[10px] font-black uppercase tracking-widest text-blue-400">Syncing Consciousness...</p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const sender = isUser ? null : activeParticipants.find(p => p.id === msg.agentId) || agent;
              const nameColor = sender ? getSpeakerColor(sender.id) : 'text-blue-400';
              
              return (
                <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                  {!isUser && (
                    <div className="mr-2.5 flex-shrink-0 mt-1">
                      <Avatar src={sender?.avatar || ''} name={sender?.name || ''} species={sender?.species || ''} size="sm" className="rounded-full bg-slate-900 shadow-lg w-7 h-7 border border-white/5" />
                    </div>
                  )}
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed shadow-lg ${isUser ? 'bg-blue-600/50 border border-blue-500/30 text-blue-50 rounded-tr-none' : 'bg-white/10 border border-white/10 text-slate-200 rounded-tl-none'}`}>
                    {!isUser && sender && (
                      <div className={`text-[8px] font-black uppercase tracking-[0.15em] mb-1.5 flex items-center gap-1.5 ${nameColor}`}>
                        <span className={`w-1 h-1 rounded-full ${nameColor.replace('text', 'bg')}`}></span>
                        {sender.name}
                      </div>
                    )}
                    <div className="whitespace-pre-wrap">
                      {msg.text.split(/(\*.*?\*)/).map((part, i) => 
                        part.startsWith('*') && part.endsWith('*') 
                          ? <em key={i} className="text-slate-400/80 italic block my-1 border-l-2 border-slate-500/30 pl-2 text-[11px] font-normal">{part.slice(1,-1)}</em> 
                          : <span key={i}>{part}</span>
                      )}
                    </div>
                    <div className="text-[6px] opacity-20 mt-2 text-right mono font-bold uppercase tracking-widest">{msg.timestamp}</div>
                  </div>
                </div>
              );
            })
          )}
          
          {isTyping && typingAgent && (
            <div className="flex justify-start animate-in fade-in slide-in-from-left-2 duration-300">
              <div className="mr-2.5 flex-shrink-0 mt-1">
                 <Avatar 
                    src={typingAgent.avatar} 
                    name={typingAgent.name} 
                    species="" 
                    size="sm" 
                    className="rounded-full opacity-60 w-7 h-7 border border-white/10" 
                 />
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-none px-4 py-3 shadow-xl">
                <div className="flex flex-col gap-1.5">
                  <div className={`text-[7px] font-black uppercase tracking-widest ${getSpeakerColor(typingAgent.id)} mb-0.5`}>
                    {typingAgent.name.split(' ')[0]} is thinking...
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <span className="w-1.5 h-1.5 bg-blue-500/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-blue-500/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-blue-500/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {!isConnecting && suggestions.length > 0 && !isTyping && (
          <div className="px-5 py-2 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {suggestions.map((text, idx) => (
              <button key={idx} onClick={() => handleSend(text)} className="px-3 py-1.5 glass rounded-full border border-white/10 text-[10px] text-slate-300 hover:bg-white/10 hover:text-white transition-all text-left max-w-full truncate pointer-events-auto">
                {text}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 bg-black/60 border-t border-white/10 pointer-events-auto">
          <form onSubmit={(e) => { e.preventDefault(); handleSend(input); }} className="relative">
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder={isConnecting ? "Connecting..." : t.typeMessage} 
              disabled={isConnecting} 
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-5 pr-12 text-[13px] text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 transition-all shadow-inner disabled:opacity-50" 
            />
            <button 
              type="submit" 
              disabled={isTyping !== null || !input.trim() || isConnecting} 
              className="absolute right-2 top-2 bottom-2 aspect-square rounded-lg bg-blue-600/30 text-blue-400 border border-blue-500/30 flex items-center justify-center hover:bg-blue-600/50 disabled:opacity-0 transition-all"
            >
              <i className="fa-solid fa-arrow-up text-[10px]"></i>
            </button>
          </form>
          <div className="mt-4 flex justify-center">
            <button onClick={onClose} className="text-[8px] font-black text-slate-500 hover:text-red-400 uppercase tracking-[0.2em] transition-all">
              {t.closeLink}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractionModal;
