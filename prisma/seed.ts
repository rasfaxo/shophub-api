import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin12345", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@shophub.local" },
    update: {},
    create: {
      email: "admin@shophub.local",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const existing = await prisma.product.findFirst({
    where: { name: "Sample Product" },
  });
  if (!existing) {
    await prisma.product.create({
      data: {
        name: "Sample Product",
        description: "A seeded sample product",
        // use string for Decimal to be portable across providers
        price: "9.99",
      },
    });
  }

  console.log("Seed complete. Admin id:", admin.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
