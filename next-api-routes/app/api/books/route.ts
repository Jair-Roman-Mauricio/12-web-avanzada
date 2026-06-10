import { Prisma } from "@/lib/generated/prisma/client";
import { asOptionalInt, asOptionalString, isDuplicateError, isForeignKeyError, jsonError, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const genre = asOptionalString(searchParams.get("genre"));
  const authorId = asOptionalString(searchParams.get("authorId"));
  const where: Prisma.BookWhereInput = {};

  if (genre) where.genre = genre;
  if (authorId) where.authorId = authorId;

  const books = await prisma.book.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { author: { select: { id: true, name: true, email: true } } },
  });

  return Response.json(books);
}

export async function POST(request: Request) {
  const body = await parseBody(request);
  const title = asOptionalString(body.title);
  const authorId = asOptionalString(body.authorId);
  const isbn = asOptionalString(body.isbn);
  const pages = asOptionalInt(body.pages);
  const publishedYear = asOptionalInt(body.publishedYear);

  if (!title || !authorId) return jsonError("title y authorId son requeridos.");
  if (title.length < 3) return jsonError("title debe tener al menos 3 caracteres.");
  if (!isbn) return jsonError("isbn es requerido.");
  if (Number.isNaN(pages) || (pages !== undefined && pages <= 0)) {
    return jsonError("pages debe ser mayor a 0.");
  }
  if (Number.isNaN(publishedYear)) return jsonError("publishedYear debe ser numerico.");

  const author = await prisma.author.findUnique({ where: { id: authorId } });
  if (!author) return jsonError("Autor no encontrado.", 404);

  try {
    const book = await prisma.book.create({
      data: {
        title,
        authorId,
        isbn,
        pages,
        publishedYear,
        description: asOptionalString(body.description),
        genre: asOptionalString(body.genre),
      },
      include: { author: { select: { id: true, name: true, email: true } } },
    });

    return Response.json(book, { status: 201 });
  } catch (error) {
    if (isDuplicateError(error, "isbn")) return jsonError("Ya existe un libro con ese ISBN.", 409);
    if (isForeignKeyError(error)) return jsonError("Autor no encontrado.", 404);
    return jsonError("No se pudo crear el libro.", 500);
  }
}
