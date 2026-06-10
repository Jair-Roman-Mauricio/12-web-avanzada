import { asOptionalInt, asOptionalString, isDuplicateError, isForeignKeyError, jsonError, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";

type Params = Promise<{ id: string }>;

export async function GET(_request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const book = await prisma.book.findUnique({
    where: { id },
    include: { author: { select: { id: true, name: true, email: true } } },
  });

  if (!book) return jsonError("Libro no encontrado.", 404);
  return Response.json(book);
}

export async function PUT(request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const body = await parseBody(request);
  const existing = await prisma.book.findUnique({ where: { id } });

  if (!existing) return jsonError("Libro no encontrado.", 404);

  const authorId = body.authorId === undefined ? undefined : asOptionalString(body.authorId);
  const pages = asOptionalInt(body.pages);
  const publishedYear = asOptionalInt(body.publishedYear);

  if (body.title !== undefined && (asOptionalString(body.title)?.length ?? 0) < 3) {
    return jsonError("title debe tener al menos 3 caracteres.");
  }
  if (Number.isNaN(pages) || (pages !== undefined && pages <= 0)) {
    return jsonError("pages debe ser mayor a 0.");
  }
  if (Number.isNaN(publishedYear)) return jsonError("publishedYear debe ser numerico.");
  if (authorId) {
    const author = await prisma.author.findUnique({ where: { id: authorId } });
    if (!author) return jsonError("Autor no encontrado.", 404);
  }

  try {
    const book = await prisma.book.update({
      where: { id },
      data: {
        title: body.title === undefined ? undefined : asOptionalString(body.title),
        authorId,
        isbn: body.isbn === undefined ? undefined : asOptionalString(body.isbn),
        description:
          body.description === undefined ? undefined : asOptionalString(body.description) ?? null,
        genre: body.genre === undefined ? undefined : asOptionalString(body.genre) ?? null,
        pages: body.pages === undefined ? undefined : pages ?? null,
        publishedYear: body.publishedYear === undefined ? undefined : publishedYear ?? null,
      },
      include: { author: { select: { id: true, name: true, email: true } } },
    });

    return Response.json(book);
  } catch (error) {
    if (isDuplicateError(error, "isbn")) return jsonError("Ya existe otro libro con ese ISBN.", 409);
    if (isForeignKeyError(error)) return jsonError("Autor no encontrado.", 404);
    return jsonError("No se pudo actualizar el libro.", 500);
  }
}

export async function DELETE(_request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const existing = await prisma.book.findUnique({ where: { id } });

  if (!existing) return jsonError("Libro no encontrado.", 404);

  await prisma.book.delete({ where: { id } });
  return Response.json({ ok: true });
}
