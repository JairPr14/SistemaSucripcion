import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// GET - Obtener órdenes del usuario
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: {
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error('Error al obtener órdenes:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// POST - Crear nueva orden
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { items, total, paymentMethod, paymentProof, couponCode, discount } = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'El carrito está vacío' },
        { status: 400 }
      );
    }

    // Generar número de orden
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Mapear categorías
    const categoryMap: Record<string, 'GAME_KEY' | 'OFFLINE_ACCOUNT' | 'TECH_SERVICE'> = {
      'keys': 'GAME_KEY',
      'game-keys': 'GAME_KEY',
      'game_key': 'GAME_KEY',
      'cuentas': 'OFFLINE_ACCOUNT',
      'offline-accounts': 'OFFLINE_ACCOUNT',
      'offline_account': 'OFFLINE_ACCOUNT',
      'servicios': 'TECH_SERVICE',
      'tech-services': 'TECH_SERVICE',
      'tech_service': 'TECH_SERVICE',
    };

    // Crear la orden
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: user.id,
        total,
        paymentMethod: paymentMethod?.toUpperCase() || 'YAPE',
        paymentProof,
        couponCode,
        discount: discount || 0,
        items: {
          create: items.map((item: { name: string; price: number; quantity: number; category?: string }) => ({
            productName: item.name,
            productPrice: item.price,
            quantity: item.quantity || 1,
            category: categoryMap[item.category?.toLowerCase() || 'game_key'] || 'GAME_KEY',
          })),
        },
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Orden creada exitosamente',
      order,
    });
  } catch (error) {
    console.error('Error al crear orden:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
