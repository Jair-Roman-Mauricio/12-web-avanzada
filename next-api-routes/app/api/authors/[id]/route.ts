import { asOptionalInt, asOptionalString, emailRegex, isDuplicateError, jsonError, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";

type Params = Promise<{ id: string }>;

export async function GET(_request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const author = await prisma.author.findUnique({
    where: { id },
    include: { books: { orderBy: [{ publishedYear: "asc" }, { title: "asc" }] } },
  });

  if (!author) return jsonError("Autor no encontrado.", 404);
  return Response.json(author);
}

export async function PUT(request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const body = await parseBody(request);
  const existing = await prisma.author.findUnique({ where: { id } });

  if (!existing) return jsonError("Autor no encontrado.", 404);

  const email = body.email === undefined ? undefined : asOptionalString(body.email)?.toLowerCase();
  const birthYear = asOptionalInt(body.birthYear);

  if (email !== undefined && !emailRegex.test(email)) {
    return jsonError("El email no tiene un formato valido.");
  }
  if (Number.isNaN(birthYear)) return jsonError("birthYear debe ser numerico.");

  try {
    const author = await prisma.author.update({
      where: { id },
      data: {
        name: body.name === undefined ? undefined : asOptionalString(body.name),
        email,
        bio: body.bio === undefined ? undefined : asOptionalString(body.bio) ?? null,
        nationality:
          body.nationality === undefined ? undefined : asOptionalString(body.nationality) ?? null,
        birthYear: body.birthYear === undefined ? undefined : birthYear ?? null,
      },
      include: { books: true, _count: { select: { books: true } } },
    });

    return Response.json(author);
  } catch (error) {
    if (isDuplicateError(error, "email")) {
      return jsonError("Ya existe otro autor con ese email.", 409);
    }
    return jsonError("No se pudo actualizar el autor.", 500);
  }
}

export async function DELETE(_request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const existing = await prisma.author.findUnique({ where: { id } });

  if (!existing) return jsonError("Autor no encontrado.", 404);

  await prisma.author.delete({ where: { id } });
  return Response.json({ ok: true });
}
