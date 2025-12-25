
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Agent, WorldState, Weather, ChatMessage, RelationshipType, UserProfile } from './types';
import { INITIAL_AGENTS, INITIAL_WORLD_STATE, ZOOTOPIA_LOCATIONS, SHORT_TERM_GOAL_POOLS } from './constants';
import WorldPanel from './components/WorldPanel';
import Viewport from './components/Viewport';
import AgentInspector from './components/AgentInspector';
import GodConsole from './components/GodConsole';
import InteractionModal from './components/InteractionModal';
import { simulateAgentThinking, generateWorldEvent, generateProactiveMessage } from './services/geminiService';
import { Language, translations } from './translations';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('zh');
  
  // 初始化用户身份
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "New Resident",
    species: "Urban Fox"
  });

  const getRandomInitialState = useCallback((currentLang: Language) => {
    // 1. 随机化世界环境
    const randomLoc = ZOOTOPIA_LOCATIONS[Math.floor(Math.random() * ZOOTOPIA_LOCATIONS.length)];
    const weathers = [Weather.Sunny, Weather.Cloudy, Weather.Rainy, Weather.Stormy, Weather.Snowy];
    const randomWeather = weathers[Math.floor(Math.random() * weathers.length)];
    
    // 随机化时间: 6 AM to 11 PM
    const hours = Math.floor(Math.random() * 17) + 6;
    const minutes = Math.floor(Math.random() * 60).toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours;

    const world: WorldState = {
      ...INITIAL_WORLD_STATE,
      location: randomLoc.name,
      weather: randomWeather,
      targetWeather: randomWeather,
      weatherIntensity: 100,
      time: `${displayHours}:${minutes} ${ampm}`,
      entropy: Math.floor(Math.random() * 40) + 10, // 初始熵值 10-50
      day: Math.floor(Math.random() * 200) + 1
    };

    // 2. 随机化每个智能体的状态
    const agents: Agent[] = INITIAL_AGENTS.map(agent => {
      // 随机分配一个初始地点附近的坐标
      const startLoc = ZOOTOPIA_LOCATIONS[Math.floor(Math.random() * ZOOTOPIA_LOCATIONS.length)];
      
      // 从目标池中随机选择短期目标
      const goalPool = SHORT_TERM_GOAL_POOLS[agent.id] || { en: ["Walking around"], zh: ["街头闲逛"] };
      const goals = goalPool[currentLang === 'zh' ? 'zh' : 'en'];
      const randomGoal = goals[Math.floor(Math.random() * goals.length)];

      return {
        ...agent,
        pos: {
          x: startLoc.pos.x + (Math.random() * 100 - 50),
          y: startLoc.pos.y + (Math.random() * 100 - 50)
        },
        bio: {
          energy: Math.floor(Math.random() * 60) + 40,  // 40-100
          health: Math.floor(Math.random() * 20) + 80,  // 80-100
          mood: Math.floor(Math.random() * 70) + 30,    // 30-100
          pressure: Math.floor(Math.random() * 50),     // 0-50
          social: Math.floor(Math.random() * 80) + 20   // 20-100
        },
        goals: {
          ...agent.goals,
          shortTerm: randomGoal
        },
        currentIntention: randomGoal, // 意图与短期目标对齐
        relationships: [
          ...agent.relationships,
          { 
            targetId: 'user', 
            value: Math.floor(Math.random() * 20) - 10, // 初始对用户好感度 -10 到 10
            type: 'Stranger' as RelationshipType, 
            label: translations[currentLang].tiers.Stranger
          }
        ],
        brainHistory: [], // 清空历史以让系统开始新的自主生成
        chatHistory: []
      };
    });

    return { world, agents };
  }, []);

  const [hasInitialized, setHasInitialized] = useState(false);
  const [world, setWorld] = useState<WorldState>(INITIAL_WORLD_STATE);
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);

  useEffect(() => {
    if (!hasInitialized) {
      const initial = getRandomInitialState(lang);
      setWorld(initial.world);
      setAgents(initial.agents);
      setHasInitialized(true);
    }
  }, [hasInitialized, lang, getRandomInitialState]);

  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>(["SYSTEM: 欢迎来到动物城，新邻居！", "READY: 社区观察系统已就绪。"]);
  const [isPaused, setIsPaused] = useState(false);
  const [showLocations, setShowLocations] = useState(true);
  const [interactAgent, setInteractAgent] = useState<Agent | null>(null);
  const [proactiveMsg, setProactiveMsg] = useState<string | null>(null);
  const [pendingEvent, setPendingEvent] = useState<{ agent: Agent, message: string, category: string } | null>(null);

  const [worldPanelWidth, setWorldPanelWidth] = useState(320);
  const [inspectorWidth, setInspectorWidth] = useState(400);
  const [consoleHeight, setConsoleHeight] = useState(220);

  const worldRef = useRef(world);
  const agentsRef = useRef(agents);
  const langRef = useRef(lang);
  
  useEffect(() => { worldRef.current = world; }, [world]);
  useEffect(() => { agentsRef.current = agents; }, [agents]);
  useEffect(() => { langRef.current = lang; }, [lang]);

  // Handle auto-dismissal of pending event notifications
  useEffect(() => {
    if (pendingEvent) {
      const timer = setTimeout(() => {
        setPendingEvent(null);
      }, 10000); 
      return () => clearTimeout(timer);
    }
  }, [pendingEvent]);

  // Handle auto-dismissal of world last event notification
  useEffect(() => {
    if (world.lastEvent) {
      const timer = setTimeout(() => {
        setWorld(prev => ({ ...prev, lastEvent: undefined, lastEventCategory: undefined }));
      }, 10000); // 10 seconds auto-hide
      return () => clearTimeout(timer);
    }
  }, [world.lastEvent]);

  const addLog = useCallback((msg: string) => {
    setLogs(prev => [msg, ...prev.slice(0, 49)]); 
  }, []);

  const handleTogglePin = useCallback((id: string) => {
    setPinnedIds(prev => prev.includes(id) ? prev.filter(p => p !== id) : [id, ...prev]);
  }, []);

  const handleHideAgent = useCallback((id: string) => {
    setHiddenIds(prev => [...prev, id]);
    if (selectedAgentId === id) setSelectedAgentId(null);
  }, [selectedAgentId]);

  const handleUpdateChatHistory = useCallback((
    agentId: string, 
    history: ChatMessage[], 
    deltas?: { mood: number, pressure: number, social: number, relDelta?: number }
  ) => {
    setAgents(prev => prev.map(a => {
      if (a.id === agentId) {
        const bd = deltas || { mood: 0, pressure: 0, social: 0, relDelta: 0 };
        
        const updatedRelationships = a.relationships.map(rel => {
          if (rel.targetId === 'user') {
            const newValue = Math.max(-100, Math.min(100, rel.value + (bd.relDelta || 0)));
            let newType: RelationshipType = 'Stranger';
            let label = translations[langRef.current].tiers.Stranger;

            if (newValue >= 91) {
              newType = 'Confidant';
              label = translations[langRef.current].tiers.Confidant;
            } else if (newValue >= 61) {
              newType = 'Friend';
              label = translations[langRef.current].tiers.Friend;
            } else if (newValue >= 31) {
              newType = 'Associate';
              label = translations[langRef.current].tiers.Associate;
            } else if (newValue >= 10) {
              newType = 'Acquaintance';
              label = translations[langRef.current].tiers.Acquaintance;
            } else if (newValue < 0) {
              newType = 'Suspicious';
              label = translations[langRef.current].tiers.Suspicious;
            }

            return { ...rel, value: newValue, type: newType, label };
          }
          return rel;
        });

        if (bd.relDelta && bd.relDelta !== 0) {
          addLog(`SOCIAL: [${a.name}] 对 ${userProfile.name} 的印象${bd.relDelta > 0 ? '变好了' : '变差了'} (${bd.relDelta > 0 ? '+' : ''}${bd.relDelta})。`);
        }

        return { 
          ...a, 
          chatHistory: history,
          relationships: updatedRelationships,
          bio: {
            ...a.bio,
            mood: Math.max(0, Math.min(100, a.bio.mood + bd.mood)),
            pressure: Math.max(0, Math.min(100, a.bio.pressure + bd.pressure)),
            social: Math.max(0, Math.min(100, a.bio.social + bd.social))
          }
        };
      }
      return a;
    }));
  }, [addLog, userProfile.name]);

  const triggerThinkingForAgent = useCallback(async (targetAgent: Agent) => {
    if (targetAgent.isThinking) return;
    setAgents(prev => prev.map(a => a.id === targetAgent.id ? { ...a, isThinking: true } : a));
    try {
      const brainUpdate = await simulateAgentThinking(targetAgent, worldRef.current, langRef.current);
      setAgents(prev => prev.map(a => {
        if (a.id === targetAgent.id) {
          const bd = brainUpdate.bioDelta;
          
          if (brainUpdate.intent !== a.currentIntention) {
            addLog(`ACTION: [${a.name}] ${brainUpdate.result.replace(/\*/g, '')}`);
          }

          return {
            ...a,
            isThinking: false,
            currentIntention: brainUpdate.intent,
            idleLoop: brainUpdate.idleLoop || a.idleLoop,
            brainHistory: [...a.brainHistory, brainUpdate].slice(-10),
            bio: {
              ...a.bio,
              energy: Math.max(0, Math.min(100, a.bio.energy + bd.energy)),
              mood: Math.max(0, Math.min(100, a.bio.mood + bd.mood)),
              pressure: Math.max(0, Math.min(100, a.bio.pressure + bd.pressure))
            }
          };
        }
        return a;
      }));
    } catch (err) {
      setAgents(prev => prev.map(a => ({ ...a, isThinking: false })));
    }
  }, [addLog]);

  const triggerRandomEvent = useCallback(async () => {
    try {
      const eventData = await generateWorldEvent(worldRef.current, langRef.current);
      setWorld(prev => ({ 
        ...prev, 
        lastEvent: eventData.event, 
        lastEventCategory: eventData.category,
        entropy: Math.min(100, Math.max(0, prev.entropy + eventData.entropyChange)) 
      }));
      
      const categoryTag = (eventData.category || "EVENT").toUpperCase();
      addLog(`${categoryTag}: ${eventData.event}`);
      
      const speaker = agentsRef.current[Math.floor(Math.random() * agentsRef.current.length)];
      const msg = await generateProactiveMessage(speaker, eventData.event, langRef.current);
      setPendingEvent({ agent: speaker, message: msg, category: eventData.category });
    } catch (error) {
      console.error("Failed to trigger event", error);
    }
  }, [addLog]);

  const advanceTime = useCallback(() => {
    setWorld(prev => {
      const parts = prev.time.split(' ');
      const clock = parts[0].split(':');
      let h = parseInt(clock[0]), m = parseInt(clock[1]) + 1, ampm = parts[1], day = prev.day;
      if (m >= 60) { m = 0; h += 1; if (h === 12) ampm = ampm === 'AM' ? 'PM' : 'AM'; if (h > 12) h = 1; if (ampm === 'AM' && h === 12) day += 1; }
      return { ...prev, time: `${h}:${m.toString().padStart(2, '0')} ${ampm}`, day };
    });
  }, []);

  // 环境更迭循环 (高频处理)
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setWorld(prev => {
        if (prev.weather === prev.targetWeather) return prev;
        const nextIntensity = prev.weatherIntensity - 10;
        if (nextIntensity <= 0) {
          addLog(`ENV: 天气已平稳更迭为 ${prev.targetWeather}`);
          return { ...prev, weather: prev.targetWeather, weatherIntensity: 100 };
        }
        return { ...prev, weatherIntensity: nextIntensity };
      });
    }, 1000); 
    return () => clearInterval(interval);
  }, [isPaused, addLog]);

  // 自主运行：定期挑选智能体思考
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      advanceTime();
      if (Math.random() > 0.985) triggerRandomEvent(); 
      if (Math.random() > 0.75) {
        const availableAgents = agentsRef.current.filter(a => !a.isThinking && !hiddenIds.includes(a.id));
        if (availableAgents.length > 0) {
          const luckyAgent = availableAgents[Math.floor(Math.random() * availableAgents.length)];
          triggerThinkingForAgent(luckyAgent);
        }
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, triggerRandomEvent, advanceTime, triggerThinkingForAgent, hiddenIds]);

  const handleCommand = (cmd: string) => {
    const input = cmd.toLowerCase().trim();
    addLog(`DIRECTOR: 执行干预指令 [${cmd}]`);

    if (input.includes('sunny') || input.includes('sun') || input.includes('晴天')) {
      setWorld(p => ({ ...p, targetWeather: Weather.Sunny, weatherIntensity: Math.min(p.weatherIntensity, 100) }));
      addLog("SYSTEM: 导演请求晴朗天气。正在调节大气参数...");
    } else if (input.includes('rain') || input.includes('雨')) {
      setWorld(p => ({ ...p, targetWeather: Weather.Rainy, weatherIntensity: Math.min(p.weatherIntensity, 100) }));
      addLog("SYSTEM: 导演请求降雨。云层正在聚集...");
    } else if (input.includes('cloudy') || input.includes('阴天')) {
      setWorld(p => ({ ...p, targetWeather: Weather.Cloudy, weatherIntensity: Math.min(p.weatherIntensity, 100) }));
      addLog("SYSTEM: 导演请求多云。光照正在减弱...");
    } else if (input.includes('storm') || input.includes('风暴')) {
      setWorld(p => ({ ...p, targetWeather: Weather.Stormy, weatherIntensity: Math.min(p.weatherIntensity, 100) }));
      addLog("SYSTEM: 导演请求暴风雨。气压急剧下降...");
    } else if (input.includes('snow') || input.includes('雪')) {
      setWorld(p => ({ ...p, targetWeather: Weather.Snowy, weatherIntensity: Math.min(p.weatherIntensity, 100) }));
      addLog("SYSTEM: 导演请求降雪。温度正在调低...");
    } else if (input.includes('event')) {
      triggerRandomEvent();
    } else if (input.includes('pause')) {
      setIsPaused(true);
    } else if (input.includes('resume')) {
      setIsPaused(false);
    }
  };

  const handleUpdateTime = (newTime: string) => setWorld(prev => ({ ...prev, time: newTime }));
  const handleSelectAgent = (id: string) => { setSelectedAgentId(id); const target = agents.find(a => a.id === id); if (target) triggerThinkingForAgent(target); };
  
  const displayAgents = useMemo(() => {
    const filtered = agents.filter(a => !hiddenIds.includes(a.id));
    return [...filtered].sort((a, b) => {
      const aPinned = pinnedIds.includes(a.id);
      const bPinned = pinnedIds.includes(b.id);
      if (aPinned && !bPinned) return -1;
      if (!aPinned && bPinned) return 1;
      return 0;
    });
  }, [agents, pinnedIds, hiddenIds]);

  if (!hasInitialized) return null;

  return (
    <div className="flex h-screen w-screen bg-[#0a0a0c] overflow-hidden">
      <WorldPanel 
        world={world} 
        agents={displayAgents} 
        pinnedIds={pinnedIds}
        selectedId={selectedAgentId} 
        onSelect={handleSelectAgent} 
        onTogglePin={handleTogglePin}
        onHideAgent={handleHideAgent}
        onCommand={handleCommand} 
        onUpdateTime={handleUpdateTime} 
        isPaused={isPaused} 
        onTogglePause={() => setIsPaused(!isPaused)} 
        lang={lang} 
        style={{ width: `${worldPanelWidth}px` }} 
      />
      <div onMouseDown={(e) => { const startX = e.clientX; const startWidth = worldPanelWidth; const onMouseMove = (me: MouseEvent) => setWorldPanelWidth(Math.max(200, Math.min(500, startWidth + (me.clientX - startX)))); const onMouseUp = () => { window.removeEventListener('mousemove', onMouseMove); window.removeEventListener('mouseup', onMouseUp); }; window.addEventListener('mousemove', onMouseMove); window.addEventListener('mouseup', onMouseUp); }} className="resizer-v h-full flex-shrink-0" />
      <div className="flex-1 flex flex-col relative min-w-0">
        <Viewport agents={agents} world={world} selectedId={selectedAgentId} onSelect={handleSelectAgent} lang={lang} showLocations={showLocations} onToggleLocations={() => setShowLocations(!showLocations)} onTriggerEvent={triggerRandomEvent} onUpdateWorldLocation={(loc) => setWorld(p => ({...p, location: loc}))} pendingEvent={pendingEvent} onAcceptEvent={() => { setInteractAgent(pendingEvent!.agent); setProactiveMsg(pendingEvent!.message); setPendingEvent(null); }} onIgnoreEvent={() => setPendingEvent(null)} />
        <div onMouseDown={(e) => { const startY = e.clientY; const startHeight = consoleHeight; const onMouseMove = (me: MouseEvent) => setConsoleHeight(Math.max(120, Math.min(450, startHeight - (me.clientY - startY)))); const onMouseUp = () => { window.removeEventListener('mouseup', onMouseUp); window.removeEventListener('mousemove', onMouseMove); }; window.addEventListener('mousemove', onMouseMove); window.addEventListener('mouseup', onMouseUp); }} className="resizer-h w-full flex-shrink-0" />
        <GodConsole 
          logs={logs} 
          onCommand={handleCommand} 
          lang={lang} 
          style={{ height: `${consoleHeight}px` }} 
        />
      </div>
      <div onMouseDown={(e) => { const startX = e.clientX; const startWidth = inspectorWidth; const onMouseMove = (me: MouseEvent) => setInspectorWidth(Math.max(300, Math.min(600, startWidth - (me.clientX - startX)))); const onMouseUp = () => { window.removeEventListener('mousemove', onMouseMove); window.removeEventListener('mouseup', onMouseUp); }; window.addEventListener('mousemove', onMouseMove); window.addEventListener('mouseup', onMouseUp); }} className="resizer-v h-full flex-shrink-0" />
      <AgentInspector 
        agent={agents.find(a => a.id === selectedAgentId) || null} 
        others={agents} 
        world={world} 
        onSelectAgent={handleSelectAgent} 
        onStartInteraction={(agent) => { setProactiveMsg(null); setInteractAgent(agent); }} 
        lang={lang} 
        style={{ width: `${inspectorWidth}px` }} 
      />
      {interactAgent && <InteractionModal 
        agent={agents.find(a => a.id === interactAgent.id) || interactAgent} 
        allAgents={agents} 
        world={world} 
        lang={lang} 
        proactiveMessage={proactiveMsg || undefined} 
        onUpdateHistory={handleUpdateChatHistory} 
        onSwitchTarget={(a) => setInteractAgent(a)} 
        onClose={() => { setInteractAgent(null); setProactiveMsg(null); }} 
      />}
      <div className="fixed bottom-6 right-6 z-50 flex gap-2">
         <button onClick={() => setLang(l => l === 'zh' ? 'en' : 'zh')} className="px-3 py-1.5 glass rounded-full border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all shadow-xl">{lang === 'zh' ? 'EN' : '中文'}</button>
      </div>
    </div>
  );
};

export default App;
