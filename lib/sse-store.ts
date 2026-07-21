// Simple in-memory SSE connection store
// Used to broadcast new order events to connected admin clients

type SSEClient = {
  id: string
  controller: ReadableStreamDefaultController
}

const clients = new Map<string, SSEClient>()

export function addClient(id: string, controller: ReadableStreamDefaultController) {
  clients.set(id, { id, controller })
}

export function removeClient(id: string) {
  clients.delete(id)
}

export function broadcastNewOrder(order: object) {
  const data = `data: ${JSON.stringify({ type: 'NEW_ORDER', order })}\n\n`
  const encoder = new TextEncoder()
  clients.forEach((client) => {
    try {
      client.controller.enqueue(encoder.encode(data))
    } catch {
      clients.delete(client.id)
    }
  })
}
