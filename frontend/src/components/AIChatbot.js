import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner';
import axios from 'axios';
import { API } from '../App';
import ChatMessage from './ChatMessage';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m your AI pregnancy healthcare assistant. How can I help you today?',
      feedback: null
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    const updated = [...messages, userMessage];
    setMessages(updated);
    const currentInput = input;
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(
        `${API}/chat`,
        { message: currentInput }
      );

      const assistantMessage = { role: 'assistant', content: response.data, feedback: null, userMessage: currentInput };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      toast.error('Failed to get response. Please try again.');
      setMessages(prev => [...prev, { role: 'assistant', content: 'I apologize, but I\'m having trouble responding right now. Please try again.', feedback: null }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (index, feedbackType) => {
    const message = messages[index];
    if (message.feedback === feedbackType) return;

    try {
      await axios.post(
        `${API}/chat/feedback`,
        {
          message: message.userMessage || '',
          response: message.content,
          feedback: feedbackType
        }
      );
      setMessages(prev => prev.map((m, i) => i === index ? { ...m, feedback: feedbackType } : m));
      toast.success('Thanks for your feedback!');
    } catch (error) {
      toast.error('Failed to submit feedback');
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: 'Hello! I\'m your AI pregnancy healthcare assistant. How can I help you today?',
        feedback: null
      }
    ]);
    toast.success('Chat cleared');
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-medical-blue hover:bg-[#256BB3] text-white rounded-full shadow-lg flex items-center justify-center z-50 transition-all duration-300"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        data-testid="chatbot-open-button"
      >
        <MessageCircle className="h-7 w-7" />
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            className="fixed bottom-6 right-6 w-[400px] max-w-[95vw] h-[600px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-[#D1E8FA] z-50 flex flex-col"
            data-testid="chatbot-panel"
          >
            {/* Header */}
            <div className="bg-medical-blue text-white p-4 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold font-outfit">AI Assistant</h3>
                  <p className="text-xs text-white/80 font-manrope">Pregnancy Healthcare Support</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleClearChat}
                  className="text-white/80 hover:text-white transition-colors"
                  title="Clear chat"
                  data-testid="clear-chat-button"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/80 hover:text-white transition-colors"
                  data-testid="chatbot-close-button"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4" data-testid="chat-messages">
              {messages.map((message, index) => (
                <ChatMessage
                  key={`msg-${index}`}
                  message={message}
                  index={index}
                  onFeedback={handleFeedback}
                />
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl px-4 py-3">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-[#D1E8FA]">
              <div className="flex space-x-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask about pregnancy..."
                  className="flex-1 rounded-xl border-[#D1E8FA] focus:ring-2 focus:ring-medical-blue focus:border-transparent"
                  disabled={loading}
                  data-testid="chat-input"
                />
                <Button
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  className="bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl"
                  data-testid="chat-send-button"
                >
                  <Send className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;
