import { supabase } from '../config/supabase.js';
import { createNotification } from '../services/notify.js';

export async function listConversations(req, res, next) {
  try {
    const { data: memberships, error } = await supabase.from('conversation_members').select('conversation_id, conversations(*), last_read_at').eq('user_id', req.user.id);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, data: memberships || [] });
  } catch (error) {
    next(error);
  }
}

export async function createConversation(req, res, next) {
  try {
    const { participantIds = [], title = '' } = req.body;
    const createdBy = req.user.id;
    const { data: conversation, error } = await supabase.from('conversations').insert({ created_by: createdBy, title }).select('*').single();
    if (error) return res.status(400).json({ success: false, message: error.message });

    const members = [createdBy, ...participantIds.filter(Boolean)];
    await supabase.from('conversation_members').insert(members.map((userId) => ({ conversation_id: conversation.id, user_id: userId })));
    res.status(201).json({ success: true, data: conversation });
  } catch (error) {
    next(error);
  }
}

export async function getConversationMessages(req, res, next) {
  try {
    const { conversationId } = req.params;
    const { data: isMember } = await supabase.from('conversation_members').select('*').eq('conversation_id', conversationId).eq('user_id', req.user.id).maybeSingle();
    if (!isMember) return res.status(403).json({ success: false, message: 'Forbidden' });

    const [{ data: messages }, { data: members }] = await Promise.all([
      supabase.from('messages').select('*').eq('conversation_id', conversationId).order('created_at', { ascending: true }),
      supabase.from('conversation_members').select('user_id, profiles(*)').eq('conversation_id', conversationId)
    ]);

    res.json({ success: true, data: { messages: messages || [], members: members || [] } });
  } catch (error) {
    next(error);
  }
}

export async function sendMessage(req, res, next) {
  try {
    const { conversationId } = req.params;
    const { content = '', media = [] } = req.body;
    const { data: isMember } = await supabase.from('conversation_members').select('*').eq('conversation_id', conversationId).eq('user_id', req.user.id).maybeSingle();
    if (!isMember) return res.status(403).json({ success: false, message: 'Forbidden' });

    const { data: message, error } = await supabase.from('messages').insert({ conversation_id: conversationId, sender_id: req.user.id, content, media }).select('*').single();
    if (error) return res.status(400).json({ success: false, message: error.message });

    const io = req.app.get('io');
    if (io) io.to(`conversation:${conversationId}`).emit('message:new', message);

    const { data: recipients } = await supabase.from('conversation_members').select('user_id').eq('conversation_id', conversationId).neq('user_id', req.user.id);
    for (const recipient of recipients || []) {
      await createNotification({
        user_id: recipient.user_id,
        actor_id: req.user.id,
        type: 'message',
        entity_type: 'conversation',
        entity_id: conversationId,
        data: { message_id: message.id }
      });
    }

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
}

export async function markConversationRead(req, res, next) {
  try {
    const { conversationId } = req.params;
    const { error } = await supabase.from('conversation_members').update({ last_read_at: new Date().toISOString() }).eq('conversation_id', conversationId).eq('user_id', req.user.id);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
