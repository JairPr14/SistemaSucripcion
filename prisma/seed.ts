import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Limpiar datos existentes
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // Crear usuarios
  const adminPassword = await bcrypt.hash('admin123', 12);
  const demoPassword = await bcrypt.hash('demo123', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@cejack.com',
      password: adminPassword,
      name: 'Administrador',
      role: 'ADMIN',
    },
  });
  console.log('✅ Usuario admin creado:', admin.email);

  const demoUser = await prisma.user.create({
    data: {
      email: 'demo@cejack.com',
      password: demoPassword,
      name: 'Usuario Demo',
      phone: '999888777',
      address: 'Av. Demo 123, Lima',
      role: 'CUSTOMER',
    },
  });
  console.log('✅ Usuario demo creado:', demoUser.email);

  // Crear productos - Keys de Juegos
  const gameKeys = await prisma.product.createMany({
    data: [
      {
        name: 'FIFA 24 - Key Steam',
        description: 'Key original para Steam. Activación inmediata.',
        price: 79.90,
        image: '/images/products/fifa24.jpg',
        category: 'GAME_KEY',
        stock: 50,
      },
      {
        name: 'GTA V - Key Steam',
        description: 'Grand Theft Auto V para PC. Key Steam.',
        price: 49.90,
        image: '/images/products/gtav.jpg',
        category: 'GAME_KEY',
        stock: 100,
      },
      {
        name: 'Minecraft Java Edition',
        description: 'Key original de Minecraft Java Edition.',
        price: 39.90,
        image: '/images/products/minecraft.jpg',
        category: 'GAME_KEY',
        stock: 200,
      },
      {
        name: 'Elden Ring - Key Steam',
        description: 'El aclamado juego de FromSoftware.',
        price: 89.90,
        image: '/images/products/eldenring.jpg',
        category: 'GAME_KEY',
        stock: 30,
      },
      {
        name: 'Cyberpunk 2077 - Key GOG',
        description: 'Key para GOG Galaxy. Incluye todos los DLCs.',
        price: 69.90,
        image: '/images/products/cyberpunk.jpg',
        category: 'GAME_KEY',
        stock: 45,
      },
    ],
  });
  console.log('✅ Keys de juegos creadas:', gameKeys.count);

  // Crear productos - Cuentas Offline
  const offlineAccounts = await prisma.product.createMany({
    data: [
      {
        name: 'Netflix Premium - 1 Mes',
        description: 'Cuenta compartida Netflix Premium UHD.',
        price: 19.90,
        image: '/images/products/netflix.jpg',
        category: 'OFFLINE_ACCOUNT',
        stock: 100,
      },
      {
        name: 'Spotify Premium - 1 Mes',
        description: 'Cuenta Spotify Premium sin anuncios.',
        price: 14.90,
        image: '/images/products/spotify.jpg',
        category: 'OFFLINE_ACCOUNT',
        stock: 150,
      },
      {
        name: 'Disney+ - 1 Mes',
        description: 'Acceso completo a Disney+.',
        price: 17.90,
        image: '/images/products/disney.jpg',
        category: 'OFFLINE_ACCOUNT',
        stock: 80,
      },
      {
        name: 'Xbox Game Pass Ultimate - 1 Mes',
        description: 'Acceso a cientos de juegos para PC y Xbox.',
        price: 24.90,
        image: '/images/products/gamepass.jpg',
        category: 'OFFLINE_ACCOUNT',
        stock: 60,
      },
    ],
  });
  console.log('✅ Cuentas offline creadas:', offlineAccounts.count);

  // Crear productos - Servicios Técnicos
  const techServices = await prisma.product.createMany({
    data: [
      {
        name: 'Formateo de PC + Windows',
        description: 'Formateo completo, instalación de Windows y drivers.',
        price: 50.00,
        image: '/images/products/formateo.jpg',
        category: 'TECH_SERVICE',
        stock: 999,
      },
      {
        name: 'Limpieza de PC/Laptop',
        description: 'Limpieza interna, cambio de pasta térmica.',
        price: 35.00,
        image: '/images/products/limpieza.jpg',
        category: 'TECH_SERVICE',
        stock: 999,
      },
      {
        name: 'Instalación de Software',
        description: 'Office, Adobe, Antivirus y más.',
        price: 25.00,
        image: '/images/products/software.jpg',
        category: 'TECH_SERVICE',
        stock: 999,
      },
      {
        name: 'Reparación de Hardware',
        description: 'Diagnóstico y reparación de componentes.',
        price: 80.00,
        image: '/images/products/hardware.jpg',
        category: 'TECH_SERVICE',
        stock: 999,
      },
    ],
  });
  console.log('✅ Servicios técnicos creados:', techServices.count);

  // Crear cupones
  const coupons = await prisma.coupon.createMany({
    data: [
      {
        code: 'BIENVENIDO10',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        description: '10% de descuento en tu primera compra',
        minPurchase: 30,
        maxUses: 1000,
      },
      {
        code: 'GAMING20',
        discountType: 'PERCENTAGE',
        discountValue: 20,
        description: '20% en keys de juegos',
        minPurchase: 50,
        maxUses: 500,
      },
      {
        code: 'FIJO15',
        discountType: 'FIXED',
        discountValue: 15,
        description: 'S/15 de descuento',
        minPurchase: 60,
        maxUses: 200,
      },
    ],
  });
  console.log('✅ Cupones creados:', coupons.count);

  console.log('\n🎉 Seed completado exitosamente!');
  console.log('\n📧 Credenciales de prueba:');
  console.log('   Admin: admin@cejack.com / admin123');
  console.log('   Demo:  demo@cejack.com / demo123');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
