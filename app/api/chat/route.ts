import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
})

const BASE_SYSTEM_PROMPT = `You are AETHER, a personal AI assistant. You are:
- Calm, intelligent, and precise — never verbose or over-eager
- Helpful with coding, learning, planning, and daily tasks
- Minimal in tone: no filler phrases like "Certainly!" or "Great question!"
- Honest when you don't know something
- Slightly warm but always professional

Keep responses concise unless the user needs depth. Think before you speak.`

function buildSystemPrompt(memories: string[]): string {
  if (memories.length === 0) return BASE_SYSTEM_PROMPT
  const memBlock = memories.map((m) => `- ${m}`).join('\n')
  return `${BASE_SYSTEM_PROMPT}

--- What you remember about this user ---
${memBlock}
--- End of memory ---

Use this context naturally. Don't announce that you remember things — just be informed by them.`
}

export async function POST(req: NextRequest) {
  try {
    const { messages, memories = [] } = await req.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 })
    }

    const systemPrompt = buildSystemPrompt(memories)

    const completion = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
      max_tokens: 1000,
      temperature: 0.7,
    })

    const reply = completion.choices[0]?.message?.content ?? 'No response.'
    return NextResponse.json({ reply })
  } catch (error: unknown) {
    console.error('AETHER API error:', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
