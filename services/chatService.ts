import { Message, APIResponse } from '../types';

const API_URL = 'https://i6tqqpgh45.map.azionedge.net/chat/completions';

/**
 * Sends messages to the backend and yields text chunks as they arrive.
 * Handles both streaming (data: events) and non-streaming (single JSON) responses.
 */
export async function* streamChatCompletion(messages: Message[]) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        stream: true,
      }),
    });

    if (!response.ok) {
      let errorDetails = response.statusText;
      try {
        const errorBody = await response.text();
        if (errorBody) errorDetails = errorBody;
      } catch (e) {
        // Ignore parsing error
      }
      throw new Error(`API Error: ${response.status} - ${errorDetails}`);
    }

    if (!response.body) {
      throw new Error('ReadableStream not supported in this browser.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      // Process buffer line by line to handle data: prefixes standard in SSE
      // or raw JSON chunks if the server sends them that way.
      const lines = buffer.split('\n');
      
      // Keep the last line in the buffer if it's incomplete
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmedLine = line.trim();
        if (!trimmedLine) continue;

        // Handle SSE "data: " prefix
        let jsonStr = trimmedLine;
        if (trimmedLine.startsWith('data: ')) {
          jsonStr = trimmedLine.slice(6);
        }

        if (jsonStr === '[DONE]') return;

        try {
          const json: APIResponse = JSON.parse(jsonStr);
          
          if (json.choices && json.choices.length > 0) {
            const choice = json.choices[0];
            
            // Handle Stream (delta)
            if (choice.delta && choice.delta.content) {
              yield choice.delta.content;
            } 
            // Handle Non-Stream (message) - fallback if backend ignores stream: true
            else if (choice.message && choice.message.content) {
              yield choice.message.content;
            }
          }
        } catch (e) {
          // If we can't parse a line, it might be a keep-alive or malformed chunk
          // For a production app, we might want to log this less aggressively
          console.warn('Skipping unparseable chunk:', trimmedLine);
        }
      }
    }
  } catch (error) {
    console.error('Stream error:', error);
    throw error;
  }
}