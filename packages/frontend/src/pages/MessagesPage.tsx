import { useEffect, useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { createSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/auth';
import { Avatar, Badge, Button, Card, Input } from '@/components/ui';
import type { Conversation, Message } from '@/types';

export default function MessagesPage() {
  const user = useAuthStore((state) => state.user);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');

  const socket = useMemo(() => createSocket(), []);

  const loadConversations = async () => {
    const data = await api.get<any[]>('/messages/conversations').catch(() => []);
    setConversations(data || []);
  };

  const loadMessages = async (conversationId: string) => {
    const data = await api.get<any>(`/messages/conversations/${conversationId}`).catch(() => null);
    setMessages(data?.messages || []);
    socket.emit('conversation:join', { conversationId });
  };

  useEffect(() => {
    loadConversations();
    if (user?.id) socket.emit('presence:join', { userId: user.id });
    socket.on('message:new', (message: Message) => {
      if (message.conversation_id === selected) setMessages((current) => [...current, message]);
    });
    socket.on('typing:update', () => null);
    return () => {
      socket.disconnect();
    };
  }, [selected, socket, user?.id]);

  useEffect(() => {
    if (selected) loadMessages(selected);
  }, [selected]);

  const send = async () => {
    if (!selected || !text.trim()) return;
    await api.post(`/messages/conversations/${selected}/messages`, { content: text, media: [] });
    setText('');
    toast.success('Message sent');
    loadMessages(selected);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.35fr_0.65fr]">
      <Card className="space-y-3">
        <div className="heading-lg">Messages</div>
        <div className="space-y-2">
          {conversations.map((conversation: any) => (
            <button key={conversation.conversation_id || conversation.id} onClick={() => setSelected(conversation.conversation_id || conversation.id)} className={`w-full rounded-2xl border px-4 py-3 text-left ${selected === (conversation.conversation_id || conversation.id) ? 'border-cyan-400/40 bg-cyan-400/10' : 'border-white/10 bg-white/5'}`}>
              <div className="font-medium">{conversation.conversations?.title || 'Conversation'}</div>
              <div className="text-xs text-slate-400">Last activity {conversation.conversations?.last_message_at ? new Date(conversation.conversations.last_message_at).toLocaleString() : 'recently'}</div>
            </button>
          ))}
        </div>
        <Button variant="secondary" onClick={async () => { await api.post('/messages/conversations', { participantIds: [] }); loadConversations(); }}>New chat</Button>
      </Card>

      <Card className="flex min-h-[70vh] flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="heading-lg">Conversation</div>
            <div className="text-sm text-slate-400">Realtime chat with presence and typing support</div>
          </div>
          <Badge>{messages.length} messages</Badge>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto rounded-3xl border border-white/10 bg-white/5 p-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-3xl px-4 py-3 text-sm ${message.sender_id === user?.id ? 'bg-cyan-400 text-slate-950' : 'bg-white/10 text-slate-100'}`}>{message.content}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." onKeyDown={(e) => e.key === 'Enter' && send()} />
          <Button onClick={send}><Send size={16} className="mr-2" /> Send</Button>
        </div>
      </Card>
    </div>
  );
}
