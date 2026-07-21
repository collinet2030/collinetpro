import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const brand = searchParams.get('brand')
  const featured = searchParams.get('featured')
  const search = searchParams.get('search')

  const where: Record<string, unknown> = {}
  if (category && category !== 'All') where.category = category
  if (brand && brand !== 'All') where.brand = brand
  if (featured === 'true') where.featured = true
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { brand: { contains: search } },
      { description: { contains: search } },
    ]
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(products)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const product = await prisma.product.create({
    data: {
      name: body.name,
      brand: body.brand,
      price: parseFloat(body.price),
      description: body.description,
      imageUrl: body.imageUrl,
      stock: parseInt(body.stock),
      sizes: typeof body.sizes === 'string' ? body.sizes : JSON.stringify(body.sizes),
      category: body.category,
      featured: body.featured ?? false,
    },
  })
  return NextResponse.json(product, { status: 201 })
}
