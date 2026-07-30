import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Send, Loader2, AlertTriangle, CalendarPlus, UserCheck, Bot, User, ArrowRight } from 'lucide-react';
import { formatSpecialty } from '../../pages/Doctors';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  parsedData?: {
    recommendedSpecialty?: string;
    urgency?: string;
    explanation?: string;
    goToER?: boolean;
    erReason?: string;
    suggestedQuestions?: string[];
    [key: string]: any;
  };
}

interface AiChatInterfaceProps {
  title?: string;
  subtitle?: string;
  initialMessages?: ChatMessage[];
  placeholder?: string;
  examplePrompts?: string[];
  onSendMessage: (userText: string) => Promise<ChatMessage>;
  quickActionPath?: string;
  quickActionLabel?: string;
}

const urgencyStyles: Record<string, { bg: string; text: string; border: string }> = {
  HIGH: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  EMERGENCY: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  MEDIUM: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  MODERATE: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  LOW: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  ROUTINE: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
};

export const parseAiJsonPayload = (raw: any): {
  explanation?: string;
  recommendedSpecialty?: string;
  urgency?: string;
  goToER?: boolean;
  erReason?: string;
  suggestedQuestions?: string[];
  [key: string]: any;
} => {
  if (!raw) return {};

  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed === 'object' && parsed !== null) return parseAiJsonPayload(parsed);
    } catch {
      return { explanation: raw };
    }
  }

  if (typeof raw === 'object' && raw !== null) {
    // If raw contains nested data string/object (e.g. ApiResponse.data)
    if (raw.data !== undefined) {
      const inner = parseAiJsonPayload(raw.data);
      if (inner && (inner.explanation || inner.recommendedSpecialty || inner.urgency || inner.reason)) {
        return { ...raw, ...inner };
      }
    }

    const recommendedSpecialty = raw.recommendedSpecialty || raw.specialty || raw.department;
    const urgency = raw.urgency || raw.urgencyLevel;
    let explanation = raw.explanation || raw.reason || raw.summary || raw.reasoning || raw.erReason || raw.urgencyNote || (typeof raw.message === 'string' && !raw.message.includes('complete') && !raw.message.includes('ready') ? raw.message : undefined);

    if (typeof explanation === 'string' && (explanation.trim().startsWith('{') || explanation.trim().startsWith('['))) {
      try {
        const parsedExp = JSON.parse(explanation);
        return parseAiJsonPayload({ ...raw, ...parsedExp });
      } catch {}
    }

    if (!explanation) {
      const entries = Object.entries(raw).filter(([k]) => !['goToER', 'suggestedQuestions', 'recommendedSpecialty', 'specialty', 'urgency', 'success', 'data', 'timestamp'].includes(k));
      if (entries.length > 0) {
        explanation = entries.map(([k, v]) => `• ${k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase())}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join('\n');
      }
    }

    const goToER = raw.goToER === true || String(urgency).toUpperCase() === 'EMERGENCY';
    const erReason = raw.erReason || raw.emergencyReason || raw.urgencyNote || (goToER ? explanation : undefined);
    const suggestedQuestions = Array.isArray(raw.suggestedQuestions) ? raw.suggestedQuestions : undefined;

    return {
      ...raw,
      recommendedSpecialty,
      urgency,
      explanation: explanation || 'Symptoms analyzed.',
      goToER,
      erReason,
      suggestedQuestions,
    };
  }
  return { explanation: String(raw) };
};

const AiChatInterface: React.FC<AiChatInterfaceProps> = ({
  title = 'AI Health Assistant',
  subtitle = 'Conversational guidance powered by specialized medical AI models.',
  initialMessages = [],
  placeholder = 'Type your symptoms or health questions here…',
  examplePrompts = [
    'Chest pain and shortness of breath',
    'Persistent headache for 3 days',
    'Skin rash with mild itching',
    'Joint pain and morning stiffness',
  ],
  onSendMessage,
  quickActionPath = '/appointments/book',
  quickActionLabel = 'Book Appointment',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input.trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setSending(true);

    try {
      const aiReply = await onSendMessage(text);
      setMessages(prev => [...prev, aiReply]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'ai',
          text: 'I had trouble analyzing that request. Please verify your connection and try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[500px] max-w-4xl mx-auto bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-[#010211] to-[#0d142b] text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#6FFBBE]/10 border border-[#6FFBBE]/30 flex items-center justify-center text-[#6FFBBE]">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-base flex items-center gap-2">
              {title}
              <span className="px-2 py-0.5 bg-[#6FFBBE]/20 text-[#6FFBBE] text-[10px] uppercase tracking-wider rounded-full font-semibold">
                Live AI
              </span>
            </h2>
            <p className="text-xs text-gray-300">{subtitle}</p>
          </div>
        </div>
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-gray-50/50">
        {messages.length === 0 && (
          <div className="py-12 text-center max-w-md mx-auto">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shadow-sm">
              <Sparkles className="w-7 h-7 animate-pulse" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg mb-1">How can I assist you today?</h3>
            <p className="text-sm text-gray-500 mb-6">
              Describe your symptoms, ask medical questions, or request specialty recommendations.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {examplePrompts.map(prompt => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 hover:border-[#010211] hover:bg-gray-50 transition-all text-left shadow-2xs"
                >
                  "{prompt}"
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map(msg => {
          const isUser = msg.sender === 'user';
          const parsed = msg.parsedData;
          const style = urgencyStyles[String(parsed?.urgency).toUpperCase()] || {
            bg: 'bg-teal-50',
            text: 'text-teal-700',
            border: 'border-teal-200',
          };

          return (
            <div key={msg.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-[#010211] text-[#6FFBBE] flex items-center justify-center flex-shrink-0 text-xs font-bold shadow-2xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] sm:max-w-[75%] ${isUser ? 'order-1' : 'order-2'}`}>
                <div
                  className={`rounded-2xl p-4 shadow-2xs ${
                    isUser
                      ? 'bg-[#010211] text-white rounded-br-none'
                      : 'bg-white border border-gray-100 text-gray-900 rounded-bl-none'
                  }`}
                >
                  {/* AI Parsed Interactive Content */}
                  {!isUser && parsed ? (
                    <div className="space-y-3">
                      {/* ER Warning Banner */}
                      {parsed.goToER && (
                        <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-800">
                          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-bold text-xs uppercase tracking-wider text-red-700">Immediate Medical Attention Recommended</p>
                            <p className="text-xs mt-1 text-red-700 font-medium">{parsed.erReason || parsed.explanation}</p>
                            <p className="text-[11px] mt-2 font-bold text-red-900">Call 911 / Go to Nearest Emergency Room</p>
                          </div>
                        </div>
                      )}

                      {/* Specialty & Urgency Badges */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {parsed.recommendedSpecialty && (
                          <span className="px-3 py-1 bg-[#6FFBBE]/15 text-[#010211] border border-[#6FFBBE]/40 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                            {formatSpecialty(String(parsed.recommendedSpecialty))}
                          </span>
                        )}
                        {parsed.urgency && (
                          <span className={`px-3 py-1 border rounded-full text-xs font-bold uppercase tracking-wider ${style.bg} ${style.text} ${style.border}`}>
                            Urgency: {parsed.urgency}
                          </span>
                        )}
                      </div>

                      {/* Main Explanation / Chat Text */}
                      {parsed.explanation ? (
                        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{parsed.explanation}</p>
                      ) : (
                        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      )}

                      {/* Suggested Questions Chips */}
                      {parsed.suggestedQuestions && parsed.suggestedQuestions.length > 0 && (
                        <div className="pt-2 border-t border-gray-100">
                          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Suggested Follow-ups:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {parsed.suggestedQuestions.map((q, idx) => (
                              <button
                                key={idx}
                                onClick={() => handleSend(q)}
                                className="px-3 py-1.5 bg-gray-50 border border-gray-200 hover:border-[#010211] hover:bg-gray-100 rounded-xl text-xs text-gray-700 font-medium transition-all text-left flex items-center gap-1"
                              >
                                {q} <ArrowRight className="w-3 h-3 text-gray-400" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Quick Action Button */}
                      {parsed.recommendedSpecialty && (
                        <div className="pt-2">
                          <Link
                            to={`${quickActionPath}?specialty=${encodeURIComponent(String(parsed.recommendedSpecialty))}`}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-xl text-xs font-semibold hover:opacity-90 transition-all shadow-2xs"
                          >
                            <CalendarPlus className="w-4 h-4" /> {quickActionLabel} with {formatSpecialty(String(parsed.recommendedSpecialty))}
                          </Link>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  )}
                </div>

                <span className={`block text-[10px] text-gray-400 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
                  {msg.timestamp}
                </span>
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-gray-200 text-gray-700 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {sending && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#010211] text-[#6FFBBE] flex items-center justify-center flex-shrink-0 text-xs font-bold shadow-2xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none px-4 py-3 shadow-2xs flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-teal-600 animate-spin" />
              <span className="text-xs text-gray-500 font-medium">Analyzing symptoms & preparing advice…</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Bar */}
      <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="p-4 bg-white border-t border-gray-100 flex items-center gap-2">
        <input
          type="text"
          className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-[#010211] transition-all"
          placeholder={placeholder}
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="flex items-center justify-center w-10 h-10 bg-[#010211] text-[#6FFBBE] rounded-xl hover:opacity-90 transition-all disabled:opacity-40 flex-shrink-0 shadow-2xs"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
};

export default AiChatInterface;
