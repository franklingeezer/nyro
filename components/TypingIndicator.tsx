export default function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
      <div style={{
        width: '26px', height: '26px', borderRadius: '50%',
        flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '10px', fontWeight: 500, marginTop: '2px',
        background: 'var(--j-surface2)',
        border: '0.5px solid rgba(127,119,221,0.35)',
        color: 'var(--j-accent2)',
      }}>
        A
      </div>
      <div style={{ paddingTop: '6px' }}>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="typing-dot"
              style={{
                width: '5px', height: '5px', borderRadius: '50%',
                background: 'var(--j-accent)', opacity: 0.5,
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
