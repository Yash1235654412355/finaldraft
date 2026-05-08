import { supabase } from '../config/supabase.js';

export async function createNotification(payload) {
  const { error } = await supabase.from('notifications').insert(payload);
  if (error) throw error;
}

export async function emitNotification(io, userId, payload) {
  if (io) {
    io.to(`user:${userId}`).emit('notification:new', payload);
  }
}
