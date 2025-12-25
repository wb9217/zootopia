
import React from 'react';
import { Agent, MaslowLevel, WorldState } from '../types';
import RelationshipGraph from './RelationshipGraph';
import { translations, Language } from '../translations';
import Avatar from './Avatar';

interface AgentInspectorProps {
  agent: Agent | null;
  others: Agent[];
  world: WorldState;
  onSelectAgent: (id: string) => void;
  onStartInteraction?: (agent: Agent) => void;
  lang: Language;
  style?: React.CSSProperties;
}

const AgentInspector: React.FC<AgentInspectorProps> = ({ agent, others, world, onSelectAgent, onStartInteraction, lang, style }) => {
  const t = translations[lang];

  if (!agent) {
    return (
      <div 
        className="h-full glass border-l border-white/10 flex items-center justify-center p-8 text-center shrink-0"
        style={style}
      >
        <div className="opacity-30">
          <i className="fa-solid fa-crosshairs text-4xl mb-4 text-blue-500"></i>
          <p className="text-sm font-bold uppercase tracking-widest">{t.selectAgent}</p>
        </div>
      </div>
    );
  }

  const heldCriticalItems = world.criticalItems.filter(item => item.holder === agent.name);
  // 移除空闲循环描述中的星号
  const cleanIdleLoop = agent.idleLoop.replace(/\*/g, '');

  return (
    <div 
      className="h-full glass border-l border-white/10 flex flex-col overflow-hidden shrink-0"
      style={style}
    >
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* 模块一：身份与概要 */}
        <section className="p-6 border-b border-white/5 bg-gradient-to-b from-blue-500/10 to-transparent">
          <div className="flex gap-4 items-start">
            <div className="relative shrink-0">
              <Avatar src={agent.avatar} name={agent.name} species={agent.species} size="lg" className="rounded-xl shadow-2xl ring-1 ring-white/20" />
              <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#121216] ${agent.isThinking ? 'bg-amber-400 thinking-glow shadow-[0_0_10px_#fbbf24]' : 'bg-green-500 shadow-[0_0_10px_#22c55e]'}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-0.5">
                <h1 className="text-xl font-bold tracking-tighter truncate leading-tight text-white">{agent.name}</h1>
                <div className="flex items-center gap-2">
                  {onStartInteraction && (
                    <button 
                      onClick={() => onStartInteraction(agent)}
                      title={t.syncSensory}
                      className="w-7 h-7 rounded-lg bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 flex items-center justify-center transition-all group active:scale-90"
                    >
                      <i className="fa-solid fa-comments text-[10px] text-blue-400 group-hover:text-blue-200"></i>
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-blue-400 font-bold uppercase tracking-widest truncate mb-2">{agent.occupation}</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-1.5 py-0.5 rounded bg-white/5 text-[8px] uppercase font-black text-slate-400 border border-white/10">{agent.species}</span>
                <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-[8px] uppercase font-black text-indigo-400 border border-indigo-500/20">{agent.mbti}</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-[8px] uppercase font-black text-amber-500 border border-amber-500/20">{agent.appearance} SKIN</span>
              </div>
            </div>
          </div>
        </section>

        <div className="p-6 space-y-10">
          {/* 模块二：角色状态与情感需求 */}
          <section className="space-y-6">
            <div>
              <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <i className="fa-solid fa-gauge-high text-blue-500"></i>
                {t.agentStatus}
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: t.energy, val: agent.bio.energy, color: 'blue' },
                  { label: t.health, val: agent.bio.health, color: 'red' },
                  { label: t.pressure, val: agent.bio.pressure, color: 'orange' },
                  { label: t.mood, val: agent.bio.mood, color: 'purple' },
                  { label: t.social, val: agent.bio.social, color: 'indigo' },
                  { label: 'MASLOW', val: agent.maslowFocus, color: 'cyan', isText: true }
                ].map((stat, i) => (
                  <div key={i} className={`bg-${stat.color}-500/5 border border-${stat.color}-500/10 p-3 rounded-lg text-center`}>
                    <p className={`text-[8px] uppercase text-${stat.color}-400 font-bold mb-1`}>{stat.label}</p>
                    <p className={`text-sm font-black text-white ${stat.isText ? 'text-[9px] truncate px-1' : ''}`}>
                      {stat.isText ? stat.val : `${Math.round(stat.val as number)}%`}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                <i className="fa-solid fa-brain text-slate-400"></i>
                {t.emotionalNeeds}
              </h3>
              <div className="flex flex-wrap gap-2">
                {agent.emotionalNeeds.map((need, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-slate-300 text-[9px] font-bold">
                    {need}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* 模块三：人格与目标 */}
          <section className="space-y-6">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <i className="fa-solid fa-bullseye text-purple-500"></i>
              {t.personaSection} & {t.goalStack}
            </h2>

            <div className="bg-white/5 rounded-xl p-4 border border-white/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-5">
                 <i className="fa-solid fa-fingerprint text-4xl"></i>
              </div>
              <div className="space-y-4 relative z-10">
                 <div>
                   <p className="text-[8px] uppercase text-blue-400 font-black mb-1">{t.surface}</p>
                   <p className="text-xs text-slate-200 leading-relaxed font-medium">{agent.persona.surface}</p>
                 </div>
                 <div className="pt-3 border-t border-white/5">
                   <p className="text-[8px] uppercase text-purple-400 font-black mb-1">{t.core}</p>
                   <p className="text-xs text-slate-400 italic leading-relaxed">"{agent.persona.core}"</p>
                 </div>
              </div>
            </div>

            <div className="space-y-4 relative ml-2 border-l border-white/10 pl-5">
              {[
                { label: t.longTerm, val: agent.goals.longTerm, color: 'bg-indigo-500', text: 'text-indigo-400' },
                { label: t.midTerm, val: agent.goals.midTerm, color: 'bg-blue-500', text: 'text-blue-400' },
                { label: t.shortTerm, val: agent.goals.shortTerm, color: 'bg-emerald-500', text: 'text-emerald-400' }
              ].map((goal, idx) => (
                <div key={idx} className="relative py-1">
                  <div className={`absolute -left-[25px] top-2 w-2 h-2 rounded-full ${goal.color} ring-4 ring-[#0a0a0c] z-10`} />
                  <p className={`text-[8px] uppercase ${goal.text} font-black tracking-widest mb-1`}>{goal.label}</p>
                  <p className="text-xs text-slate-200 font-medium leading-snug">{goal.val}</p>
                  
                  {/* 空闲行为：仅在短期目标下显示 */}
                  {goal.label === t.shortTerm && (
                    <div className="mt-3 p-3 rounded-lg bg-black/40 border border-white/5">
                      <div className="flex items-center gap-2 mb-1">
                        <i className="fa-solid fa-rotate text-[8px] text-slate-500"></i>
                        <span className="text-[8px] uppercase text-slate-500 font-black tracking-widest">{t.idleLoop}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 italic leading-relaxed">"{cleanIdleLoop}"</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 模块四：技能矩阵 */}
          <section className="space-y-4">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <i className="fa-solid fa-bolt text-amber-400"></i>
              技能矩阵
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {agent.skills.map(skill => (
                <div key={skill.name} className="bg-black/40 p-3 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase truncate pr-2">{skill.name}</span>
                  <span className="text-xs font-black text-blue-400 shrink-0">L{skill.level}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 模块五：资产概览 */}
          <section className="space-y-4">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <i className="fa-solid fa-briefcase text-emerald-500"></i>
              资产概览
            </h2>
            
            <div className="bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-xl flex justify-between items-center">
               <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                   <i className="fa-solid fa-coins text-emerald-400 text-xs"></i>
                 </div>
                 <div>
                   <p className="text-[8px] uppercase text-emerald-500 font-black">流动资产 Wealth</p>
                   <p className="text-lg font-black text-emerald-400 mono tracking-tighter">${Math.round(agent.wealth).toLocaleString()}</p>
                 </div>
               </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
               <p className="text-[8px] uppercase text-slate-500 font-black tracking-widest mb-3 flex items-center gap-2">
                 <i className="fa-solid fa-box-open text-[10px]"></i>
                 持有物品清单
               </p>
               <div className="flex flex-wrap gap-2">
                 {agent.items.map((item, i) => (
                   <span key={i} className="px-2 py-1 bg-black/40 border border-white/5 text-[10px] text-slate-300 rounded font-medium">
                     {item}
                   </span>
                 ))}
                 {heldCriticalItems.map((item, i) => (
                   <span key={`crit-${i}`} className="px-2 py-1 bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-400 rounded font-bold">
                     <i className="fa-solid fa-key text-[8px] mr-1"></i>
                     {item.name}
                   </span>
                 ))}
               </div>
            </div>
          </section>

          {/* 模块六：社交拓扑图 */}
          <section className="space-y-4">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <i className="fa-solid fa-network-wired text-indigo-500"></i>
              {t.socialTopology}
            </h2>
            <div className="pt-2">
               <RelationshipGraph agent={agent} others={others} onSelect={onSelectAgent} />
            </div>
          </section>

          {/* 模块七：系统日志 / 认知处理流 */}
          <section className="pb-12">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                <i className="fa-solid fa-terminal text-emerald-500"></i>
                {t.cognitionStream}
              </h2>
            </div>
            <div className="space-y-3">
              {agent.brainHistory.length > 0 ? (
                agent.brainHistory.slice(-4).reverse().map((tick, idx) => (
                  <div key={tick.id} className={`bg-black/40 border border-white/5 rounded-xl p-4 mono text-[10px] ${idx === 0 ? 'ring-1 ring-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]' : 'opacity-40'}`}>
                    <div className="flex justify-between items-center mb-3 border-b border-white/5 pb-2">
                       <span className="text-slate-500">{tick.timestamp}</span>
                       <span className="text-blue-400 font-bold uppercase tracking-tighter">{tick.intent}</span>
                    </div>
                    <div className="space-y-2">
                        {tick.reasoning.map((step, sIdx) => (
                          <div key={sIdx} className="text-slate-400 flex gap-2 items-start">
                            <span className="text-blue-600/50 shrink-0">[{sIdx+1}]</span>
                            <span className="leading-relaxed break-words whitespace-normal">{step}</span>
                          </div>
                        ))}
                    </div>
                    <div className="mt-3 pt-2 border-t border-white/5 flex justify-between items-center">
                       <span className="text-[8px] text-slate-600">STATE::STABLE</span>
                       <span className="text-emerald-500/80 italic text-right">{tick.result}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center border border-dashed border-white/10 rounded-2xl">
                  <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">{t.waiting}</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AgentInspector;
