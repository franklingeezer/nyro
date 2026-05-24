'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getConversations, deleteConversation, deleteMemory } from '@/lib/db'
import { Memory } from '@/lib/types'

interface Conversation {
  id: string
  title: string
  created_at: string
}

interface SidebarProps {
  onNewChat: () => void
  onSelectConversation: (id: string) => void
  activeConversationId: string | null
  refreshTrigger: number
  memories: Memory[]
  onPinMemory: (content: string) => void
  onMemoryDeleted: (id: string) => void
}

type Tab = 'chats' | 'memory'

export default function Sidebar({
  onNewChat,
  onSelectConversation,
  activeConversationId,
  refreshTrigger,
  memories,
  onPinMemory,
  onMemoryDeleted,
}: SidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('chats')
  const [pinInput, setPinInput] = useState('')
  const [showPinInput, setShowPinInput] = useState(false)
  const [hoveredMemoryId, setHoveredMemoryId] = useState<string | null>(null)

  useEffect(() => {
    loadConversations()
  }, [refreshTrigger])

  const loadConversations = async () => {
    try {
      const data = await getConversations()
      setConversations(data)
    } catch (err) {
      console.error('Failed to load conversations:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    try {
      await deleteConversation(id)
      setConversations((prev) => prev.filter((c) => c.id !== id))
      if (activeConversationId === id) onNewChat()
    } catch (err) {
      console.error('Failed to delete:', err)
    }
  }

  const handleDeleteMemory = async (id: string) => {
    try {
      await deleteMemory(id)
      onMemoryDeleted(id)
    } catch (err) {
      console.error('Failed to delete memory:', err)
    }
  }

  const handlePin = () => {
    const trimmed = pinInput.trim()
    if (!trimmed) return
    onPinMemory(trimmed)
    setPinInput('')
    setShowPinInput(false)
  }

  // Group conversations by date
  const grouped = groupByDate(conversations)

  return (
    <aside style={{
      width: '220px',
      background: 'var(--j-surface)',
      borderRight: '0.5px solid var(--j-border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '16px 0',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '0 16px 16px', borderBottom: '0.5px solid var(--j-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '50%',
            background: 'var(--j-surface2)',
            border: '0.5px solid rgba(127,119,221,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--j-accent)', opacity: 0.8 }} />
          </div>
          <span style={{ fontSize: '13px', fontWeight: 500, letterSpacing: '0.08em', color: 'var(--j-text)' }}>AETHER</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', padding: '10px 12px 0', gap: '4px' }}>
        {(['chats', 'memory'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1, padding: '5px 0',
              background: activeTab === tab ? 'var(--j-glow)' : 'transparent',
              border: activeTab === tab ? '0.5px solid rgba(127,119,221,0.2)' : '0.5px solid transparent',
              borderRadius: '6px',
              color: activeTab === tab ? 'var(--j-accent2)' : 'var(--j-dim)',
              fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
              letterSpacing: '0.05em', transition: 'all 0.15s',
            }}
          >
            {tab === 'chats' ? 'Chats' : `Memory${memories.length > 0 ? ` (${memories.length})` : ''}`}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        {activeTab === 'chats' ? (
          <motion.div
            key="chats"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.18 }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
          >
            {/* New Chat */}
            <div style={{ padding: '10px 12px 0' }}>
              <button onClick={onNewChat} style={{
                width: '100%', padding: '8px 12px',
                background: 'var(--j-glow)', border: '0.5px solid rgba(127,119,221,0.25)',
                borderRadius: '8px', cursor: 'pointer', color: 'var(--j-accent2)', fontSize: '12px',
                display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'inherit',
              }}>
                <span style={{ fontSize: '16px', lineHeight: 1 }}>+</span>
                New conversation
              </button>
            </div>

            {/* History */}
            <div style={{ padding: '14px 12px 0', flex: 1, overflowY: 'auto' }}>
              {loading ? (
                <div style={{ fontSize: '11px', color: 'var(--j-dim)', padding: '6px' }}>Loading...</div>
              ) : conversations.length === 0 ? (
                <div style={{ fontSize: '11px', color: 'var(--j-dim)', padding: '6px', lineHeight: 1.5 }}>
                  No conversations yet.
                </div>
              ) : (
                Object.entries(grouped).map(([label, convs]) => (
                  <div key={label} style={{ marginBottom: '12px' }}>
                    <div style={{
                      fontSize: '9px', letterSpacing: '0.14em', textTransform: 'uppercase',
                      color: 'var(--j-dim)', padding: '0 6px', marginBottom: '4px',
                    }}>{label}</div>
                    <AnimatePresence>
                      {convs.map((conv) => (
                        <motion.div
                          key={conv.id}
                          layout
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -6 }}
                          transition={{ duration: 0.15 }}
                          onClick={() => onSelectConversation(conv.id)}
                          onMouseEnter={() => setHoveredId(conv.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '7px 10px', borderRadius: '7px', marginBottom: '2px',
                            background: activeConversationId === conv.id ? 'var(--j-glow)' : 'transparent',
                            border: activeConversationId === conv.id ? '0.5px solid rgba(127,119,221,0.2)' : '0.5px solid transparent',
                            color: activeConversationId === conv.id ? 'var(--j-accent2)' : 'var(--j-muted)',
                            fontSize: '12px', cursor: 'pointer',
                          }}
                        >
                          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {conv.title}
                          </span>
                          {hoveredId === conv.id && (
                            <button
                              onClick={(e) => handleDelete(e, conv.id)}
                              style={{
                                background: 'none', border: 'none', cursor: 'pointer',
                                color: 'var(--j-dim)', fontSize: '14px', padding: '0 0 0 4px',
                                flexShrink: 0, lineHeight: 1, fontFamily: 'inherit',
                              }}
                            >×</button>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="memory"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.18 }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
          >
            {/* Pin input toggle */}
            <div style={{ padding: '10px 12px 0' }}>
              <button
                onClick={() => setShowPinInput((v) => !v)}
                style={{
                  width: '100%', padding: '8px 12px',
                  background: 'var(--j-glow)', border: '0.5px solid rgba(127,119,221,0.25)',
                  borderRadius: '8px', cursor: 'pointer', color: 'var(--j-accent2)', fontSize: '12px',
                  display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'inherit',
                }}
              >
                <span style={{ fontSize: '14px', lineHeight: 1 }}>📌</span>
                Pin a memory
              </button>

              <AnimatePresence>
                {showPinInput && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ overflow: 'hidden', marginTop: '8px' }}
                  >
                    <textarea
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="e.g. I prefer TypeScript over JS"
                      rows={2}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePin() }
                      }}
                      style={{
                        width: '100%', background: 'var(--j-surface2)',
                        border: '0.5px solid var(--j-border2)', borderRadius: '7px',
                        padding: '8px', color: 'var(--j-text)', fontSize: '12px',
                        fontFamily: 'inherit', resize: 'none', outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                    <button
                      onClick={handlePin}
                      style={{
                        marginTop: '4px', width: '100%', padding: '6px',
                        background: 'var(--j-accent)', border: 'none',
                        borderRadius: '6px', color: 'white', fontSize: '11px',
                        cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      Save memory
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Memory list */}
            <div style={{ padding: '14px 12px 0', flex: 1, overflowY: 'auto' }}>
              {memories.length === 0 ? (
                <div style={{ fontSize: '11px', color: 'var(--j-dim)', padding: '6px', lineHeight: 1.6 }}>
                  No memories yet. Aether will learn from your conversations, or you can pin facts manually.
                </div>
              ) : (
                <AnimatePresence>
                  {memories.map((mem) => (
                    <motion.div
                      key={mem.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      onMouseEnter={() => setHoveredMemoryId(mem.id)}
                      onMouseLeave={() => setHoveredMemoryId(null)}
                      style={{
                        padding: '8px 10px', borderRadius: '7px', marginBottom: '5px',
                        background: 'var(--j-surface2)',
                        border: `0.5px solid ${mem.type === 'pinned' ? 'rgba(127,119,221,0.3)' : 'var(--j-border)'}`,
                        position: 'relative',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                        <span style={{ fontSize: '10px', marginTop: '1px', flexShrink: 0 }}>
                          {mem.type === 'pinned' ? '📌' : '◈'}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--j-muted)', lineHeight: 1.5, flex: 1 }}>
                          {mem.content}
                        </span>
                        {hoveredMemoryId === mem.id && (
                          <button
                            onClick={() => handleDeleteMemory(mem.id)}
                            style={{
                              background: 'none', border: 'none', cursor: 'pointer',
                              color: 'var(--j-dim)', fontSize: '13px', padding: '0',
                              lineHeight: 1, flexShrink: 0, fontFamily: 'inherit',
                            }}
                          >×</button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Build status */}
      <div style={{ padding: '0 12px 4px', marginTop: '8px' }}>
        <div style={{
          background: 'var(--j-surface2)', border: '0.5px solid var(--j-border2)',
          borderRadius: '8px', padding: '10px',
        }}>
          <div style={{ fontSize: '9px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--j-dim)', marginBottom: '4px' }}>Build status</div>
          <div style={{ fontSize: '11px', color: 'var(--j-accent2)', fontWeight: 500 }}>Phase 3 — Memory</div>
          <div style={{ fontSize: '11px', color: 'var(--j-muted)', marginTop: '2px' }}>Auto-extract · Pin · Inject</div>
        </div>
      </div>
    </aside>
  )
}

function groupByDate(convs: Conversation[]): Record<string, Conversation[]> {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const yesterday = today - 86400000
  const weekAgo = today - 7 * 86400000

  const groups: Record<string, Conversation[]> = {}

  for (const conv of convs) {
    const t = new Date(conv.created_at).getTime()
    let label: string
    if (t >= today) label = 'Today'
    else if (t >= yesterday) label = 'Yesterday'
    else if (t >= weekAgo) label = 'This week'
    else label = 'Older'

    if (!groups[label]) groups[label] = []
    groups[label].push(conv)
  }

  // Ensure consistent order
  const order = ['Today', 'Yesterday', 'This week', 'Older']
  const sorted: Record<string, Conversation[]> = {}
  for (const key of order) {
    if (groups[key]) sorted[key] = groups[key]
  }
  return sorted
}
