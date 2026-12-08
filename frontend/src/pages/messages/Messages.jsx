import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, Plus, ArrowLeft, MessageSquare } from 'lucide-react';
import { chatService } from '../../services/chatService';
import { userService } from '../../services/userService';
import { getSocket } from '../../services/socket';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import ConversationList from '../../components/chat/ConversationList';
import MessageBubble from '../../components/chat/MessageBubble';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';

export default function Messages() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const initialConvId = searchParams.get('conv');

  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [typingUser, setTypingUser] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [connected, setConnected] = useState(false);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const myId = user?.id || user?._id;

  useEffect(() => {
    chatService
      .getConversations()
      .then((list) => {
        setConversations(list);
        if (initialConvId) {
          const found = list.find((c) => (c.id || c._id) === initialConvId);
          if (found) setSelectedConv(found);
        } else if (list.length > 0) {
          setSelectedConv(list[0]);
        }
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load conversations')))
      .finally(() => setLoading(false));
  }, [initialConvId, toast]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    setConnected(socket.connected);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onOnline = (payload) => setOnlineUserIds(payload.onlineUserIds || []);
    const onOffline = (payload) => setOnlineUserIds(payload.onlineUserIds || []);
    const onReceiveMessage = (msg) => {
      const selectedId = selectedConv?.id || selectedConv?._id;
      if (msg.conversationId === selectedId) {
        setMessages((prev) => {
          const mid = msg.id || msg._id;
          if (prev.some((m) => (m.id || m._id) === mid)) return prev;
          return [...prev, msg];
        });
      }
      setConversations((prev) =>
        prev.map((c) =>
          (c.id || c._id) === msg.conversationId
            ? { ...c, lastMessage: msg.content, lastMessageAt: msg.createdAt }
            : c
        )
      );
    };
    const onTyping = ({ conversationId, name, userId }) => {
      if (conversationId === (selectedConv?.id || selectedConv?._id) && userId !== myId) {
        setTypingUser(name);
      }
    };
    const onStopTyping = ({ conversationId }) => {
      if (conversationId === (selectedConv?.id || selectedConv?._id)) {
        setTypingUser('');
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('online', onOnline);
    socket.on('offline', onOffline);
    socket.on('receiveMessage', onReceiveMessage);
    socket.on('typing', onTyping);
    socket.on('stopTyping', onStopTyping);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('online', onOnline);
      socket.off('offline', onOffline);
      socket.off('receiveMessage', onReceiveMessage);
      socket.off('typing', onTyping);
      socket.off('stopTyping', onStopTyping);
    };
  }, [selectedConv, myId]);

  useEffect(() => {
    const cid = selectedConv?.id || selectedConv?._id;
    if (!cid) return;

    setLoadingMsgs(true);
    setTypingUser('');
    chatService
      .getMessages(cid)
      .then((list) => {
        setMessages(list);
        const socket = getSocket();
        if (socket) {
          socket.emit('joinConversation', { conversationId: cid });
          socket.emit('messageRead', { conversationId: cid });
        }
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load messages')))
      .finally(() => setLoadingMsgs(false));
  }, [selectedConv, toast]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleInputChange = (val) => {
    setText(val);
    const socket = getSocket();
    const cid = selectedConv?.id || selectedConv?._id;
    if (!socket || !cid) return;
    socket.emit('typing', { conversationId: cid });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stopTyping', { conversationId: cid });
    }, 1200);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const cid = selectedConv?.id || selectedConv?._id;
    if (!cid || !text.trim()) return;

    const content = text.trim();
    setText('');

    const socket = getSocket();
    if (socket?.connected) {
      socket.emit('stopTyping', { conversationId: cid });
      socket.emit('sendMessage', { conversationId: cid, content });
    } else {
      try {
        const msg = await chatService.sendMessage(cid, { content });
        setMessages((prev) => [...prev, msg]);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to send message'));
      }
    }
  };

  const handleDeleteMessage = async (msgId) => {
    try {
      await chatService.deleteMessage(msgId);
      setMessages((prev) => prev.filter((m) => (m.id || m._id) !== msgId));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete message'));
    }
  };

  const openNewChatModal = async () => {
    setNewChatOpen(true);
    try {
      const list = await userService.listUsers();
      setUsers(list.filter((u) => (u.id || u._id) !== myId));
    } catch {}
  };

  const startDirectChat = async (participantId) => {
    try {
      const conv = await chatService.createOrGetConversation({
        type: 'DIRECT',
        participantId,
      });
      setNewChatOpen(false);
      setConversations((prev) => {
        const cid = conv.id || conv._id;
        if (prev.some((c) => (c.id || c._id) === cid)) return prev;
        return [conv, ...prev];
      });
      setSelectedConv(conv);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to start conversation'));
    }
  };

  if (loading) return <Loader label="Loading messages..." />;

  const selectedId = selectedConv?.id || selectedConv?._id;
  const activeOther =
    selectedConv && selectedConv.type !== 'TEAM'
      ? selectedConv.participants?.find((p) => (p.id || p._id) !== myId)
      : null;
  const activeTitle =
    selectedConv?.type === 'TEAM'
      ? selectedConv.teamId?.name || 'Team Chat'
      : activeOther?.name || 'Select a conversation';

  return (
    <div className="flex h-[calc(100vh-140px)] min-h-[480px] overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">
      {/* Sidebar List */}
      <div
        className={`flex w-full flex-col border-r border-purple-100 md:w-80 ${
          selectedConv ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="flex items-center justify-between border-b border-purple-100 px-4 py-3.5">
          <div>
            <h1 className="text-base font-extrabold text-[#21152D]">Messages</h1>
            <p className="text-[11px] text-[#756B80]">
              {connected ? 'Real-time connected' : 'REST fallback mode'}
            </p>
          </div>
          <button
            type="button"
            onClick={openNewChatModal}
            className="btn-accent px-2.5 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> New
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="p-6 text-center text-xs text-[#756B80]">
              No conversations yet. Start a direct chat!
            </p>
          ) : (
            <ConversationList
              conversations={conversations}
              selectedId={selectedId}
              onSelect={setSelectedConv}
              currentUserId={myId}
              onlineUserIds={onlineUserIds}
            />
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div
        className={`flex flex-1 flex-col bg-[#FAF8FD] ${
          !selectedConv ? 'hidden md:flex' : 'flex'
        }`}
      >
        {!selectedConv ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <MessageSquare className="h-10 w-10 text-[#6415A8]" />
            <p className="mt-2 font-bold text-[#21152D]">Select a Conversation</p>
            <p className="mt-1 text-xs text-[#756B80]">
              Pick an existing thread or click New to message a classmate.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-purple-100 bg-white px-4 py-3">
              <button
                type="button"
                onClick={() => setSelectedConv(null)}
                className="rounded-lg p-1.5 text-[#6415A8] hover:bg-[#F3EAFE] md:hidden"
                aria-label="Back to conversations"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <Avatar name={activeTitle} src={activeOther?.profileImage} size="sm" />
              <div>
                <p className="text-sm font-bold text-[#21152D]">{activeTitle}</p>
                {typingUser ? (
                  <p className="text-xs font-medium text-[#F47A12]">
                    {typingUser} is typing...
                  </p>
                ) : (
                  activeOther && (
                    <p className="text-xs text-[#756B80]">
                      {onlineUserIds.includes(activeOther.id || activeOther._id)
                        ? 'Online'
                        : 'Offline'}
                    </p>
                  )
                )}
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {loadingMsgs ? (
                <Loader label="Loading conversation..." />
              ) : messages.length === 0 ? (
                <p className="py-12 text-center text-xs text-[#756B80]">
                  No messages yet. Say hello!
                </p>
              ) : (
                messages.map((m) => (
                  <MessageBubble
                    key={m.id || m._id}
                    message={m}
                    isMine={(m.senderId?.id || m.senderId?._id) === myId}
                    onDelete={handleDeleteMessage}
                  />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-purple-100 bg-white p-3"
            >
              <input
                type="text"
                value={text}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Type your message..."
                className="input-field flex-1"
              />
              <button type="submit" className="btn-accent px-4 py-2">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </div>

      <Modal
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        title="Start Direct Message"
      >
        <div className="max-h-80 divide-y divide-purple-50 overflow-y-auto">
          {users.map((u) => {
            const uid = u.id || u._id;
            return (
              <button
                key={uid}
                type="button"
                onClick={() => startDirectChat(uid)}
                className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-[#FAF8FD]"
              >
                <Avatar name={u.name} src={u.profileImage} size="sm" />
                <div>
                  <p className="text-sm font-bold text-[#21152D]">{u.name}</p>
                  <p className="text-xs text-[#756B80]">
                    {u.role} • {u.email}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}
