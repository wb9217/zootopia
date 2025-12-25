
export enum Weather {
  Sunny = 'Sunny',
  Rainy = 'Rainy',
  Cloudy = 'Cloudy',
  Stormy = 'Stormy',
  Snowy = 'Snowy'
}

export enum MaslowLevel {
  Physiological = 'Physiological',
  Safety = 'Safety',
  Social = 'Social',
  Esteem = 'Esteem',
  SelfActualization = 'SelfActualization'
}

export interface Perception {
  sight: string;
  hearing: string;
  taste: string;
  environment: string;
}

export interface BioState {
  energy: number;
  health: number;
  mood: number;
  pressure: number;
  social: number;
}

export interface Skill {
  name: string;
  level: number;
}

// Add missing relationship types used in the simulation's dynamic relationship logic
export type RelationshipType = 'Friend' | 'CloseFriend' | 'Lover' | 'Family' | 'Enemy' | 'Acquaintance' | 'Stranger' | 'Confidant' | 'Associate' | 'Suspicious';

export interface Relationship {
  targetId: string;
  value: number; // -100 to 100
  type: RelationshipType;
  label: string;
}

export interface BrainTick {
  id: string;
  timestamp: string;
  perception: Perception;
  memories: string[];
  reasoning: string[];
  intent: string;
  result: string;
  expression: string;
  wealthChange?: number; // Added to track money movement
}

export interface ChatMessage {
  role: 'user' | 'model';
  agentId?: string;
  text: string;
  timestamp: string;
}

export interface Persona {
  surface: string;
  core: string;
  speechStyle: string;
  habits: string[];
}

// Define UserProfile used for the visitor identity
export interface UserProfile {
  name: string;
  species: string;
}

export interface Agent {
  id: string;
  name: string;
  avatar: string;
  species: string;
  mbti: string;
  occupation: string;
  appearance: 'Default' | 'Special';
  persona: Persona;
  bio: BioState;
  wealth: number;
  items: string[];
  skills: Skill[];
  goals: {
    longTerm: string;
    midTerm: string;
    shortTerm: string;
  };
  emotionalNeeds: string[];
  idleLoop: string;
  pos: { x: number; y: number };
  currentIntention: string;
  maslowFocus: MaslowLevel;
  relationships: Relationship[];
  brainHistory: BrainTick[];
  chatHistory: ChatMessage[];
  isThinking?: boolean;
}

export interface LocationPoint {
  id: string;
  name: string;
  zhName: string;
  biome: string;
  pos: { x: number; y: number };
  color: string;
}

export interface WorldState {
  time: string;
  day: number;
  weather: Weather;
  targetWeather: Weather;
  weatherIntensity: number; // 0-100, 100 means full current weather, decreasing means transition
  location: string;
  entropy: number;
  lastEvent?: string; 
  lastEventCategory?: string;
  criticalItems: Array<{ name: string; status: string; holder?: string }>;
}
