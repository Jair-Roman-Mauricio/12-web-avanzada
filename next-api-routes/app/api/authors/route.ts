import { jsonError, asOptionalInt, asOptionalString, emailRegex, isDuplicateError, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const authors = await prisma.author.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      books: { orderBy: { createdAt: "desc" } },
      _count: { select: { books: true } },
    },
  });

  return Response.json(authors);
}

export async function POST(request: Request) {
  const body = await parseBody(request);
  const name = asOptionalString(body.name);
  const email = asOptionalString(body.email)?.toLowerCase();
  const birthYear = asOptionalInt(body.birthYear);

  if (!name || !email) return jsonError("name y email son requeridos.");
  if (!emailRegex.test(email)) return jsonError("El email no tiene un formato valido.");
  if (Number.isNaN(birthYear)) return jsonError("birthYear debe ser numerico.");

  try {
    const author = await prisma.author.create({
      data: {
        name,
        email,
        bio: asOptionalString(body.bio),
        nationality: asOptionalString(body.nationality),
        birthYear,
      },
      include: { books: true, _count: { select: { books: true } } },
    });

    return Response.json(author, { status: 201 });
  } catch (error) {
    if (isDuplicateError(error, "email")) {
      return jsonError("Ya existe un autor con ese email.", 409);
    }
    return jsonError("No se pudo crear el autor.", 500);
  }
}
