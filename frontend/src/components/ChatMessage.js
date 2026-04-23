import React from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

const ChatMessage = ({ message, index, onFeedback }) => {
  const isUser = message.role === 'user';
  const showFeedback = !isUser && index > 0;

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`rounded-2xl px-4 py-3 font-manrope ${
            isUser ? 'bg-medical-blue text-white' : 'bg-gray-100 text-[#1E293B]'
          }`}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>
        {showFeedback && (
          <div className="flex items-center gap-1 mt-1 px-2">
            <button
              onClick={() => onFeedback(index, 'up')}
              className={`p-1.5 rounded-lg transition-all ${
                message.feedback === 'up'
                  ? 'bg-medical-green/20 text-medical-green'
                  : 'text-gray-400 hover:text-medical-green hover:bg-medical-green/10'
              }`}
              title="Helpful"
              data-testid={`thumbs-up-${index}`}
            >
              <ThumbsUp
                className="h-3.5 w-3.5"
                fill={message.feedback === 'up' ? 'currentColor' : 'none'}
              />
            </button>
            <button
              onClick={() => onFeedback(index, 'down')}
              className={`p-1.5 rounded-lg transition-all ${
                message.feedback === 'down'
                  ? 'bg-red-100 text-red-500'
                  : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
              }`}
              title="Not helpful"
              data-testid={`thumbs-down-${index}`}
            >
              <ThumbsDown
                className="h-3.5 w-3.5"
                fill={message.feedback === 'down' ? 'currentColor' : 'none'}
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
