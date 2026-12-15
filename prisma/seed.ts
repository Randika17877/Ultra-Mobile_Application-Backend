
import 'dotenv/config';

import { PrismaClient, ProductStatus } from '../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const products = [
    {
      category: 'Smartphones',
      title: 'Samsung Galaxy S24',
      description: 'Samsung Galaxy S24 smartphone.',
      price: 245000,
      stockCount: 15,
      image: 'https://placehold.co/600x600/png?text=Samsung+Galaxy+S24',
    },
    {
      category: 'Smartphones',
      title: 'iPhone 15',
      description: 'Apple iPhone 15 smartphone.',
      price: 285000,
      stockCount: 10,
      image: 'https://placehold.co/600x600/png?text=iPhone+15',
    },
    {
      category: 'Smartphones',
      title: 'Redmi Note 13',
      description: 'Xiaomi Redmi Note 13 smartphone.',
      price: 65000,
      stockCount: 20,
      image: 'https://placehold.co/600x600/png?text=Redmi+Note+13',
    },
    {
      category: 'Laptops',
      title: 'HP Laptop',
      description: 'HP laptop for work and study.',
      price: 185000,
      stockCount: 8,
      image: 'https://placehold.co/600x600/png?text=HP+Laptop',
    },
    {
      category: 'Accessories',
      title: 'JBL Wireless Headphones',
      description: 'Wireless headphones with clear sound.',
      price: 18000,
      stockCount: 25,
      image: 'https://placehold.co/600x600/png?text=JBL+Headphones',
    },
  ];

  for (const item of products) {
    // Find the category or create it.
    const category =
      (await prisma.category.findFirst({
        where: { name: item.category },
      })) ??
      (await prisma.category.create({
        data: {
          name: item.category,
          isActive: true,
        },
      }));

    const productId = `UM-${item.title
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')}`;

    // Create the product if it does not already exist.
    await prisma.product.upsert({
      where: { productId },
      update: {},
      create: {
        productId,
        title: item.title,
        description: item.description,
        price: item.price,
        categoryId: category.id,
        images: [item.image],
        stockCount: item.stockCount,
        status: ProductStatus.ACTIVE,
        rating: 4.5,
        reviewCount: 10,
      },
    });
  }

  console.log('Ultra Mobile sample products created successfully!');
}

main()
  .catch((error) => {
    console.error('Seed error:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
