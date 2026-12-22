import { useCallback, useEffect, useState } from 'react';
import { Send, MessageSquare, RefreshCw } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import {
  getAdminConversationMessages,
  getAdminConversations,
  markConversationRead,
  sendAdminReply,
  updateConversationStatus,
} from '../services/chatApi.js';
import { CONVERSATION_STATUSES } from '../../../utils/constants.js';
import { formatDateTime } from '../../../utils/formatters.js';
import Button from '../../../components/common/Button.jsx';
import StatusText from '../../../components/common/StatusText.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';

export default function AdminChatPage() {
  useDocumentTitle('Customer Chat');
  const toast = useToast();

  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState(null);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadConversations = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const list = await getAdminConversations();
      setConversations(list);
      setSelectedId((prev) => prev || (list[0]?.id ?? null));
    } catch (err) {
      setListError(err);
      setConversations([]);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;
    setLoadingMessages(true);
    try {
      const list = await getAdminConversationMessages(conversationId);
      setMessages(list);
      // Mark incoming customer messages as read on open
      try {
        await markConversationRead(conversationId);
        setConversations((prev) =>
          prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c))
        );
      } catch {
        // Ignore non-critical read-receipt failures
      }
    } catch (err) {
      toast.error(err.message || 'Could not load conversation messages.');
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  }, [toast]);

  useEffect(() => {
    if (selectedId) loadMessages(selectedId);
  }, [selectedId, loadMessages]);

  const activeConversation = conversations.find((c) => c.id === selectedId) || null;

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim() || !selectedId) return;

    setSending(true);
    try {
      await sendAdminReply(selectedId, reply);
      setReply('');
      await loadMessages(selectedId);
      await loadConversations();
      toast.success('Reply sent.');
    } catch (err) {
      toast.error(err.message || 'Could not send reply.');
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (!activeConversation) return;
    setUpdatingStatus(true);
    try {
      await updateConversationStatus(activeConversation.id, nextStatus);
      toast.success(`Conversation marked as ${nextStatus}.`);
      await loadConversations();
    } catch (err) {
      toast.error(err.message || 'Could not update conversation status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#24161A]">Chat Inbox</h1>
          <p className="mt-1 text-sm text-[#5F4B51]">
            Respond to customer conversations, track unread messages, and open or close threads.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={loadConversations} loading={loadingList}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {listError ? (
        <ErrorState title="Could not load conversations" message={listError.message} onRetry={loadConversations} />
      ) : !loadingList && conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Messages started by customers through the Studio Chat widget will appear here."
        />
      ) : (
        <div className="bg-white border border-[#E4D8CA] rounded-sm grid grid-cols-1 lg:grid-cols-12 overflow-hidden min-h-[540px]">
          {/* Conversation List */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E4D8CA] divide-y divide-[#EDE3D7] max-h-[540px] overflow-y-auto">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setSelectedId(conv.id)}
                className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                  conv.id === selectedId ? 'bg-[#F6F0E8]' : 'hover:bg-[#FCF9F5]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-sm text-[#24161A] truncate">
                    {conv.customerName}
                    {conv.unreadCount > 0 ? (
                      <span className="ml-2 text-xs font-semibold text-[#5A1221] tabular-nums">
                        ({conv.unreadCount} new)
                      </span>
                    ) : null}
                  </p>
                  <StatusText status={conv.status} />
                </div>
                <p className="text-[11px] text-[#826D73] tabular-nums mt-0.5">{conv.customerPhone}</p>
                {conv.lastMessage ? (
                  <p className="mt-1 text-xs text-[#5F4B51] line-clamp-1">{conv.lastMessage}</p>
                ) : null}
                {conv.updatedAt ? (
                  <p className="mt-1 text-[11px] text-[#826D73] tabular-nums">{formatDateTime(conv.updatedAt)}</p>
                ) : null}
              </button>
            ))}
          </div>

          {/* Active Thread */}
          <div className="lg:col-span-8 flex flex-col max-h-[540px]">
            {activeConversation ? (
              <>
                <div className="px-5 py-3.5 border-b border-[#E4D8CA] flex items-center justify-between gap-4 bg-[#FCF9F5]">
                  <div>
                    <p className="font-semibold text-sm text-[#24161A]">{activeConversation.customerName}</p>
                    <p className="text-xs text-[#826D73] tabular-nums">{activeConversation.customerPhone}</p>
                  </div>
                  <select
                    aria-label="Conversation status"
                    value={activeConversation.status}
                    disabled={updatingStatus}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="text-xs bg-white border border-[#D8C8B6] rounded-sm px-2.5 py-1.5 focus:border-[#5A1221] focus:outline-none"
                  >
                    {CONVERSATION_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {loadingMessages ? (
                    <p className="text-sm text-[#826D73] text-center py-8">Loading messages…</p>
                  ) : messages.length === 0 ? (
                    <p className="text-sm text-[#826D73] text-center py-8">
                      No messages in this conversation yet.
                    </p>
                  ) : (
                    messages.map((msg) => {
                      const isAdmin = msg.senderType === 'admin';
                      return (
                        <div key={msg.id} className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}>
                          <div
                            className={`max-w-[80%] px-4 py-2.5 rounded-sm text-sm leading-relaxed ${
                              isAdmin
                                ? 'bg-[#5A1221] text-white'
                                : 'bg-[#F6F0E8] text-[#24161A] border border-[#E4D8CA]'
                            }`}
                          >
                            {msg.message}
                          </div>
                          <span className="mt-1 text-[11px] text-[#826D73] tabular-nums">
                            {isAdmin ? 'Admin' : activeConversation.customerName}
                            {msg.createdAt ? ` · ${formatDateTime(msg.createdAt)}` : ''}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={handleSendReply}
                  className="p-4 border-t border-[#E4D8CA] bg-[#FCF9F5] flex items-center gap-3"
                >
                  <input
                    type="text"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    disabled={activeConversation.status === 'closed'}
                    placeholder={
                      activeConversation.status === 'closed'
                        ? 'Reopen conversation to send a reply'
                        : 'Write a reply to the customer...'
                    }
                    className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#D8C8B6] rounded-sm focus:border-[#5A1221] focus:outline-none disabled:opacity-60"
                  />
                  <Button
                    type="submit"
                    loading={sending}
                    disabled={!reply.trim() || activeConversation.status === 'closed'}
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-sm text-[#826D73]">
                Select a conversation to view messages.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
