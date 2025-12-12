import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Obtener orden específica
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Acceso denegado' }, { status: 403 });
    }

    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        user: {
          select: { id: true, email: true, name: true, phone: true },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ success: false, error: 'Orden no encontrada' }, { status: 404 });
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Error interno' }, { status: 500 });
  }
}

// PATCH - Actualizar estado de orden
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Acceso denegado' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ success: false, error: 'Orden no encontrada' }, { status: 404 });
    }

    // Actualizar estado de la orden
    if (body.status) {
      await prisma.order.update({
        where: { id },
        data: { status: body.status },
      });
    }

    // Actualizar item específico (entrega)
    if (body.itemId && body.deliveryData) {
      const { deliveryData } = body;
      
      await prisma.orderItem.update({
        where: { id: body.itemId },
        data: {
          deliveredKey: deliveryData.deliveredKey,
          deliveredAccountEmail: deliveryData.deliveredAccountEmail,
          deliveredAccountPassword: deliveryData.deliveredAccountPassword,
          appointmentDate: deliveryData.appointmentDate,
          appointmentTime: deliveryData.appointmentTime,
          appointmentPhone: deliveryData.appointmentPhone,
          isDelivered: true,
          deliveredAt: new Date(),
        },
      });

      // Verificar si todos los items están entregados
      const updatedOrder = await prisma.order.findUnique({
        where: { id },
        include: { items: true },
      });

      const allDelivered = updatedOrder?.items.every((item: { isDelivered: boolean }) => item.isDelivered);
      
      if (allDelivered) {
        await prisma.order.update({
          where: { id },
          data: { status: 'COMPLETED' },
        });
      }
    }

    const finalOrder = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        user: { select: { id: true, email: true, name: true, phone: true } },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Orden actualizada',
      order: finalOrder,
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Error interno' }, { status: 500 });
  }
}
