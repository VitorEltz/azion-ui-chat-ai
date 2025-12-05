import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Box, User } from 'lucide-react';
import { Message, Role } from '../types';

interface MessageItemProps {
  message: Message;
  isStreaming?: boolean;
}

export const MessageItem: React.FC<MessageItemProps> = ({ message, isStreaming = false }) => {
  const isUser = message.role === Role.User;

  return (
    <div className={`flex w-full mb-8 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded flex items-center justify-center border ${
          isUser ? 'bg-azion-500 border-azion-600' : 'bg-zinc-900 border-zinc-800'
        }`}>
          {isUser ? <User size={16} className="text-white" /> : <Box size={16} className="text-azion-500" />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col overflow-hidden text-sm leading-7 shadow-sm ${
          isUser 
            ? 'bg-zinc-800/50 text-white rounded-lg border border-zinc-700' 
            : 'bg-transparent text-zinc-300'
        }`}>
          <div className={`${isUser ? 'px-5 py-3' : 'px-0 py-0'}`}>
             {/* Render Markdown for Assistant, Simple text for User (or both MD if preferred) */}
            <div className={!isUser ? "[&>*:last-child]:mb-0" : ""}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <div className="rounded border border-zinc-800 overflow-hidden my-4 shadow-lg">
                        <div className="bg-zinc-950 px-3 py-1.5 text-xs font-mono text-zinc-500 border-b border-zinc-800 flex justify-between">
                          <span>{match[1]}</span>
                        </div>
                        <SyntaxHighlighter
                          {...props}
                          style={vscDarkPlus}
                          language={match[1]}
                          PreTag="div"
                          customStyle={{ margin: 0, padding: '1rem', background: '#09090b' }} // Match zinc-950
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      </div>
                    ) : (
                      <code {...props} className={`bg-zinc-800/50 border border-zinc-700/50 px-1.5 py-0.5 rounded text-xs font-mono text-azion-500`}>
                        {children}
                      </code>
                    );
                  },
                  // Style other markdown elements
                  p: ({ children }) => <p className="mb-3 leading-7">{children}</p>,
                  ul: ({ children }) => <ul className="list-disc ml-4 mb-3 marker:text-azion-500">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal ml-4 mb-3 marker:text-azion-500">{children}</ol>,
                  li: ({ children }) => <li className="mb-1">{children}</li>,
                  h1: ({ children }) => <h1 className="text-xl font-bold text-white mb-4 mt-2">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-lg font-bold text-white mb-3 mt-4 border-b border-zinc-800 pb-1">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-base font-semibold text-white mb-2 mt-3">{children}</h3>,
                  a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-azion-500 hover:text-orange-400 underline decoration-az-500/30 underline-offset-2 transition-colors">{children}</a>,
                  blockquote: ({ children }) => <blockquote className="border-l-2 border-azion-500 pl-4 py-1 my-3 text-zinc-400 italic bg-zinc-900/30">{children}</blockquote>,
                }}
              >
                {message.content}
              </ReactMarkdown>
              
              {/* Blinking Cursor Effect */}
              {isStreaming && (
                <span className="inline-block w-2.5 h-4 ml-1 align-text-bottom bg-azion-500 animate-pulse shadow-[0_0_8px_rgba(243,101,43,0.8)]" />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};