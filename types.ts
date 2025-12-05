export enum Role {
  User = 'user',
  Assistant = 'assistant',
  System = 'system'
}

export interface Message {
  role: Role;
  content: string;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}

// Minimal definition to match OpenAI-compatible structures
export interface APIResponseChoice {
  delta?: {
    content?: string;
  };
  message?: {
    content?: string;
  };
  finish_reason?: string | null;
}

export interface APIResponse {
  choices: APIResponseChoice[];
}