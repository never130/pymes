import { prisma } from "../src/shared/db/prisma";

const seedBusinesses = [
  {
    name: "Cafe del Centro",
    normalizedName: "cafe del centro",
    category: "gastronomia",
    city: "Rio Grande",
    province: "Tierra del Fuego",
    country: "Argentina",
    address: "Av. San Martin 1000",
    website: "https://cafedelcentro.example.com",
  },
  {
    name: "Ferreteria Austral",
    normalizedName: "ferreteria austral",
    category: "hogar",
    city: "Rio Grande",
    province: "Tierra del Fuego",
    country: "Argentina",
    address: "Belgrano 450",
  },
  {
    name: "Estudio Sur",
    normalizedName: "estudio sur",
    category: "servicios profesionales",
    city: "Rio Grande",
    province: "Tierra del Fuego",
    country: "Argentina",
    address: "Perito Moreno 320",
  },
];

async function main() {
  for (const business of seedBusinesses) {
    await prisma.business.upsert({
      where: {
        googlePlaceId: business.website ?? `${business.normalizedName}-${business.city}`.replace(/\s+/g, "-"),
      },
      update: {
        name: business.name,
        normalizedName: business.normalizedName,
        category: business.category,
        city: business.city,
        province: business.province,
        country: business.country,
        address: business.address,
        ...(business.website ? { website: business.website } : {}),
      },
      create: {
        name: business.name,
        normalizedName: business.normalizedName,
        category: business.category,
        city: business.city,
        province: business.province,
        country: business.country,
        address: business.address,
        ...(business.website ? { website: business.website } : {}),
        googlePlaceId: (business.website ?? `${business.normalizedName}-${business.city}`).replace(/\s+/g, "-"),
      },
    });
  }

  console.log(`Seed completado: ${seedBusinesses.length} businesses procesados.`);
}

main()
  .catch((error) => {
    console.error("Fallo el seed de businesses.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
