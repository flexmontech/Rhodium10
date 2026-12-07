import { useState, useRef, useEffect, FormEvent } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles, ChevronRight, HelpCircle } from 'lucide-react';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  actions?: Array<{ label: string; actionKey: string }>;
}

interface AssistantWidgetProps {
  onNavigateToReminders?: () => void;
  onNavigateToInvoices?: () => void;
  onNavigateToSettings?: () => void;
  onOpenNewInvoice?: () => void;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: 'msg-1',
    sender: 'bot',
    text: "Hello! I'm your RHODIUM10 Receivables Assistant. How can I help you accelerate collections or manage your invoices today?",
    timestamp: 'Just now',
    actions: [
      { label: 'How do I send live emails?', actionKey: 'help_gmail' },
      { label: 'View overdue invoices', actionKey: 'help_overdue' },
      { label: 'Create a new invoice', actionKey: 'help_new_invoice' },
      { label: 'Explain reminder tones', actionKey: 'help_tones' },
    ],
  },
];

export function AssistantWidget({
  onNavigateToReminders,
  onNavigateToInvoices,
  onNavigateToSettings,
  onOpenNewInvoice,
}: AssistantWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, messages]);

  const handleSend = (textToSend?: string) => {
    const query = (textToSend ?? inputValue).trim();
    if (!query) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    // Simulate intelligent rule-based response matching
    setTimeout(() => {
      let botResponse = '';
      let suggestedActions: Array<{ label: string; actionKey: string }> | undefined = undefined;

      const lower = query.toLowerCase();

      if (lower.includes('gmail') || lower.includes('email') || lower.includes('google') || lower.includes('help_gmail')) {
        botResponse =
          "To send live emails via Gmail, go to Settings, click 'Connect Gmail', sign in with your Google account (e.g. flexmontest@gmail.com), and ensure your test email is added under Test users in your Google Cloud Console project (knotted-sentinel-5drm3).";
        suggestedActions = [{ label: 'Go to Settings', actionKey: 'goto_settings' }];
      } else if (lower.includes('overdue') || lower.includes('past due') || lower.includes('help_overdue')) {
        botResponse =
          "You have active overdue invoices requiring attention. You can review them immediately in the Invoices tab filtered by Overdue, or check the Reminders queue.";
        suggestedActions = [{ label: 'View Invoices', actionKey: 'goto_invoices' }];
      } else if (lower.includes('invoice') || lower.includes('create') || lower.includes('issue') || lower.includes('help_new_invoice')) {
        botResponse =
          "Click the 'New Invoice' button in the top bar to issue an invoice with automatic Net terms calculation and line items.";
        suggestedActions = [{ label: 'Open New Invoice', actionKey: 'open_new_invoice' }];
      } else if (lower.includes('tone') || lower.includes('reminder') || lower.includes('help_tones')) {
        botResponse =
          "RHODIUM10 uses three graduated reminder tones: \n1. Friendly (Day +3): Polite check-in.\n2. Overdue (Day +7): PO reference and due date notice.\n3. Final (Day +21): Firm settlement deadline escalation.";
        suggestedActions = [{ label: 'View Reminders Queue', actionKey: 'goto_reminders' }];
      } else {
        botResponse =
          "I can help you navigate RHODIUM10, set up Gmail OAuth integration, understand reminder cadences, or manage invoices. What specific task would you like to accomplish?";
        suggestedActions = [
          { label: 'Live Gmail setup', actionKey: 'help_gmail' },
          { label: 'View Invoices', actionKey: 'goto_invoices' },
          { label: 'Reminder Tones', actionKey: 'help_tones' },
        ];
      }

      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: botResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: suggestedActions,
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleActionClick = (actionKey: string) => {
    if (actionKey === 'help_gmail') {
      handleSend('How do I set up live Gmail sending?');
    } else if (actionKey === 'help_overdue') {
      handleSend('Show me overdue invoices');
    } else if (actionKey === 'help_new_invoice') {
      onOpenNewInvoice?.();
      setIsOpen(false);
    } else if (actionKey === 'help_tones') {
      handleSend('Explain reminder tones');
    } else if (actionKey === 'goto_settings') {
      onNavigateToSettings?.();
      setIsOpen(false);
    } else if (actionKey === 'goto_invoices') {
      onNavigateToInvoices?.();
      setIsOpen(false);
    } else if (actionKey === 'goto_reminders') {
      onNavigateToReminders?.();
      setIsOpen(false);
    } else if (actionKey === 'open_new_invoice') {
      onOpenNewInvoice?.();
      setIsOpen(false);
    }
  };

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Expanded Chat Window */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-[380px] sm:w-[410px] h-[540px] max-h-[80vh] bg-white border border-slate-300/90 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Chat Header */}
          <div className="bg-[#1C2942] px-5 py-4 text-white flex items-center justify-between border-b border-[#2B3B5B]">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                  <span>Rhodium Assistant</span>
                  <Sparkles className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                </h3>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Ready to assist with receivables &amp; workspace
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              aria-label="Close assistant"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#F8FAFD]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[88%] ${
                  msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                <div
                  className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${
                    msg.sender === 'user'
                      ? 'bg-[#1C2942] text-white'
                      : 'bg-teal-700 text-white'
                  }`}
                >
                  {msg.sender === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                </div>

                <div className="space-y-2">
                  <div
                    className={`p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line shadow-xs ${
                      msg.sender === 'user'
                        ? 'bg-[#1C2942] text-white rounded-tr-xs'
                        : 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.actions.map((act) => (
                        <button
                          key={act.actionKey}
                          type="button"
                          onClick={() => handleActionClick(act.actionKey)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-slate-50 text-[#1C2942] text-[11px] font-medium border border-slate-200 rounded-lg shadow-2xs transition-colors"
                        >
                          <span>{act.label}</span>
                          <ChevronRight className="h-3 w-3 text-teal-600" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div
                    className={`text-[10px] text-slate-400 px-1 tabular-nums ${
                      msg.sender === 'user' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-3 mr-auto items-center">
                <div className="h-7 w-7 rounded-full bg-teal-700 text-white flex items-center justify-center shrink-0">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="bg-white border border-slate-200 px-3.5 py-2.5 rounded-2xl rounded-tl-xs shadow-2xs flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-teal-500 animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="h-2 w-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Footer */}
          <form onSubmit={handleSubmitForm} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about invoices, Gmail, or reminders..."
              className="flex-1 h-10 px-3.5 text-xs bg-[#F8FAFD] border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="h-10 w-10 inline-flex items-center justify-center bg-[#1C2942] hover:bg-[#253759] disabled:opacity-50 text-white rounded-xl transition-colors shadow-xs shrink-0"
              aria-label="Send message"
            >
              <Send className="h-4 w-4 text-teal-300" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Chat Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="group relative flex items-center gap-2.5 bg-[#1C2942] hover:bg-[#253759] text-white px-4 py-3.5 rounded-full shadow-xl border border-[#314366] transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-teal-400"
        aria-label="Toggle assistant chatbot"
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-500" />
        </span>
        <MessageSquare className="h-5 w-5 text-teal-300" />
        <span className="font-display text-xs font-semibold pr-1 hidden sm:inline">
          {isOpen ? 'Close Assistant' : 'Rhodium Assistant'}
        </span>
      </button>
    </div>
  );
}
