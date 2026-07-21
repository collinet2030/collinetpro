import { NextRequest } from 'next/server'
import { addClient, removeClient } from '@/lib/sse-store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest) {
  const clientId = Math.random().toString(36).slice(2)

  const stream = new ReadableStream({
    start(controller) {
      addClient(clientId, controller)

      const encoder = new TextEncoder()
      // Send initial connection confirmation
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: 'CONNECTED', clientId })}\n\n`)
      )

      // Keep-alive ping every 20 seconds
      const interval = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': ping\n\n'))
        } catch {
          clearInterval(interval)
        }
      }, 20000)
    },
    cancel() {
      removeClient(clientId)
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
