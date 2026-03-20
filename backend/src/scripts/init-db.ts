import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Инициализация базы данных...');

  // Создаем админа по умолчанию
  const login = 'admin';
  const password = 'admin123'; // Пароль по умолчанию
  
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await prisma.admin.upsert({
      where: { login },
      update: {},
      create: {
        login,
        password: hashedPassword,
      },
    });

    console.log('✓ Админ создан:');
    console.log(`  Логин: ${login}`);
    console.log(`  Пароль: ${password}`);
    console.log('\n⚠️  Обязательно смените пароль после первого входа!');
  } catch (error) {
    console.error('Ошибка создания админа:', error);
  }

  // Проверяем подключение
  await prisma.$queryRaw`SELECT 1`;
  console.log('✓ Подключение к базе данных проверено');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
