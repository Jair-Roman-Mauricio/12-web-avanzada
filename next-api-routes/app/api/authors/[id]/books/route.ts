import { jsonError } from "@/lib/api";
import { prisma } from "@/lib/prisma";

type Params = Promise<{ id: string }>;

export async function GET(_request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const author = await prisma.author.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      books: { orderBy: [{ publishedYear: "asc" }, { title: "asc" }] },
    },
  });

  if (!author) return jsonError("Autor no encontrado.", 404);

  return Response.json({
    author: { id: author.id, name: author.name },
    totalBooks: author.books.length,
    books: author.books,
  });
}
