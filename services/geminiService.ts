
import { GoogleGenAI, Type } from "@google/genai";
import { Agent, WorldState, BrainTick, ChatMessage } from "../types";
import { Language } from "../translations";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * 生成动态开场白 - 极简活人感版
 */
export async function generateDynamicGreeting(
  agent: Agent, 
  world: WorldState, 
  companions: Agent[],
  lang: Language
): Promise<string> {
  const model = 'gemini-3-flash-preview';
  
  const prompt = `
    角色: ${agent.name} (${agent.species})
    风格: ${agent.persona.speechStyle}
    情境: ${world.location}, ${world.weather}
    状态: 心情 ${agent.bio.mood}
    
    任务: 观测者连接，说出第一句话（15字内）。包含一个*动作*。
    要求: 禁止在句首使用逗号、省略号或其他不必要的标点。
    语言: ${lang === 'zh' ? '中文' : 'English'}。
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { 
        temperature: 1.0,
        thinkingConfig: { thinkingBudget: 0 } 
      }
    });
    return response.text.trim().replace(/^[，,。\.]+/g, '');
  } catch (error) {
    return lang === 'zh' ? "*扫了一眼* 嘿，有事？" : "*Glances up* Hey, need something?";
  }
}

/**
 * 生成推荐回答
 */
export async function generateSuggestedReplies(
  agent: Agent,
  world: WorldState,
  history: ChatMessage[],
  lang: Language
): Promise<string[]> {
  const model = 'gemini-3-flash-preview';
  const lastMsg = history[history.length - 1]?.text || "";

  const prompt = `
    为用户生成3个极简互动建议（8字内）。
    对方角色: ${agent.name}
    刚才ta说: "${lastMsg}"
    返回 JSON 数组。
    语言: ${lang === 'zh' ? '中文' : 'English'}。
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } },
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    return lang === 'zh' ? ["嗯，然后呢？", "关于刚才那事...", "你先忙吧"] : ["Go on...", "About that...", "See ya"];
  }
}

/**
 * 生成世界突发事件
 */
export async function generateWorldEvent(world: WorldState, lang: Language): Promise<{ event: string, entropyChange: number, category: string }> {
  const model = 'gemini-3-flash-preview';
  
  const scopes = [
    "Global (City-wide news, major infrastructure, economy)",
    "Organizational (ZPD internal affairs, City Hall drama, Mafia dealings)",
    "Domestic/Family (Hopps farm issues, private celebrations, household mishaps)",
    "Local/Hyper-local (A specific shop's grand opening, a street musician, a broken bench)",
    "Individual (A specific mammal's stroke of luck or minor accident)",
    "Ecological/Biological (Rare plants blooming, micro-climate shifts, insect migrations)",
    "Abstract/Meta (Collective mood shifts, rumors spreading through whispers)"
  ];
  const selectedScope = scopes[Math.floor(Math.random() * scopes.length)];

  const prompt = `
    当前环境: 
    - 地点: ${world.location}
    - 状态: 熵值 ${world.entropy}%
    - 预选尺度: ${selectedScope}
    
    任务: 为《疯狂动物城》模拟系统生成一个极具随机性的突发事件。
    要求:
    1. 字数极简（20字内）。
    2. 返回 JSON。
    语言: ${lang === 'zh' ? '中文' : 'English'}。
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            event: { type: Type.STRING },
            entropyChange: { type: Type.NUMBER, description: "对世界熵值的影响，-25到+35" },
            category: { type: Type.STRING }
          },
          required: ["event", "entropyChange", "category"]
        },
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    const data = JSON.parse(response.text);
    return {
      event: data.event,
      entropyChange: data.entropyChange || 0,
      category: data.category || "General"
    };
  } catch (error) {
    return { 
      event: lang === 'zh' ? "中心广场的巨型屏幕突然开始循环播放夏奇拉的MV" : "The giant screen in Savanna Central starts looping Gazelle's MV", 
      entropyChange: 5,
      category: "Global"
    };
  }
}

/**
 * 生成主动消息
 */
export async function generateProactiveMessage(agent: Agent, event: string, lang: Language): Promise<string> {
  const model = 'gemini-3-flash-preview';
  const prompt = `角色: ${agent.name} | 事件: ${event}. 针对事件说一句话(12字内,含动作). 禁止句首使用逗号. ${lang === 'zh' ? '中文' : 'English'}`;
  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { 
        temperature: 0.9,
        thinkingConfig: { thinkingBudget: 0 } 
      }
    });
    return response.text.trim().replace(/^[，,。\.]+/g, '');
  } catch (error) {
    return lang === 'zh' ? "*嘀咕* 真是乱糟糟的一天。" : "*Mumbles* What a messy day.";
  }
}

/**
 * 深度对话逻辑
 */
export async function chatWithAgents(
  target: Agent, 
  companions: Agent[], 
  world: WorldState, 
  history: ChatMessage[], 
  lang: Language
): Promise<{ responses: Array<{agentId: string, text: string}>, bioDelta: { mood: number, pressure: number, social: number } }> {
  const model = 'gemini-3-flash-preview'; 
  
  const idMap = [target, ...companions].map(a => `${a.name}: ${a.id}`).join('\n');

  const systemInstruction = `
    你是动物城模拟引擎。
    
    ## 参与者映射
    ${idMap}
    
    ## 交互准则
    1. **角色辨识**: 必须使用准确的 ID。
    2. **句法规范**: 禁止在对话内容的句首使用逗号、句号、省略号或其他任何形式的前缀标点。对话必须直接以文字或动作描述（*星号包裹*）开始。
    3. **风格**: 极简（25字内）、极具个性化、必须包含*动作描述*。
    4. **生物评价**: 仅评估对话对主对象 ${target.name} 的生物指标影响。
    
    必须返回 JSON。
  `;

  const prompt = `对话记录历史: \n${history.map(h => `${h.role === 'user' ? '【访客】' : h.agentId}: ${h.text}`).join('\n')}`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            responses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  agentId: { type: Type.STRING },
                  text: { type: Type.STRING }
                },
                required: ["agentId", "text"]
              }
            },
            bioDelta: {
              type: Type.OBJECT,
              properties: {
                mood: { type: Type.NUMBER },
                pressure: { type: Type.NUMBER },
                social: { type: Type.NUMBER }
              },
              required: ["mood", "pressure", "social"]
            }
          },
          required: ["responses", "bioDelta"]
        },
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    
    const result = JSON.parse(response.text);
    // 后置清理，确保即便模型违规也能在 UI 侧修正
    result.responses = result.responses.map((r: any) => ({
      ...r,
      text: r.text.trim().replace(/^[，,。\.]+/g, '')
    }));
    
    return result;
  } catch (err) {
    return { 
      responses: [{ agentId: target.id, text: "*扫了你一眼* 嗯？你说什么？" }], 
      bioDelta: { mood: 0, pressure: 0, social: 1 } 
    };
  }
}

/**
 * 智能体思维模拟
 */
export async function simulateAgentThinking(agent: Agent, world: WorldState, lang: Language): Promise<BrainTick & { idleLoop: string, bioDelta: { mood: number, energy: number, pressure: number } }> {
  const model = 'gemini-3-flash-preview'; 
  const prompt = `模拟 ${agent.name} 的思维。计算 bioDelta。返回 JSON。`;
  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            perception: {
              type: Type.OBJECT,
              properties: {
                sight: { type: Type.STRING },
                hearing: { type: Type.STRING },
                taste: { type: Type.STRING },
                environment: { type: Type.STRING }
              }
            },
            memories: { type: Type.ARRAY, items: { type: Type.STRING } },
            reasoningSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            intent: { type: Type.STRING },
            result: { type: Type.STRING },
            expression: { type: Type.STRING },
            idleLoop: { type: Type.STRING },
            wealthChange: { type: Type.NUMBER },
            bioDelta: {
              type: Type.OBJECT,
              properties: {
                mood: { type: Type.NUMBER },
                energy: { type: Type.NUMBER },
                pressure: { type: Type.NUMBER }
              }
            }
          }
        },
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    const data = JSON.parse(response.text);
    return {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      perception: data.perception,
      memories: data.memories,
      reasoning: data.reasoningSteps,
      intent: data.intent,
      result: data.result,
      expression: data.expression,
      idleLoop: data.idleLoop,
      wealthChange: data.wealthChange || 0,
      bioDelta: data.bioDelta || { mood: 0, energy: -1, pressure: 1 }
    };
  } catch (error) {
    return {
      id: "fallback",
      timestamp: new Date().toLocaleTimeString(),
      perception: { sight: "周围", hearing: "嘈杂", taste: "无", environment: "正常" },
      memories: ["保持现状"],
      reasoning: ["常规检查"],
      intent: agent.currentIntention,
      result: agent.idleLoop,
      expression: "Neutral",
      idleLoop: agent.idleLoop,
      wealthChange: 0,
      bioDelta: { mood: 0, energy: -1, pressure: 0 }
    };
  }
}
