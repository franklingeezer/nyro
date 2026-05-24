import { supabase } from './supabase'
import { Memory, Message } from './types'

// ── Conversations ──────────────────────────────────────────

export async function createConversation(tempTitle: string) {
  const title = tempTitle.slice(0, 40) + (tempTitle.length > 40 ? '…' : '')
  const { data, error } = await supabase
    .from('conversations')
    .insert({ title })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateConversationTitle(id: string, title: string) {
  const { error } = await supabase
    .from('conversations')
    .update({ title })
    .eq('id', id)
  if (error) throw error
}

export async function getConversations() {
  const { data, error } = await supabase
    .from('conversations')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function deleteConversation(id: string) {
  const { error } = await supabase
    .from('conversations')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ── Messages ───────────────────────────────────────────────

export async function saveMessage(
  conversationId: string,
  role: 'user' | 'assistant',
  content: string
) {
  const { data, error } = await supabase
    .from('messages')
    .insert({ conversation_id: conversationId, role, content })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data.map((m) => ({
    id: m.id,
    role: m.role,
    content: m.content,
    timestamp: new Date(m.created_at),
  }))
}

// ── Memory ─────────────────────────────────────────────────

export async function getMemories(): Promise<Memory[]> {
  const { data, error } = await supabase
    .from('memories')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Memory[]
}

export async function saveMemory(content: string, type: 'auto' | 'pinned'): Promise<Memory> {
  const { data, error } = await supabase
    .from('memories')
    .insert({ content, type })
    .select()
    .single()
  if (error) throw error
  return data as Memory
}

export async function deleteMemory(id: string) {
  const { error } = await supabase
    .from('memories')
    .delete()
    .eq('id', id)
  if (error) throw error
}
