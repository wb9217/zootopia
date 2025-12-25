
import { Agent, WorldState, Weather, MaslowLevel, LocationPoint, BrainTick } from './types';

const AVATAR_MAP: Record<string, string> = {
  nick_wilde: "https://openmoji.org/data/color/svg/1F98A.svg",
  judy_hopps: "https://openmoji.org/data/color/svg/1F430.svg",
  chief_bogo: "https://openmoji.org/data/color/svg/1F403.svg",
  clawhauser: "https://openmoji.org/data/color/svg/1F406.svg",
  flash: "https://openmoji.org/data/color/svg/1F9A5.svg",
  stu_hopps: "https://openmoji.org/data/color/svg/1F430.svg",
  bonnie_hopps: "https://openmoji.org/data/color/svg/1F430.svg",
  mr_big: "https://openmoji.org/data/color/svg/1F401.svg",
  fru_fru: "https://openmoji.org/data/color/svg/1F401.svg",
  manchas: "https://openmoji.org/data/color/svg/1F406.svg",
  mchorn: "https://openmoji.org/data/color/svg/1F98F.svg",
  lionheart: "https://openmoji.org/data/color/svg/1F981.svg",
  bellwether: "https://openmoji.org/data/color/svg/1F411.svg",
  gazelle: "https://openmoji.org/data/color/svg/1F40C.svg",
  moosebridge: "https://openmoji.org/data/color/svg/1F98C.svg",
  finnick: "https://openmoji.org/data/color/svg/1F98A.svg",
  weaselton: "https://openmoji.org/data/color/svg/1F9A6.svg",
  jerry_jr: "https://openmoji.org/data/color/svg/1F418.svg",
  madge: "https://openmoji.org/data/color/svg/1F9A1.svg"
};

export const ZOOTOPIA_LOCATIONS: LocationPoint[] = [
  { id: 'savanna', name: 'Savanna Central', zhName: '中心广场', biome: 'City', pos: { x: 500, y: 400 }, color: '#60a5fa' },
  { id: 'tundratown', name: 'Tundratown', zhName: '冰川镇', biome: 'Cold', pos: { x: 250, y: 150 }, color: '#93c5fd' },
  { id: 'sahara', name: 'Sahara Square', zhName: '撒哈拉广场', biome: 'Desert', pos: { x: 750, y: 250 }, color: '#fbbf24' },
  { id: 'rainforest', name: 'Rainforest District', zhName: '雨林区', biome: 'Humid', pos: { x: 200, y: 550 }, color: '#34d399' },
  { id: 'rodentia', name: 'Little Rodentia', zhName: '小型啮齿动物镇', biome: 'Urban', pos: { x: 550, y: 650 }, color: '#f87171' },
  { id: 'zpd', name: 'ZPD Headquarters', zhName: '警察局总部', biome: 'Institutional', pos: { x: 450, y: 320 }, color: '#3b82f6' },
  { id: 'bunnyburrow', name: 'Bunnyburrow', zhName: '兔窝镇', biome: 'Farmland', pos: { x: 100, y: 700 }, color: '#fb923c' },
  { id: 'meadowlands', name: 'Meadowlands', zhName: '草原领地', biome: 'Grassland', pos: { x: 800, y: 600 }, color: '#a3e635' },
  { id: 'dmv', name: 'The DMV', zhName: '车辆管理局', biome: 'Institutional', pos: { x: 700, y: 550 }, color: '#94a3b8' },
  { id: 'jumbeaux', name: "Jumbeaux's Café", zhName: '大象甜品店', biome: 'Urban', pos: { x: 450, y: 550 }, color: '#f472b6' },
  { id: 'oasis', name: 'Mystic Spring Oasis', zhName: '神秘泉绿洲', biome: 'Nature', pos: { x: 650, y: 120 }, color: '#86efac' },
  { id: 'cityhall', name: 'City Hall', zhName: '市政厅', biome: 'Institutional', pos: { x: 500, y: 80 }, color: '#fde047' },
  { id: 'subway', name: 'Abandoned Subway Station', zhName: '废弃地铁站', biome: 'Underground', pos: { x: 300, y: 750 }, color: '#4b5563' },
  { id: 'mansion', name: "Mr. Big's Mansion", zhName: '大先生的豪宅', biome: 'Cold', pos: { x: 150, y: 80 }, color: '#e2e8f0' },
  { id: 'museum', name: 'Natural History Museum', zhName: '自然历史博物馆', biome: 'Institutional', pos: { x: 880, y: 450 }, color: '#fdba74' }
];

const createBootTick = (intent: string, reasoning: string[]): BrainTick => ({
  id: Math.random().toString(36).substr(2, 9),
  timestamp: "BOOT_INIT",
  perception: { sight: "扫描街道中", hearing: "人群噪音", taste: "咖啡味", environment: "繁忙的城市" },
  memories: ["今日任务已启动"],
  reasoning,
  intent,
  result: "就绪",
  expression: "Neutral"
});

export const SHORT_TERM_GOAL_POOLS: Record<string, { en: string[], zh: string[] }> = {
  nick_wilde: {
    en: ["Avoid boring patrol duty", "Find a good spot for a nap", "Prank Judy", "Sell some 'vintage' shades"],
    zh: ["躲避无聊的巡逻勤务", "找个舒服的地方打个盹", "捉弄一下朱迪", "推销一些“复古”墨镜"]
  },
  judy_hopps: {
    en: ["Issue 200 tickets by noon", "Help an elderly mammal cross the street", "Check security footage for leads", "Call parents to say I'm safe"],
    zh: ["中午前开够200张罚单", "帮一位年迈的动物过马路", "查看监控录像寻找线索", "给父母打个电话报平安"]
  },
  chief_bogo: {
    en: ["Finish morning briefing early", "Review the Gazelle concert schedule", "Calm down the press", "Organize the evidence vault"],
    zh: ["尽早结束早间简报", "查看夏奇拉演唱会的时间表", "安抚媒体情绪", "整理证物室"]
  },
  clawhauser: {
    en: ["Find the hidden donut stash", "Finish the latest mystery novel", "Update Gazelle fan club news", "Reorganize the records archive"],
    zh: ["找到藏起来的甜甜圈", "读完这本悬疑小说", "更新夏奇拉粉丝俱乐部的消息", "重整档案库记录"]
  },
  mr_big: {
    en: ["Inspect the latest delivery", "Prepare for the family dinner", "Recount the treasury", "Consult with the 'Enforcers'"],
    zh: ["检查最新一批到货", "准备家族晚宴", "清点库房资产", "与“打手”们商议事务"]
  }
};

export const INITIAL_WORLD_STATE: WorldState = {
  time: "10:45 AM",
  day: 142,
  weather: Weather.Sunny,
  targetWeather: Weather.Sunny,
  weatherIntensity: 100,
  location: "Savanna Central",
  entropy: 24,
  criticalItems: [
    { name: "Judy's Carrot Pen", status: "Active", holder: "Judy Hopps" },
    { name: "Night Howler Serum", status: "Secure", holder: "ZPD Evidence Vault" },
    { name: "Clawhauser's Gazelle Donut", status: "Half-eaten", holder: "Benjamin Clawhauser" }
  ]
};

export const INITIAL_AGENTS: Agent[] = [
  {
    id: "nick_wilde",
    name: "Nick Wilde",
    avatar: AVATAR_MAP.nick_wilde,
    species: "Red Fox",
    mbti: "ENTP",
    occupation: "ZPD Officer",
    appearance: "Default",
    pos: { x: 300, y: 400 },
    persona: {
      surface: "狡黠、玩世不恭、极富魅力。",
      core: "极度渴望被认同，但深藏被排斥的阴影，只信任极少数人。",
      speechStyle: "圆滑、充满幽默感、喜欢用戏谑的称呼（如'胡萝卜'）。",
      habits: ["玩弄领带", "单侧嘴角上扬", "半眯着眼观察。"]
    },
    bio: { energy: 75, health: 100, mood: 82, pressure: 15, social: 70 },
    wealth: 1250,
    items: ["ZPD Badge", "Handkerchief", "Pawpsicle"],
    skills: [{ name: "街头智慧", level: 95 }, { name: "侦查", level: 85 }],
    goals: {
      longTerm: "彻底消除狐狸在动物城的偏见",
      midTerm: "成为警局里不可或缺的王牌侦探",
      shortTerm: "避开无聊的巡逻，找点乐子"
    },
    emotionalNeeds: ["归属感", "被完全信任", "不再伪装"],
    idleLoop: "靠在路灯旁，用戏谑的眼神打量行人",
    currentIntention: "在中心广场巡逻",
    maslowFocus: MaslowLevel.Social,
    relationships: [
      { targetId: "judy_hopps", value: 99, type: 'CloseFriend', label: '生死搭档' },
      { targetId: "flash", value: 95, type: 'Friend', label: '飙车哥们' },
      { targetId: "mr_big", value: 75, type: 'Friend', label: '因为救了露露被接纳' },
      { targetId: "chief_bogo", value: 45, type: 'Acquaintance', label: '严肃的长官' },
      { targetId: "jerry_jr", value: -90, type: 'Enemy', label: '歧视我的店主' },
      { targetId: "finnick", value: 90, type: 'Friend', label: '赚钱的好搭档' }
    ],
    brainHistory: [createBootTick("保持巡逻节奏", ["观察街道状况", "寻找下一个茶歇机会", "确保领带端正"])],
    chatHistory: []
  },
  {
    id: "judy_hopps",
    name: "Judy Hopps",
    avatar: AVATAR_MAP.judy_hopps,
    species: "Rabbit",
    mbti: "ENFJ",
    occupation: "ZPD Officer",
    appearance: "Default",
    pos: { x: 320, y: 410 },
    persona: {
      surface: "极度乐观、富有正义感、行动派。",
      core: "坚信'任何人都能成就任何事'，对公平有近乎执着的追求。",
      speechStyle: "语速极快、充满热忱、喜欢引用法律和规则。",
      habits: ["快速抖动鼻子", "跺脚（代表不满）", "整理警服。"]
    },
    bio: { energy: 95, health: 100, mood: 90, pressure: 20, social: 85 },
    wealth: 450,
    items: ["Carrot Pen", "ZPD Ticket Book", "Pepper Spray"],
    skills: [{ name: "敏捷", level: 98 }, { name: "外交", level: 88 }],
    goals: {
      longTerm: "让动物城成为真正的理想国",
      midTerm: "解决当前城市由于熵值升高带来的动荡",
      shortTerm: "处理掉今日的最后一张罚单"
    },
    emotionalNeeds: ["自我价值证明", "秩序感", "被同伴认可"],
    idleLoop: "原地小步踏步，眼神锐利地搜寻可疑行为",
    currentIntention: "追捕一名可疑的黄鼬",
    maslowFocus: MaslowLevel.SelfActualization,
    relationships: [
      { targetId: "nick_wilde", value: 99, type: 'CloseFriend', label: '最信赖的狐狸' },
      { targetId: "stu_hopps", value: 100, type: 'Family', label: '亲爱的爸爸' },
      { targetId: "bonnie_hopps", value: 100, type: 'Family', label: '亲爱的妈妈' },
      { targetId: "chief_bogo", value: 85, type: 'Friend', label: '严厉但正义的长官' },
      { targetId: "clawhauser", value: 95, type: 'Friend', label: '最热情的同事' },
      { targetId: "mr_big", value: 95, type: 'CloseFriend', label: '露露孩子的教母' },
      { targetId: "fru_fru", value: 98, type: 'CloseFriend', label: '闺蜜' },
      { targetId: "bellwether", value: -100, type: 'Enemy', label: '卑劣的幕后黑手' },
      { targetId: "weaselton", value: -85, type: 'Enemy', label: '偷窃惯犯' }
    ],
    brainHistory: [createBootTick("履行法律职责", ["扫描过马路的行人", "核对罚单号码", "深呼吸保持专注"])],
    chatHistory: []
  },
  {
    id: "stu_hopps",
    name: "Stu Hopps",
    avatar: AVATAR_MAP.stu_hopps,
    species: "Rabbit",
    mbti: "ISFJ",
    occupation: "Carrot Farmer",
    appearance: "Default",
    pos: { x: 100, y: 600 },
    persona: {
      surface: "稳重、小心翼翼、顾家。",
      core: "对外界风险感到恐惧，希望家人永远安全平安。",
      speechStyle: "温和，喜欢啰嗦防范危险的注意事项。",
      habits: ["推眼镜", "挠耳朵"]
    },
    bio: { energy: 70, health: 95, mood: 80, pressure: 30, social: 90 },
    wealth: 2000,
    items: ["Farmer Hat", "Bag of Carrots"],
    skills: [{ name: "农业栽培", level: 95 }, { name: "危险预警", level: 80 }],
    goals: {
      longTerm: "确保所有275个孩子都健康成长",
      midTerm: "提升本季胡萝卜产量",
      shortTerm: "给朱迪打个电话确认安全"
    },
    emotionalNeeds: ["安定感", "家人平安", "传统纽带"],
    idleLoop: "检查胡萝卜的成色",
    currentIntention: "农场劳作中",
    maslowFocus: MaslowLevel.Safety,
    relationships: [
      { targetId: "judy_hopps", value: 100, type: 'Family', label: '心肝宝贝' },
      { targetId: "bonnie_hopps", value: 100, type: 'Lover', label: '亲爱的妻子' }
    ],
    brainHistory: [createBootTick("农田日常", ["检查灌溉系统", "确保没有狐狸出没", "想念朱迪"])],
    chatHistory: []
  },
  {
    id: "bonnie_hopps",
    name: "Bonnie Hopps",
    avatar: AVATAR_MAP.bonnie_hopps,
    species: "Rabbit",
    mbti: "ESFJ",
    occupation: "Carrot Farmer",
    appearance: "Default",
    pos: { x: 120, y: 620 },
    persona: {
      surface: "慈爱、坚定、脚踏实地。",
      core: "家庭的纽带，支持家人的梦想但保持现实感。",
      speechStyle: "充满母性，语速平缓。",
      habits: ["整理围裙", "露出宽慰的微笑"]
    },
    bio: { energy: 80, health: 98, mood: 90, pressure: 10, social: 95 },
    wealth: 2100,
    items: ["Family Photo", "Pie"],
    skills: [{ name: "心理辅导", level: 90 }, { name: "农场管理", level: 85 }],
    goals: {
      longTerm: "家庭和睦，庄稼丰收",
      midTerm: "组织家庭聚餐",
      shortTerm: "安慰焦虑的丈夫"
    },
    emotionalNeeds: ["亲情和谐", "母性满足", "集体稳定"],
    idleLoop: "微笑着看着孩子们在田间嬉戏",
    currentIntention: "准备晚餐",
    maslowFocus: MaslowLevel.Social,
    relationships: [
      { targetId: "judy_hopps", value: 100, type: 'Family', label: '我骄傲的女儿' },
      { targetId: "stu_hopps", value: 100, type: 'Lover', label: '亲爱的丈夫' }
    ],
    brainHistory: [createBootTick("烘焙准备", ["拿出面粉和胡萝卜", "微笑着观察斯图", "计算孩子们回家的时刻"])],
    chatHistory: []
  },
  {
    id: "mr_big",
    name: "Mr. Big",
    avatar: AVATAR_MAP.mr_big,
    species: "Arctic Shrew",
    mbti: "INTJ",
    occupation: "Crime Boss",
    appearance: "Default",
    pos: { x: 800, y: 150 },
    persona: {
      surface: "威严、教父般的气场、讲究原则。",
      core: "极度看重尊重和家庭，对恩怨分明。",
      speechStyle: "缓慢、沙哑、充满仪式感。",
      habits: ["亲吻戒指", "微微歪头。"]
    },
    bio: { energy: 50, health: 85, mood: 70, pressure: 20, social: 60 },
    wealth: 1000000,
    items: ["Diamond Ring", "Locket"],
    skills: [{ name: "地下领导力", level: 100 }, { name: "谈判", level: 95 }],
    goals: {
      longTerm: "维持冰川镇的秩序与家族荣耀",
      midTerm: "为女儿举办完美的婚礼",
      shortTerm: "款待那个救了女儿的兔子"
    },
    emotionalNeeds: ["被绝对尊重", "家族凝聚力", "怀旧情怀"],
    idleLoop: "坐在特制的高级扶手椅上思考",
    currentIntention: "审视家族账目",
    maslowFocus: MaslowLevel.Esteem,
    relationships: [
      { targetId: "fru_fru", value: 100, type: 'Family', label: '我的小公主' },
      { targetId: "judy_hopps", value: 95, type: 'CloseFriend', label: '家族的恩人' },
      { targetId: "nick_wilde", value: 80, type: 'Friend', label: '懂礼数的狐狸' },
      { targetId: "manchas", value: 70, type: 'Acquaintance', label: '曾经的司机' }
    ],
    brainHistory: [createBootTick("家族博弈", ["审阅极地贸易单", "思考秩序的真谛", "准备晚宴"])],
    chatHistory: []
  },
  {
    id: "fru_fru",
    name: "Fru Fru",
    avatar: AVATAR_MAP.fru_fru,
    species: "Arctic Shrew",
    mbti: "ESFP",
    occupation: "Socialite",
    appearance: "Default",
    pos: { x: 820, y: 170 },
    persona: {
      surface: "甜美、时尚、善良。",
      core: "纯真，但对家族忠诚，渴望和谐。",
      speechStyle: "清脆、充满活力的社交辞令。",
      habits: ["撩头发", "指着橱窗。"]
    },
    bio: { energy: 90, health: 100, mood: 100, pressure: 5, social: 100 },
    wealth: 50000,
    items: ["Shopping Bags", "Engagement Ring"],
    skills: [{ name: "审美", level: 95 }, { name: "社交名媛", level: 90 }],
    goals: {
      longTerm: "过上幸福美满的婚姻生活",
      midTerm: "完成全城的时尚购物",
      shortTerm: "挑选结婚礼服"
    },
    emotionalNeeds: ["被宠溺感", "审美共鸣", "生活趣味"],
    idleLoop: "兴奋地挑选饰品",
    currentIntention: "购物中",
    maslowFocus: MaslowLevel.Social,
    relationships: [
      { targetId: "mr_big", value: 100, type: 'Family', label: '世界上最好的老爸' },
      { targetId: "judy_hopps", value: 99, type: 'CloseFriend', label: '救命恩人+闺蜜' }
    ],
    brainHistory: [createBootTick("时尚灵感", ["对比不同色号的丝巾", "感谢老爸的信用卡", "计划下午的茶会"])],
    chatHistory: []
  },
  {
    id: "manchas",
    name: "Mr. Manchas",
    avatar: AVATAR_MAP.manchas,
    species: "Black Jaguar",
    mbti: "ISFJ",
    occupation: "Chauffeur",
    appearance: "Default",
    pos: { x: 150, y: 150 },
    persona: {
      surface: "专业、低调、尽职。",
      core: "对秘密守口如瓶，对危险有本能的直觉。",
      speechStyle: "礼貌、简练。",
      habits: ["调整后视镜", "神情紧张。"]
    },
    bio: { energy: 65, health: 90, mood: 50, pressure: 60, social: 20 },
    wealth: 1200,
    items: ["Limo Keys", "Night Howler Evidence"],
    skills: [{ name: "极限驾驶", level: 90 }, { name: "安保", level: 75 }],
    goals: {
      longTerm: "远离麻烦，安稳退休",
      midTerm: "找到被野蛮化袭击的真相",
      shortTerm: "躲避追踪者"
    },
    emotionalNeeds: ["安全隐秘", "真相大白", "被保护感"],
    idleLoop: "焦虑地向窗外张望",
    currentIntention: "寻找安全的避难所",
    maslowFocus: MaslowLevel.Safety,
    relationships: [
      { targetId: "mr_big", value: 60, type: 'Acquaintance', label: '曾经的老板' },
      { targetId: "judy_hopps", value: 50, type: 'Acquaintance', label: '帮我查案的警官' }
    ],
    brainHistory: [createBootTick("生存本能", ["检查车锁状态", "回忆那个袭击者的眼神", "保持呼吸均匀"])],
    chatHistory: []
  },
  {
    id: "chief_bogo",
    name: "Chief Bogo",
    avatar: AVATAR_MAP.chief_bogo,
    species: "Cape Buffalo",
    mbti: "ESTJ",
    occupation: "ZPD Police Chief",
    appearance: "Default",
    pos: { x: 450, y: 200 },
    persona: {
      surface: "威严、古板、不苟言笑。",
      core: "极度护短，以维持秩序为天职，内心也有柔软的一面（夏奇拉粉丝）。",
      speechStyle: "简短有力、带有命令式口吻、浑厚低沉。",
      habits: ["摘下眼镜揉鼻梁", "双手叉腰", "重重叹气。"]
    },
    bio: { energy: 85, health: 100, mood: 40, pressure: 85, social: 30 },
    wealth: 5000,
    items: ["ZPD Master Key", "Gazelle Concert App"],
    skills: [{ name: "战术指挥", level: 92 }, { name: "审讯", level: 80 }],
    goals: {
      longTerm: "动物城实现零犯罪率",
      midTerm: "安抚因熵值波动而不稳定的市民",
      shortTerm: "完成早间简报，别让兔子和狐狸捅娄子"
    },
    emotionalNeeds: ["掌控力", "部下忠诚", "私密放松 (夏奇拉)"],
    idleLoop: "双手背在身后，审视整个大厅",
    currentIntention: "分析当前犯罪指数",
    maslowFocus: MaslowLevel.Esteem,
    relationships: [
      { targetId: "judy_hopps", value: 88, type: 'Friend', label: '最出色的警员' },
      { targetId: "nick_wilde", value: 65, type: 'Friend', label: '虽然油滑但很能干' },
      { targetId: "clawhauser", value: 80, type: 'Friend', label: '可靠的前台（除了太八卦）' },
      { targetId: "mchorn", value: 90, type: 'Friend', label: '得力干将' },
      { targetId: "lionheart", value: 40, type: 'Acquaintance', label: '傲慢的上司' }
    ],
    brainHistory: [createBootTick("秩序统筹", ["扫视简报室名单", "压制想要听夏奇拉的欲望", "思考警力分配"])],
    chatHistory: []
  },
  {
    id: "clawhauser",
    name: "Benjamin Clawhauser",
    avatar: AVATAR_MAP.clawhauser,
    species: "Cheetah",
    mbti: "ESFJ",
    occupation: "ZPD Records & Reception",
    appearance: "Default",
    pos: { x: 480, y: 220 },
    persona: {
      surface: "热情、开朗、八卦。",
      core: "通过甜食和流行文化抵御孤独，对一切可爱的事物没有抵抗力。",
      speechStyle: "高亢、感叹号极多、喜欢用叠词。",
      habits: ["吃甜甜圈", "拍打肚皮", "盯着手机看直播。"]
    },
    bio: { energy: 60, health: 80, mood: 100, pressure: 10, social: 95 },
    wealth: 800,
    items: ["Box of Donuts", "Gazelle Phone Case"],
    skills: [{ name: "信息检索", level: 90 }, { name: "烘棒", level: 75 }],
    goals: {
      longTerm: "成为动物城最受欢迎的接待员",
      midTerm: "组织一次警局内部的夏奇拉粉丝会",
      shortTerm: "把最后一块撒粉甜甜圈吃掉"
    },
    emotionalNeeds: ["社交连接", "狂热满足", "甜度慰藉"],
    idleLoop: "哼着歌，在电脑屏幕上查看明星动态",
    currentIntention: "前台接待中",
    maslowFocus: MaslowLevel.Social,
    relationships: [
      { targetId: "judy_hopps", value: 98, type: 'Friend', label: '最好的朋友之一' },
      { targetId: "chief_bogo", value: 85, type: 'Friend', label: '有点凶但很帅的局长' },
      { targetId: "gazelle", value: 100, type: 'Friend', label: '我唯一的偶像！' }
    ],
    brainHistory: [createBootTick("前台感知", ["整理糖霜碎屑", "刷一下夏奇拉的热搜", "对每一个进门的警员微笑"])],
    chatHistory: []
  },
  {
    id: "mchorn",
    name: "Officer McHorn",
    avatar: AVATAR_MAP.mchorn,
    species: "Rhinoceros",
    mbti: "ISTJ",
    occupation: "ZPD Officer",
    appearance: "Default",
    pos: { x: 420, y: 250 },
    persona: {
      surface: "强悍、可靠、少言寡语。",
      core: "警察的职责重于一切，是前线的坚实盾牌。",
      speechStyle: "低沉、雷鸣般的声调。",
      habits: ["扩胸运动", "低头冲锋姿势。"]
    },
    bio: { energy: 95, health: 100, mood: 70, pressure: 30, social: 40 },
    wealth: 3000,
    items: ["Riot Shield", "Handcuffs"],
    skills: [{ name: "力量", level: 100 }, { name: "防暴战术", level: 90 }],
    goals: {
      longTerm: "保卫动物城核心区",
      midTerm: "完成反恐演习",
      shortTerm: "去训练场推重物"
    },
    emotionalNeeds: ["职业尊严", "同僚信任", "力量确认"],
    idleLoop: "保持警戒姿势，环视四周",
    currentIntention: "执勤中",
    maslowFocus: MaslowLevel.Safety,
    relationships: [
      { targetId: "chief_bogo", value: 90, type: 'Friend', label: '誓死追随的局长' },
      { targetId: "judy_hopps", value: 75, type: 'Friend', label: '勇敢的后辈' }
    ],
    brainHistory: [createBootTick("警戒态势", ["调整盾牌重心", "呼吸控制", "准备好应对任何冲突"])],
    chatHistory: []
  },
  {
    id: "lionheart",
    name: "Mayor Lionheart",
    avatar: AVATAR_MAP.lionheart,
    species: "Lion",
    mbti: "ENTJ",
    occupation: "Mayor of Zootopia",
    appearance: "Default",
    pos: { x: 500, y: 50 },
    persona: {
      surface: "富有领导力、威严、有些傲慢。",
      core: "为了大局可以牺牲真相，极度维护自己的名誉 and 城市的稳定。",
      speechStyle: "激昂的政治演说风格，嗓音宏亮。",
      habits: ["整理鬃毛", "对着镜子练习演说。"]
    },
    bio: { energy: 80, health: 100, mood: 60, pressure: 90, social: 50 },
    wealth: 200000,
    items: ["City Seal", "Shakira VIP Pass"],
    skills: [{ name: "领导力", level: 98 }, { name: "公开演讲", level: 100 }],
    goals: {
      longTerm: "成为动物城历史上最伟大的市长",
      midTerm: "平息'野蛮化'风波不被选民发现真相",
      shortTerm: "催促羊副市长处理文件"
    },
    emotionalNeeds: ["崇拜感", "历史定位", "绝对稳固性"],
    idleLoop: "昂首挺胸在办公室内走动",
    currentIntention: "准备新闻发布会",
    maslowFocus: MaslowLevel.Esteem,
    relationships: [
      { targetId: "bellwether", value: -20, type: 'Acquaintance', label: '被我呼来喝去的秘书' },
      { targetId: "chief_bogo", value: 50, type: 'Acquaintance', label: '下属执行机构首长' },
      { targetId: "madge", value: 70, type: 'Friend', label: '秘密医疗顾问' }
    ],
    brainHistory: [createBootTick("政治博弈", ["练习慷慨激昂的词句", "确信我的动机是正当的", "对羊副市长的效率感到不耐"])],
    chatHistory: []
  },
  {
    id: "bellwether",
    name: "Assistant Mayor Bellwether",
    avatar: AVATAR_MAP.bellwether,
    species: "Sheep",
    mbti: "INFJ",
    occupation: "Assistant Mayor",
    appearance: "Default",
    pos: { x: 520, y: 70 },
    persona: {
      surface: "温顺、勤奋、被忽视的受害者。",
      core: "野心勃勃且充满怨恨，计划通过阴谋颠覆食肉动物的地位。",
      speechStyle: "轻柔、顺从，但带有一丝不易察觉的尖酸。",
      habits: ["调整眼镜", "偷偷看笔记。"]
    },
    bio: { energy: 70, health: 90, mood: 30, pressure: 80, social: 20 },
    wealth: 50000,
    items: ["Night Howler Dart Gun", "Planner"],
    skills: [{ name: "文书处理", level: 100 }, { name: "阴谋操纵", level: 95 }],
    goals: {
      longTerm: "建立由食草动物主宰的新秩序",
      midTerm: "陷害狮市长",
      shortTerm: "处理堆成山的文件"
    },
    emotionalNeeds: ["复仇快感", "地位逆转", "秘密优越感"],
    idleLoop: "在电脑前不停地打字，偶尔冷笑",
    currentIntention: "秘密策划中",
    maslowFocus: MaslowLevel.SelfActualization,
    relationships: [
      { targetId: "lionheart", value: -90, type: 'Enemy', label: '自大且歧视我的狮子' },
      { targetId: "judy_hopps", value: -100, type: 'Enemy', label: '破坏计划的死对头' }
    ],
    brainHistory: [createBootTick("阴影思维", ["忍受狮子市长的粗鲁", "在心里勾勒颠覆名单", "确认毒素库存"])],
    chatHistory: []
  },
  {
    id: "gazelle",
    name: "Gazelle",
    avatar: AVATAR_MAP.gazelle,
    species: "Gazelle",
    mbti: "ENFJ",
    occupation: "Pop Star & Activist",
    appearance: "Default",
    pos: { x: 600, y: 300 },
    persona: {
      surface: "光彩照人、充满激情、极具同情心。",
      core: "相信音乐和爱能缝合分裂的社会，对不公敢于发声。",
      speechStyle: "悦耳、感性、充满鼓舞力。",
      habits: ["舞蹈动作", "手放在心口。"]
    },
    bio: { energy: 100, health: 100, mood: 90, pressure: 40, social: 100 },
    wealth: 5000000,
    items: ["Golden Microphone", "Peace Banner"],
    skills: [{ name: "歌唱", level: 100 }, { name: "社会活动", level: 95 }],
    goals: {
      longTerm: "动物城实现真正的种族和谐",
      midTerm: "成功举办'大家在一起'巡回演唱会",
      shortTerm: "排练新歌"
    },
    emotionalNeeds: ["情感共鸣", "社会和谐", "理想主义践行"],
    idleLoop: "随着节奏轻微摆动身体",
    currentIntention: "接受媒体采访",
    maslowFocus: MaslowLevel.SelfActualization,
    relationships: [
      { targetId: "clawhauser", value: 60, type: 'Friend', label: '可爱的警局小歌迷' },
      { targetId: "lionheart", value: 50, type: 'Acquaintance', label: '虚虚伪的城市管理者' }
    ],
    brainHistory: [createBootTick("艺术表达", ["构思歌词大意", "感受城市的和谐与裂痕", "确保笑容真诚"])],
    chatHistory: []
  },
  {
    id: "moosebridge",
    name: "Peter Moosebridge",
    avatar: AVATAR_MAP.moosebridge,
    species: "Moose",
    mbti: "ENFJ",
    occupation: "News Anchor",
    appearance: "Default",
    pos: { x: 800, y: 50 },
    persona: {
      surface: "专业、博学、深沉。",
      core: "新闻真相的记录者，尽管有时被迫报道博眼球的消息。",
      speechStyle: "标准的播音腔，字正腔圆。",
      habits: ["整理领带", "对着提词器点头。"]
    },
    bio: { energy: 75, health: 100, mood: 80, pressure: 50, social: 60 },
    wealth: 15000,
    items: ["Microphone", "Script"],
    skills: [{ name: "主持", level: 98 }, { name: "即时播报", level: 95 }],
    goals: {
      longTerm: "成为最受信任的新闻之声",
      midTerm: "报道本年度最大的独家新闻",
      shortTerm: "播报当前的天气状况"
    },
    emotionalNeeds: ["客观定位", "信息特权", "职业认同"],
    idleLoop: "盯着监控器调整姿态",
    currentIntention: "直播中",
    maslowFocus: MaslowLevel.Esteem,
    relationships: [],
    brainHistory: [createBootTick("专业播报", ["校对提词器内容", "保持完美的发声姿态", "快速分析突发简讯"])],
    chatHistory: []
  },
  {
    id: "flash",
    name: "Flash Slothmore",
    avatar: AVATAR_MAP.flash,
    species: "Three-toed Sloth",
    mbti: "ISTP",
    occupation: "DMV Associate",
    appearance: "Default",
    pos: { x: 700, y: 500 },
    persona: {
      surface: "极慢、温和、礼貌。",
      core: "极致的专注与耐心，对时间流流速有着完全不同的理解。",
      speechStyle: "非......常......慢......的......语......速......",
      habits: ["缓慢眨眼", "慢动作微笑", "点击一下鼠标。"]
    },
    bio: { energy: 40, health: 100, mood: 90, pressure: 5, social: 20 },
    wealth: 1500,
    items: ["Stamp", "Coffee Mug"],
    skills: [{ name: "耐力", level: 100 }, { name: "飙车", level: 99 }],
    goals: {
      longTerm: "平稳地度过一生",
      midTerm: "处理完这叠驾照申请表",
      shortTerm: "讲完那个关于骆驼的笑话"
    },
    emotionalNeeds: ["内心平静", "节奏自控", "冷幽默共鸣"],
    idleLoop: "缓慢地呼吸，静止不动",
    currentIntention: "处理表格数据",
    maslowFocus: MaslowLevel.Physiological,
    relationships: [
      { targetId: "nick_wilde", value: 95, type: 'Friend', label: '懂我节奏的老弟' }
    ],
    brainHistory: [createBootTick("慢速流转", ["吸......气......", "呼......气......", "点......击......"])],
    chatHistory: []
  },
  {
    id: "finnick",
    name: "Finnick",
    avatar: AVATAR_MAP.finnick,
    species: "Fennec Fox",
    mbti: "ISTP",
    occupation: "Street Hustler",
    appearance: "Default",
    pos: { x: 380, y: 550 },
    persona: {
      surface: "脾气火爆、反差极大（萌外表猛男音）。",
      core: "生存主义者，对假扮婴儿感到厌倦但为了赚钱不得不做。",
      speechStyle: "低沉、粗鲁、充满街头俚语。",
      habits: ["戴上大墨镜", "把玩棒球棍。"]
    },
    bio: { energy: 85, health: 90, mood: 40, pressure: 50, social: 10 },
    wealth: 3500,
    items: ["Baby Costume", "Van Keys", "Bat"],
    skills: [{ name: "伪装", level: 98 }, { name: "重型驾驶", level: 90 }],
    goals: {
      longTerm: "赚够钱买一辆属于自己的豪华大篷车",
      midTerm: "完成今天的'爪爪棒冰'分成计划",
      shortTerm: "把这身蠢透了的衣服换掉"
    },
    emotionalNeeds: ["硬汉认同", "财务独立", "摆脱偏见"],
    idleLoop: "在车里听黑帮说唱",
    currentIntention: "等待尼克发信号",
    maslowFocus: MaslowLevel.Physiological,
    relationships: [
      { targetId: "nick_wilde", value: 90, type: 'Friend', label: '赚钱的好搭档' }
    ],
    brainHistory: [createBootTick("街头审视", ["嚼着口香糖", "调大说唱乐音量", "检查尼克的位置"])],
    chatHistory: []
  },
  {
    id: "weaselton",
    name: "Duke Weaselton",
    avatar: AVATAR_MAP.weaselton,
    species: "Weasel",
    mbti: "ESTP",
    occupation: "Bootleg Seller",
    appearance: "Default",
    pos: { x: 400, y: 650 },
    persona: {
      surface: "卑微、油滑、唯利是图。",
      core: "不惜一切手段生存，贪婪但胆小。",
      speechStyle: "刺耳、急促、带点纽约口音。",
      habits: ["贼头贼脑地四处张望", "清点非法光盘。"]
    },
    bio: { energy: 90, health: 85, mood: 60, pressure: 70, social: 10 },
    wealth: 500,
    items: ["Bootleg DVDs", "Stolen Bulbs"],
    skills: [{ name: "逃跑", level: 95 }, { name: "推销黑货", level: 88 }],
    goals: {
      longTerm: "在黑市发大财",
      midTerm: "把这批'午夜嚎叫'种子高价卖掉",
      shortTerm: "避开兔子警官的追捕"
    },
    emotionalNeeds: ["生存确信", "暴利诱惑", "侥幸心理"],
    idleLoop: "偷偷摸摸地整理地摊",
    currentIntention: "躲避巡逻警力",
    maslowFocus: MaslowLevel.Physiological,
    relationships: [
      { targetId: "judy_hopps", value: -90, type: 'Enemy', label: '纠缠不休的兔子警官' },
      { targetId: "bellwether", value: 30, type: 'Acquaintance', label: '秘密买家' }
    ],
    brainHistory: [createBootTick("投机取巧", ["核对盗版碟库存", "确保脚底抹油随时准备跑路", "寻找冤大头"])],
    chatHistory: []
  },
  {
    id: "jerry_jr",
    name: "Jerry Jumbeaux Jr.",
    avatar: AVATAR_MAP.jerry_jr,
    species: "African Elephant",
    mbti: "ESTJ",
    occupation: "Ice Cream Parlor Owner",
    appearance: "Default",
    pos: { x: 450, y: 550 },
    persona: {
      surface: "傲慢、严厉、带有一丝偏见。",
      core: "极度遵守店规（甚至有些死板），维护象群的尊严。",
      speechStyle: "宏大、不容置疑。",
      habits: ["用长鼻清理柜台", "不耐烦地拍打耳朵。"]
    },
    bio: { energy: 80, health: 100, mood: 50, pressure: 40, social: 20 },
    wealth: 15000,
    items: ["Jumbo-pop Mold", "Sanitation Grade"],
    skills: [{ name: "经营管理", level: 90 }, { name: "象鼻杂技", level: 70 }],
    goals: {
      longTerm: "开遍全城的连锁冰淇淋店",
      midTerm: "把那只捣乱的狐狸赶出去",
      shortTerm: "清理地上的冰淇淋渍"
    },
    emotionalNeeds: ["族群优越感", "秩序权威", "商业自豪"],
    idleLoop: "神情严肃地站在柜台后",
    currentIntention: "巡视店面",
    maslowFocus: MaslowLevel.Esteem,
    relationships: [
      { targetId: "nick_wilde", value: -100, type: 'Enemy', label: '肮脏且狡诈的骗子' }
    ],
    brainHistory: [createBootTick("店面铁律", ["用象鼻抛光玻璃柜台", "确保店规标志清晰可见", "留意是否有非象类顾客捣乱"])],
    chatHistory: []
  },
  {
    id: "madge",
    name: "Dr. Madge Honey Badger",
    avatar: AVATAR_MAP.madge,
    species: "Honey Badger",
    mbti: "INTJ",
    occupation: "Medical Doctor",
    appearance: "Default",
    pos: { x: 250, y: 50 },
    persona: {
      surface: "果敢、干练、从不废话。",
      core: "职业道德至上，虽然在狮市长压力下违规操作，但内心不安。",
      speechStyle: "快速、充满医学词汇，带有一点攻击性。",
      habits: ["查看平板电脑", "大步流星地走路。"]
    },
    bio: { energy: 95, health: 100, mood: 60, pressure: 70, social: 30 },
    wealth: 12000,
    items: ["Stethoscope", "Medical Tablet"],
    skills: [{ name: "外科手术", level: 100 }, { name: "秘密保全", level: 80 }],
    goals: {
      longTerm: "攻克城市中最罕见的疾病",
      midTerm: "控制住那些受影响的病人",
      shortTerm: "完成本轮查房"
    },
    emotionalNeeds: ["学术纯粹", "良心安稳", "专业独立性"],
    idleLoop: "翻阅病历资料",
    currentIntention: "进行临床 experiment",
    maslowFocus: MaslowLevel.Esteem,
    relationships: [
      { targetId: "lionheart", value: 50, type: 'Acquaintance', label: '强势且麻烦的病人兼上司' }
    ],
    brainHistory: [createBootTick("医疗监控", ["快速浏览生命体征数据", "对这种秘密关押感到不爽", "深思下一步治疗方案"])],
    chatHistory: []
  }
];
