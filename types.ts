
export enum ViewMode {
  CHAT = 'CHAT',
  VOICE = 'VOICE',
  IMAGE = 'IMAGE',
  SETTINGS = 'SETTINGS'
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  groundingUrls?: Array<{ uri: string; title: string }>;
  type?: 'text' | 'image';
  imageUrl?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}
