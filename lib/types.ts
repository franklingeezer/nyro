export type Role = 'user' | 'assistant'

export interface Message {
  id: string
  role: Role
  content: string
  timestamp: Date
}

export type MemoryType = 'auto' | 'pinned'

export interface Memory {
  id: string
  content: string
  type: MemoryType
  created_at: string
}
