import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

interface InputAreaProps {
  onSend: (content: string) => void;
  isLoading: boolean;
  onStop?: () => void;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSend, isLoading }) => {
  const [content, setContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [content]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!content.trim() || isLoading) return;
    onSend(content);
    setContent('');
  };

  return (
    <div className="bg-[#050505] p-6 pb-8 sticky bottom-0 z-10">
      <div className="max-w-3xl mx-auto relative group">
        
        {/* Glowing effect container */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-azion-500 to-orange-600 rounded-lg opacity-20 blur transition duration-1000 group-hover:duration-200 group-hover:opacity-40"></div>
        
        <div className="relative bg-[#09090b] rounded-lg">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Build your query..."
            className="w-full bg-[#09090b] text-zinc-200 placeholder-zinc-600 border border-zinc-800 rounded-lg pl-4 pr-14 py-4 focus:outline-none focus:border-azion-500 focus:ring-1 focus:ring-azion-500 resize-none overflow-hidden max-h-48 transition-all font-mono text-sm"
            rows={1}
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!content.trim() || isLoading}
            className={`absolute right-2 bottom-2.5 p-2 rounded transition-all ${
              content.trim() && !isLoading
                ? 'bg-azion-500 text-white hover:bg-orange-600 shadow-[0_0_10px_rgba(243,101,43,0.4)]'
                : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
            }`}
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white" />
            ) : (
              <ArrowUp size={20} />
            )}
          </button>
        </div>
      </div>
      <div className="text-center mt-3 flex justify-center items-center gap-4">
         <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest">Powered by Azion Edge</p>
      </div>
    </div>
  );
};