import { jsonError } from "@/lib/api";
import { prisma } from "@/lib/prisma";

type Params = Promise<{ id: string }>;

export async function GET(_request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const author = await prisma.author.findUnique({
    where: { id },
    include: { books: true },
  });

  if (!author) return jsonError("Autor no encontrado.", 404);

  const booksWithYear = author.books.filter((book) => book.publishedYear !== null);
  const sortedByYear = [...booksWithYear].sort(
    (a, b) => (a.publishedYear ?? 0) - (b.publishedYear ?? 0),
  );
  const booksWithPages = author.books.filter((book) => typeof book.pages === "number");
  const sortedByPages = [...booksWithPages].sort((a, b) => (a.pages ?? 0) - (b.pages ?? 0));
  const pageTotal = booksWithPages.reduce((sum, book) => sum + (book.pages ?? 0), 0);

  return Response.json({
    authorId: author.id,
    authorName: author.name,
    totalBooks: author.books.length,
    firstBook: sortedByYear[0] ?? null,
    latestBook: sortedByYear.at(-1) ?? null,
    averagePages: booksWithPages.length ? Math.round(pageTotal / booksWithPages.length) : null,
    genres: Array.from(new Set(author.books.map((book) => book.genre).filter(Boolean))),
    longestBook: sortedByPages.at(-1) ?? null,
    shortestBook: sortedByPages[0] ?? null,
  });
}
