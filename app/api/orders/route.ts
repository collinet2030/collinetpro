import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { broadcastNewOrder } from '@/lib/sse-store'

export async function GET(_req: NextRequest) {
  const orders = await prisma.order.findMany({
    include: {
      items: {
        include: { product: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(orders)
}

export async function POST(req: NextRequest) {
  const body = await req.json()

  // Validate cart items and check stock
  for (const item of body.items) {
    const product = await prisma.product.findUnique({
      where: { id: item.productId },
    })
    if (!product) {
      return NextResponse.json(
        { error: `Product ${item.productId} not found` },
        { status: 404 }
      )
    }
    if (product.stock < item.quantity) {
      return NextResponse.json(
        { error: `Insufficient stock for ${product.name}` },
        { status: 400 }
      )
    }
  }

  const total = body.items.reduce(
    (sum: number, item: { price: number; quantity: number }) =>
      sum + item.price * item.quantity,
    0
  )

  const order = await prisma.order.create({
    data: {
      customerName: body.customerName,
      email: body.email,
      phone: body.phone,
      address: body.address,
      city: body.city,
      country: body.country,
      total,
      status: 'PENDING',
      items: {
        create: body.items.map(
          (item: {
            productId: number
            quantity: number
            size: string
            price: number
          }) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
            price: item.price,
          })
        ),
      },
    },
    include: {
      items: {
        include: { product: true },
      },
    },
  })

  // Reduce stock for each item
  for (const item of body.items) {
    await prisma.product.update({
      where: { id: item.productId },
      data: { stock: { decrement: item.quantity } },
    })
  }

  // Broadcast to connected admin SSE clients
  broadcastNewOrder(order)

  return NextResponse.json(order, { status: 201 })
}
