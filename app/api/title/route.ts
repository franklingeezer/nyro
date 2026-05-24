import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
})

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json()

    const completion = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content:
            'Generate a short, specific chat title (3–6 words, no quotes, no punctuation) that captures what the user is asking about. Only output the title — nothing else.',
        },
        { role: 'user', content: message },
      ],
      max_tokens: 20,
      temperature: 0.4,
    })

    const title = completion.choices[0]?.message?.content?.trim() ?? message.slice(0, 40)
    return NextResponse.json({ title })
  } catch (error) {
    console.error('Title generation error:', error)
    return NextResponse.json({ title: 'New conversation' }, { status: 200 })
  }
}
