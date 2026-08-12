export interface AIResponse {
  text: string;
}

export interface AIMessage {
  role: 'user' | 'model' | 'ai';
  text: string;
}

export interface AIProviderContext {
  language: string;
  cropContext: string;
  location: string;
  farmerName: string;
  weatherContext?: string;
  mandiContext?: string;
  schemeContext?: string;
}

export interface AIProvider {
  generateResponse(
    message: string, 
    history: AIMessage[], 
    context: AIProviderContext,
    imageData?: string
  ): Promise<AIResponse>;
}
