import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET - Obtener todos los productos
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '50');
    const page = parseInt(searchParams.get('page') || '1');

    // Mapear categorías del frontend al enum
    const categoryMap: Record<string, 'GAME_KEY' | 'OFFLINE_ACCOUNT' | 'TECH_SERVICE'> = {
      'keys': 'GAME_KEY',
      'game-keys': 'GAME_KEY',
      'cuentas': 'OFFLINE_ACCOUNT',
      'offline-accounts': 'OFFLINE_ACCOUNT',
      'servicios': 'TECH_SERVICE',
      'tech-services': 'TECH_SERVICE',
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { isActive: true };

    if (category && categoryMap[category]) {
      where.category = categoryMap[category];
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
