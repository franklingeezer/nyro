import { Message } from '@/lib/types'

interface MessageBubbleProps {
  message: Message
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'

  return (
    <div
      className="msg-appear"
      style={{
        display: 'flex',
        gap: '10px',
        alignItems: 'flex-start',
      }}
    >
      {/* Avatar */}
      <div style={{
        width: '26px', height: '26px', borderRadius: '50%',
        flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '10px', fontWeight: 500, marginTop: '2px',
        background: 'var(--j-surface2)',
        border: isUser
          ? '0.5px solid var(--j-border2)'
          : '0.5px solid rgba(127,119,221,0.35)',
        color: isUser ? 'var(--j-muted)' : 'var(--j-accent2)',
      }}>
        {isUser ? 'Y' : 'A'}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '10px', color: 'var(--j-dim)',
          marginBottom: '4px', letterSpacing: '0.05em',
        }}>
          {isUser ? 'You' : 'AETHER'}
        </div>
        <div style={{
          fontSize: '13px', lineHeight: 1.65,
          color: isUser ? 'var(--j-muted)' : 'var(--j-text)',
          whiteSpace: 'pre-wrap', wordBreak: 'break-word',
        }}>
          {message.content}
        </div>
      </div>
    </div>
  )
}
