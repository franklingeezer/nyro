import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
})

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json()

    const transcript = messages
      .map((m: { role: string; content: string }) => `${m.role}: ${m.content}`)
      .join('\n')

    const completion = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `You extract concise, lasting facts about the USER from conversations.
Rules:
- Only extract facts about the USER (preferences, goals, projects, skills, habits, context).
- Each memory is one short sentence.
- Skip anything generic, temporary, or obvious.
- If nothing is worth remembering, return an empty array.
- Respond ONLY with a JSON array of strings. No explanation. No markdown.
Example: ["Prefers TypeScript over JavaScript", "Working on a personal AI called Aether", "Likes minimal dark UIs"]`,
        },
        { role: 'user', content: transcript },
      ],
      max_tokens: 300,
      temperature: 0.3,
    })

    const raw = completion.choices[0]?.message?.content?.trim() ?? '[]'
    let facts: string[] = []
    try {
      facts = JSON.parse(raw)
    } catch {
      // parse failed — return empty
    }

    return NextResponse.json({ facts })
  } catch (error) {
    console.error('Memory extraction error:', error)
    return NextResponse.json({ facts: [] }, { status: 200 })
  }
}
