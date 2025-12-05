import React, { useState, useRef, useEffect } from 'react';
import { MessageItem } from './components/MessageItem';
import { InputArea } from './components/InputArea';
import { Message, Role } from './types';
import { streamChatCompletion } from './services/chatService';
import { Terminal, Zap, Activity } from 'lucide-react';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (content: string) => {
    // 1. Add User Message
    const userMessage: Message = { role: Role.User, content };
    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setIsLoading(true);
    setError(null);

    // 2. Prepare Assistant Message Placeholder
    const assistantMessagePlaceholder: Message = { role: Role.Assistant, content: '' };
    setMessages((prev) => [...prev, assistantMessagePlaceholder]);

    try {
      // 3. Call API and Stream Response
      const stream = streamChatCompletion(newHistory);
      
      let accumulatedContent = '';

      for await (const chunk of stream) {
        accumulatedContent += chunk;
        
        // Update the last message (Assistant's) with new accumulated content
        setMessages((prev) => {
          const updated = [...prev];
          const lastIndex = updated.length - 1;
          updated[lastIndex] = {
            ...updated[lastIndex],
            content: accumulatedContent,
          };
          return updated;
        });
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to connect to the chat server.');
      // Remove the empty assistant placeholder if it's empty
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last.role === Role.Assistant && !last.content) {
          return prev.slice(0, -1);
        }
        return prev;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-azion-500/30 selection:text-orange-100">
      
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/50 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-zinc-900 border border-zinc-800 rounded shadow-lg shadow-orange-500/5">
             {/* Azion-like icon representation */}
            <Activity className="text-azion-500 w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold tracking-tight text-white leading-none">
              Azion <span className="text-azion-500">EdgeChat</span>
            </h1>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-azion-500 animate-pulse shadow-[0_0_8px_rgba(243,101,43,0.8)]"></span>
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Online</span>
            </div>
          </div>
        </div>
        
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded bg-zinc-900/50 border border-zinc-800 text-xs font-mono text-zinc-400">
          <Terminal size={12} className="text-azion-500" />
          <span className="truncate max-w-[200px] opacity-70">edge.azion.net</span>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 py-8 scroll-smooth relative">
        {/* Background decorative elements to match the diagram feel */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[10%] left-[20%] w-[300px] h-[300px] bg-azion-500/5 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-[10%] right-[10%] w-[200px] h-[200px] bg-blue-600/5 rounded-full blur-[80px]"></div>
        </div>

        <div className="max-w-3xl mx-auto space-y-8 relative z-10">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-6 opacity-80">
              <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center shadow-[0_0_30px_-10px_rgba(243,101,43,0.3)]">
                <Zap size={40} className="text-azion-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Deploy your ideas</h2>
                <p className="text-zinc-500 max-w-sm mx-auto">
                  Connected to the Edge network. Start streaming tokens instantly.
                </p>
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <MessageItem 
              key={idx} 
              message={msg} 
              isStreaming={isLoading && idx === messages.length - 1}
            />
          ))}

          {error && (
            <div className="flex justify-center my-4">
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded text-sm max-w-md text-center backdrop-blur-sm">
                <p className="font-semibold mb-1 font-mono">ERR_CONNECTION_FAILED</p>
                {error}
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </main>

      {/* Input */}
      <InputArea onSend={handleSend} isLoading={isLoading} />

    </div>
  );
}