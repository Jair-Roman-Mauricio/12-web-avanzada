import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL as string,
  ssl: {
    rejectUnauthorized: false,
  },
});
const prisma = new PrismaClient({ adapter });

const authors = [
  {
    name: "Gabriel Garcia Marquez",
    email: "gabo@biblioteca.dev",
    nationality: "Colombiana",
    birthYear: 1927,
    bio: "Autor colombiano, referente del realismo magico latinoamericano.",
    books: [
      { title: "Cien anos de soledad", isbn: "978-0307474728", genre: "Realismo magico", publishedYear: 1967, pages: 417 },
      { title: "El amor en los tiempos del colera", isbn: "978-0307389732", genre: "Novela", publishedYear: 1985, pages: 368 },
      { title: "Cronica de una muerte anunciada", isbn: "978-1400034956", genre: "Novela corta", publishedYear: 1981, pages: 120 },
    ],
  },
  {
    name: "Mario Vargas Llosa",
    email: "mvll@biblioteca.dev",
    nationality: "Peruana",
    birthYear: 1936,
    bio: "Novelista peruano y premio Nobel de Literatura.",
    books: [
      { title: "La ciudad y los perros", isbn: "978-8466333564", genre: "Novela", publishedYear: 1963, pages: 448 },
      { title: "Conversacion en La Catedral", isbn: "978-8466333571", genre: "Novela politica", publishedYear: 1969, pages: 736 },
      { title: "La fiesta del Chivo", isbn: "978-8466333588", genre: "Novela historica", publishedYear: 2000, pages: 528 },
    ],
  },
  {
    name: "Julio Cortazar",
    email: "cortazar@biblioteca.dev",
    nationality: "Argentina",
    birthYear: 1914,
    bio: "Escritor argentino reconocido por su narrativa experimental.",
    books: [
      { title: "Rayuela", isbn: "978-8437604572", genre: "Novela experimental", publishedYear: 1963, pages: 736 },
      { title: "Bestiario", isbn: "978-8466337500", genre: "Cuento", publishedYear: 1951, pages: 168 },
      { title: "Final del juego", isbn: "978-8466337517", genre: "Cuento", publishedYear: 1956, pages: 256 },
    ],
  },
  {
    name: "Isabel Allende",
    email: "allende@biblioteca.dev",
    nationality: "Chilena",
    birthYear: 1942,
    bio: "Autora chilena con una obra amplia de ficcion historica y familiar.",
    books: [
      { title: "La casa de los espiritus", isbn: "978-0553383805", genre: "Realismo magico", publishedYear: 1982, pages: 448 },
      { title: "Eva Luna", isbn: "978-0553280586", genre: "Novela", publishedYear: 1987, pages: 320 },
      { title: "Paula", isbn: "978-0061564901", genre: "Memorias", publishedYear: 1994, pages: 432 },
    ],
  },
];

async function main() {
  for (const author of authors) {
    await prisma.author.upsert({
      where: { email: author.email },
      update: {
        name: author.name,
        nationality: author.nationality,
        birthYear: author.birthYear,
        bio: author.bio,
      },
      create: {
        name: author.name,
        email: author.email,
        nationality: author.nationality,
        birthYear: author.birthYear,
        bio: author.bio,
        books: {
          create: author.books,
        },
      },
    });

    const savedAuthor = await prisma.author.findUniqueOrThrow({
      where: { email: author.email },
    });

    for (const book of author.books) {
      await prisma.book.upsert({
        where: { isbn: book.isbn },
        update: { ...book, authorId: savedAuthor.id },
        create: { ...book, authorId: savedAuthor.id },
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seed completado.");
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
