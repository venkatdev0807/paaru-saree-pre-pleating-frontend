import { useState } from 'react';
import { MessageSquare, Send, X, RotateCcw } from 'lucide-react';
import { startCustomerConversation, sendCustomerMessage } from '../services/chatApi.js';
import { CUSTOMER_CHAT_STORAGE_KEY } from '../../../utils/constants.js';
import { isValidPhone } from '../../../utils/validators.js';
import { formatDateTime } from '../../../utils/formatters.js';
import Button from '../../../components/common/Button.jsx';

function readChatSession() {
  try {
    const raw = localStorage.getItem(CUSTOMER_CHAT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveChatSession(session) {
  try {
    if (session) {
      localStorage.setItem(CUSTOMER_CHAT_STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(CUSTOMER_CHAT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage issues
  }
}

/**
 * Customer Chat Widget connected to:
 *   - POST /api/chat/conversations
 *   - POST /api/chat/conversations/:id/messages
 *
 * Customers are identified by phone number per the backend API contract.
 */
export default function CustomerChatWidget() {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(() => readChatSession());

  const [name, setName] = useState(session?.customerName || '');
  const [phone, setPhone] = useState(session?.customerPhone || '');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleStartConversation = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid 10–15 digit phone number.');
      return;
    }
    if (!message.trim()) {
      setError('Please write a message to start the chat.');
      return;
    }

    setSending(true);
    setError('');
    try {
      const res = await startCustomerConversation({
        customerName: name,
        customerPhone: phone,
        message,
      });

      if (!res.success || !res.conversationId) {
        setError(res.message || 'Unable to start conversation right now.');
        return;
      }

      const nextSession = {
        conversationId: res.conversationId,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        closed: false,
        messages: [
          {
            id: `c-${Date.now()}`,
            text: message.trim(),
            createdAt: new Date().toISOString(),
          },
        ],
      };
      setSession(nextSession);
      saveChatSession(nextSession);
      setMessage('');
    } catch (err) {
      setError(err.message || 'Could not start chat. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleSendFollowUp = async (e) => {
    e.preventDefault();
    if (!message.trim() || !session?.conversationId) return;

    setSending(true);
    setError('');
    try {
      await sendCustomerMessage(session.conversationId, {
        customerPhone: session.customerPhone,
        message,
      });

      const nextSession = {
        ...session,
        messages: [
          ...(session.messages || []),
          {
            id: `c-${Date.now()}`,
            text: message.trim(),
            createdAt: new Date().toISOString(),
          },
        ],
      };
      setSession(nextSession);
      saveChatSession(nextSession);
      setMessage('');
    } catch (err) {
      const errMsg = err.message || 'Unable to send message.';
      if (/closed/i.test(errMsg)) {
        const closedSession = { ...session, closed: true };
        setSession(closedSession);
        saveChatSession(closedSession);
      }
      setError(errMsg);
    } finally {
      setSending(false);
    }
  };

  const handleResetChat = () => {
    setSession(null);
    saveChatSession(null);
    setMessage('');
    setError('');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close studio chat' : 'Open studio chat'}
        className="fixed bottom-5 left-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#5A1221] text-white shadow-lg hover:bg-[#3F0A15] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
      >
        {open ? <X className="h-5 w-5" aria-hidden="true" /> : <MessageSquare className="h-5 w-5" aria-hidden="true" />}
        <span className="hidden sm:inline text-sm font-medium whitespace-nowrap">Studio Chat</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Chat with Paaru's Saree Pre-Pleating"
          className="fixed bottom-20 left-5 z-40 w-[calc(100vw-2.5rem)] max-w-sm bg-white border border-[#E4D8CA] rounded-sm shadow-xl flex flex-col overflow-hidden max-h-[70vh]"
        >
          <div className="px-4 py-3.5 bg-[#24161A] text-white flex items-center justify-between gap-3">
            <div>
              <p className="font-serif text-lg font-semibold leading-tight">Studio Chat</p>
              <p className="text-[11px] text-[#E2C992]">
                {session?.conversationId
                  ? `Conversation #${session.conversationId}${session.closed ? ' · Closed' : ''}`
                  : 'Ask about availability & pricing'}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {session ? (
                <button
                  type="button"
                  onClick={handleResetChat}
                  title="Start a new conversation"
                  aria-label="Start a new conversation"
                  className="p-1.5 text-[#D9CCD0] hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="p-1.5 text-[#D9CCD0] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {!session ? (
            <form onSubmit={handleStartConversation} className="p-4 space-y-3 overflow-y-auto" noValidate>
              <p className="text-xs text-[#5F4B51] leading-relaxed">
                Send a message directly to our studio team. Please include your phone number so we can reply.
              </p>

              {error ? (
                <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-sm" role="alert">
                  {error}
                </p>
              ) : null}

              <div>
                <label htmlFor="chat-name" className="block text-xs font-medium text-[#24161A] mb-1">
                  Your Name *
                </label>
                <input
                  id="chat-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3 py-2 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="chat-phone" className="block text-xs font-medium text-[#24161A] mb-1">
                  Phone Number *
                </label>
                <input
                  id="chat-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-3 py-2 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="chat-msg" className="block text-xs font-medium text-[#24161A] mb-1">
                  Message *
                </label>
                <textarea
                  id="chat-msg"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Hello, I want to know about your saree pre-pleating services."
                  className="w-full px-3 py-2 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none resize-none"
                />
              </div>

              <Button type="submit" loading={sending} className="w-full">
                <Send className="h-4 w-4" aria-hidden="true" />
                Start Conversation
              </Button>
            </form>
          ) : (
            <div className="flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FCF9F5]">
                <p className="text-[11px] text-[#826D73] text-center">
                  Messages sent from this device are saved to Conversation #{session.conversationId}. Our studio team will respond directly or call {session.customerPhone}.
                </p>

                {(session.messages || []).map((m) => (
                  <div key={m.id} className="flex flex-col items-end">
                    <div className="max-w-[85%] px-3.5 py-2 text-sm bg-[#5A1221] text-white rounded-sm leading-relaxed">
                      {m.text}
                    </div>
                    <span className="mt-1 text-[10px] text-[#826D73] tabular-nums">
                      {formatDateTime(m.createdAt)}
                    </span>
                  </div>
                ))}

                {error ? (
                  <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-sm" role="alert">
                    {error}
                  </p>
                ) : null}
              </div>

              {session.closed ? (
                <div className="p-3 border-t border-[#E4D8CA] bg-white text-center space-y-2">
                  <p className="text-xs text-[#5F4B51]">This conversation has been closed.</p>
                  <Button variant="secondary" size="sm" onClick={handleResetChat} className="w-full">
                    Start New Conversation
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={handleSendFollowUp}
                  className="p-3 border-t border-[#E4D8CA] bg-white flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type a follow-up message..."
                    className="flex-1 px-3 py-2 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
                  />
                  <Button type="submit" size="sm" loading={sending} disabled={!message.trim()}>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </form>
              )}
            </div>
          )}
        </div>
      ) : null}
    </>
  );
}
