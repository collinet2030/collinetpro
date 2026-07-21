import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const now = new Date()
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  const [totalRevenue, todayOrders, allOrders, products] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { not: 'CANCELLED' } },
    }),
    prisma.order.count({
      where: { createdAt: { gte: todayStart } },
    }),
    prisma.order.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo },
        status: { not: 'CANCELLED' },
      },
      orderBy: { createdAt: 'asc' },
      select: { total: true, createdAt: true },
    }),
    prisma.product.findMany({
      select: { id: true, name: true, stock: true },
    }),
  ])

  // Build daily revenue for last 7 days
  const dailyRevenue: Record<string, number> = {}
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    const key = d.toISOString().split('T')[0]
    dailyRevenue[key] = 0
  }
  for (const order of allOrders) {
    const key = new Date(order.createdAt).toISOString().split('T')[0]
    if (key in dailyRevenue) dailyRevenue[key] += order.total
  }

  const lowStockProducts = products.filter((p) => p.stock <= 5)

  return NextResponse.json({
    totalRevenue: totalRevenue._sum.total ?? 0,
    ordersToday: todayOrders,
    totalProducts: products.length,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    dailyRevenue: Object.entries(dailyRevenue).map(([date, revenue]) => ({
      date,
      revenue,
    })),
  })
}
