import { Prisma } from "@/lib/generated/prisma/client";

export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export function isDuplicateError(error: unknown, field?: string) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code !== "P2002") return false;
    if (!field) return true;
    const target = error.meta?.target;
    return Array.isArray(target) ? target.includes(field) : false;
  }

  return false;
}

export function isForeignKeyError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2003"
  );
}

export function asOptionalString(value: unknown) {
  if (value === undefined || value === null) return undefined;
  const trimmed = String(value).trim();
  return trimmed.length ? trimmed : undefined;
}

export function asOptionalInt(value: unknown) {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : Number.NaN;
}

export async function parseBody<T = Record<string, unknown>>(
  request: Request,
) {
  try {
    return (await request.json()) as T;
  } catch {
    return {} as T;
  }
}
