import { Prisma } from "@/lib/generated/prisma/client";
import { asOptionalString, jsonError } from "@/lib/api";
import { prisma } from "@/lib/prisma";

const allowedSort = ["title", "publishedYear", "createdAt"] as const;
const allowedOrder = ["asc", "desc"] as const;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") ?? "1");
  const requestedLimit = Number(searchParams.get("limit") ?? "10");
  const limit = Math.min(requestedLimit, 50);
  const sortBy = (searchParams.get("sortBy") ?? "createdAt") as (typeof allowedSort)[number];
  const order = (searchParams.get("order") ?? "desc") as (typeof allowedOrder)[number];

  if (!Number.isInteger(page) || page < 1) return jsonError("page debe ser minimo 1.");
  if (!Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 50) {
    return jsonError("limit debe estar entre 1 y 50.");
  }
  if (!allowedSort.includes(sortBy)) return jsonError("sortBy no es valido.");
  if (!allowedOrder.includes(order)) return jsonError("order debe ser asc o desc.");

  const search = asOptionalString(searchParams.get("search"));
  const genre = asOptionalString(searchParams.get("genre"));
  const authorName = asOptionalString(searchParams.get("authorName"));
  const where: Prisma.BookWhereInput = {};

  if (search) where.title = { contains: search, mode: "insensitive" };
  if (genre) where.genre = genre;
  if (authorName) where.author = { name: { contains: authorName, mode: "insensitive" } };

  const [total, data] = await prisma.$transaction([
    prisma.book.count({ where }),
    prisma.book.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { [sortBy]: order },
      include: { author: { select: { id: true, name: true, email: true } } },
    }),
  ]);
  const totalPages = Math.ceil(total / limit);

  return Response.json({
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  });
}
