'use client'

import { useState, useEffect, useRef } from 'react'
import { Message, Memory } from '@/lib/types'
import {
  createConversation,
  updateConversationTitle,
  saveMessage,
  getMessages,
  getMemories,
  saveMemory,
} from '@/lib/db'
import Sidebar from '@/components/Sidebar'
import Chat from '@/components/Chat'

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [memories, setMemories] = useState<Memory[]>([])
  const isFirstMessage = useRef(true)

  useEffect(() => {
    loadMemories()
  }, [])

  const loadMemories = async () => {
    try {
      const data = await getMemories()
      setMemories(data)
    } catch (err) {
      console.error('Failed to load memories:', err)
    }
  }

  const handleSend = async (content: string) => {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    try {
      // Create conversation on first message
      let convId = activeConversationId
      if (!convId) {
        const conv = await createConversation(content)
        convId = conv.id
        setActiveConversationId(convId)
        isFirstMessage.current = true
        setRefreshTrigger((n) => n + 1)

        // Generate smart title in background
        fetch('/api/title', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: content }),
        })
          .then((r) => r.json())
          .then(async ({ title }) => {
            if (title && convId) {
              await updateConversationTitle(convId, title)
              setRefreshTrigger((n) => n + 1)
            }
          })
          .catch(() => {})
      }

      // Save user message
      await saveMessage(convId, 'user', content)

      // Build history for API
      const history = [...messages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }))

      // Call chat API with injected memories
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history,
          memories: memories.map((m) => m.content),
        }),
      })

      if (!res.ok) throw new Error(`API error: ${res.status}`)

      const data = await res.json()
      const reply = data.reply

      await saveMessage(convId, 'assistant', reply)

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: reply,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])

      // Auto-extract memories after every 4th exchange (every 8 messages)
      const newHistory = [...history, { role: 'assistant', content: reply }]
      if (newHistory.length % 8 === 0) {
        extractMemories(newHistory)
      }
    } catch (err) {
      console.error('Send failed:', err)
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: 'Something went wrong. Check your API key and Supabase config.',
          timestamp: new Date(),
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const extractMemories = async (history: { role: string; content: string }[]) => {
    try {
      const res = await fetch('/api/memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      })
      const { facts } = await res.json()
      for (const fact of facts as string[]) {
        const saved = await saveMemory(fact, 'auto')
        setMemories((prev) => [saved, ...prev])
      }
    } catch (err) {
      console.error('Memory extraction failed:', err)
    }
  }

  const handlePinMemory = async (content: string) => {
    try {
      const saved = await saveMemory(content, 'pinned')
      setMemories((prev) => [saved, ...prev])
    } catch (err) {
      console.error('Pin memory failed:', err)
    }
  }

  const handleMemoryDeleted = (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id))
  }

  const handleNewChat = () => {
    setMessages([])
    setActiveConversationId(null)
    isFirstMessage.current = true
  }

  const handleSelectConversation = async (id: string) => {
    setActiveConversationId(id)
    setIsLoading(true)
    try {
      const msgs = await getMessages(id)
      setMessages(msgs)
    } catch (err) {
      console.error('Failed to load messages:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--j-bg)' }}>
      <Sidebar
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        activeConversationId={activeConversationId}
        refreshTrigger={refreshTrigger}
        memories={memories}
        onPinMemory={handlePinMemory}
        onMemoryDeleted={handleMemoryDeleted}
      />
      <Chat messages={messages} onSend={handleSend} isLoading={isLoading} />
    </main>
  )
}
