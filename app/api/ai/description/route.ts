import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  const { name, brand, category, price } = await req.json()

  if (!name || !brand) {
    return NextResponse.json(
      { error: 'Product name and brand are required' },
      { status: 400 }
    )
  }

  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key-here') {
    return NextResponse.json(
      { error: 'OpenAI API key not configured. Please add your OPENAI_API_KEY to .env.local' },
      { status: 500 }
    )
  }

  const prompt = `You are a luxury sneaker copywriter for colli_Luxury, an exclusive high-end sneaker boutique.

Write a compelling, premium product description for:
- Sneaker Name: ${name}
- Brand: ${brand}
- Category: ${category || 'Lifestyle'}
- Price: $${price || ''}

The description should:
- Be 2-3 sentences long
- Capture the heritage, craftsmanship, and street culture appeal of the sneaker
- Use evocative, aspirational language that speaks to sneaker enthusiasts
- NOT use clichés like "game-changer" or "revolutionary"
- Feel authentic and authoritative

Return only the description text, no quotes, no extra formatting.`

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 150,
    temperature: 0.8,
  })

  const description = completion.choices[0]?.message?.content?.trim() ?? ''
  return NextResponse.json({ description })
}
