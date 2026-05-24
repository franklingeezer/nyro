'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Message } from '@/lib/types'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'

interface ChatProps {
  messages: Message[]
  onSend: (content: string) => Promise<void>
  isLoading: boolean
}

export default function Chat({ messages, onSend, isLoading }: ChatProps) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const isEmpty = messages.length === 0

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSubmit = async () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return
    setInput('')
    await onSend(trimmed)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        padding: '14px 20px',
        borderBottom: '0.5px solid var(--j-border)',
        display: 'flex', alignItems: 'center', gap: '10px',
        flexShrink: 0,
      }}>
        <div style={{
          width: '30px', height: '30px', borderRadius: '50%',
          background: 'var(--j-surface2)',
          border: '0.5px solid rgba(127,119,221,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <motion.div
            animate={{ opacity: isLoading ? [0.5, 1, 0.5] : 0.7, scale: isLoading ? [1, 1.15, 1] : 1 }}
            transition={{ duration: 1.2, repeat: isLoading ? Infinity : 0, ease: 'easeInOut' }}
            style={{ width: '13px', height: '13px', borderRadius: '50%', background: 'var(--j-accent)' }}
          />
        </div>
        <div>
          <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--j-text)' }}>AETHER</div>
          <motion.div
            key={isLoading ? 'thinking' : 'ready'}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ fontSize: '11px', color: 'var(--j-dim)' }}
          >
            {isLoading ? 'Thinking...' : 'Ready'}
          </motion.div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <motion.div
            animate={{ background: isLoading ? 'var(--j-accent)' : '#28c840' }}
            transition={{ duration: 0.3 }}
            style={{ width: '6px', height: '6px', borderRadius: '50%' }}
          />
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: isEmpty ? '0' : '24px 20px',
        display: 'flex', flexDirection: 'column', gap: '20px',
      }}>
        <AnimatePresence initial={false}>
          {isEmpty ? (
            <EmptyState key="empty" />
          ) : (
            <>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                >
                  <MessageBubble message={msg} />
                </motion.div>
              ))}
              {isLoading && (
                <motion.div
                  key="typing"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <TypingIndicator />
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Input */}
      <div style={{
        padding: '12px 16px 16px',
        borderTop: '0.5px solid var(--j-border)',
        background: 'var(--j-surface)',
        flexShrink: 0,
      }}>
        <div style={{
          display: 'flex', alignItems: 'flex-end', gap: '10px',
          background: 'var(--j-surface2)',
          border: '0.5px solid var(--j-border2)',
          borderRadius: '10px', padding: '10px 12px',
        }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AETHER anything…"
            rows={1}
            disabled={isLoading}
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: 'var(--j-text)', fontSize: '13px', fontFamily: 'inherit',
              resize: 'none', lineHeight: '1.5', maxHeight: '120px',
            }}
          />
          <motion.button
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading}
            whileTap={input.trim() && !isLoading ? { scale: 0.9 } : {}}
            style={{
              width: '28px', height: '28px', borderRadius: '7px', flexShrink: 0,
              background: input.trim() && !isLoading ? 'var(--j-accent)' : 'var(--j-surface)',
              border: '0.5px solid var(--j-border2)',
              cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '14px', color: 'white',
            }}
          >
            ↑
          </motion.button>
        </div>
        <div style={{
          fontSize: '10px', color: 'var(--j-dim)',
          textAlign: 'center', marginTop: '8px',
        }}>
          Enter to send · Shift+Enter for new line
        </div>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: '12px', padding: '40px 20px',
      }}
    >
      <div style={{
        width: '52px', height: '52px', borderRadius: '50%',
        background: 'var(--j-surface2)',
        border: '0.5px solid rgba(127,119,221,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '8px',
      }}>
        <div style={{
          width: '22px', height: '22px', borderRadius: '50%',
          background: 'var(--j-accent)', opacity: 0.7,
        }} />
      </div>
      <div style={{ fontSize: '16px', fontWeight: 500, color: 'var(--j-text)' }}>
        Good to see you.
      </div>
      <div style={{ fontSize: '13px', color: 'var(--j-muted)', textAlign: 'center', maxWidth: '300px', lineHeight: 1.6 }}>
        I'm AETHER — your personal AI. Ask me anything: code, planning, learning, daily tasks.
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px', justifyContent: 'center',
      }}>
        {[
          'Help me plan my day',
          'Write a Python function',
          'Explain async/await',
          'Review my code',
        ].map((s, i) => (
          <motion.div
            key={s}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            style={{
              padding: '6px 12px', borderRadius: '6px',
              background: 'var(--j-surface2)',
              border: '0.5px solid var(--j-border2)',
              fontSize: '11px', color: 'var(--j-muted)', cursor: 'default',
            }}
          >
            {s}
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
