"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type Book = { id: string; title: string; genre: string | null };
type Author = {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  nationality: string | null;
  birthYear: number | null;
  books: Book[];
  _count?: { books: number };
};

const emptyAuthor = { name: "", email: "", bio: "", nationality: "", birthYear: "" };

export default function DashboardPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [form, setForm] = useState(emptyAuthor);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAuthors = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    const response = await fetch("/api/authors");
    const data = await response.json();
    setAuthors(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/authors")
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;
        setAuthors(data);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const totalBooks = authors.reduce((sum, author) => sum + (author._count?.books ?? author.books.length), 0);
    const genres = new Set(authors.flatMap((author) => author.books.map((book) => book.genre).filter(Boolean)));
    return {
      totalAuthors: authors.length,
      totalBooks,
      totalGenres: genres.size,
      averageBooks: authors.length ? (totalBooks / authors.length).toFixed(1) : "0.0",
    };
  }, [authors]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      birthYear: form.birthYear ? Number(form.birthYear) : undefined,
    };
    const url = editingId ? `/api/authors/${editingId}` : "/api/authors";
    const response = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error ?? "No se pudo guardar el autor.");
    } else {
      setMessage(editingId ? "Autor actualizado." : "Autor creado.");
      setForm(emptyAuthor);
      setEditingId(null);
      await loadAuthors(false);
    }
    setSaving(false);
  }

  function startEdit(author: Author) {
    setEditingId(author.id);
    setForm({
      name: author.name,
      email: author.email,
      bio: author.bio ?? "",
      nationality: author.nationality ?? "",
      birthYear: author.birthYear?.toString() ?? "",
    });
  }

  async function deleteAuthor(id: string) {
    if (!confirm("Eliminar este autor tambien eliminara sus libros. Continuar?")) return;
    const response = await fetch(`/api/authors/${id}`, { method: "DELETE" });
    if (response.ok) {
      setMessage("Autor eliminado.");
      await loadAuthors(false);
    } else {
      const data = await response.json();
      setError(data.error ?? "No se pudo eliminar el autor.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Biblioteca API Routes</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Dashboard de autores</h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Gestiona autores, libros asociados y metricas del laboratorio con Next.js, Prisma y Supabase.
            </p>
          </div>
          <Link className="inline-flex h-11 items-center justify-center rounded-md bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800" href="/books">
            Gestionar libros
          </Link>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Autores", stats.totalAuthors],
            ["Libros", stats.totalBooks],
            ["Generos", stats.totalGenres],
            ["Promedio libros/autor", stats.averageBooks],
          ].map(([label, value]) => (
            <article key={label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-3xl font-bold">{value}</p>
            </article>
          ))}
        </section>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold">{editingId ? "Editar autor" : "Crear autor"}</h2>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-1 text-sm font-medium">Nombre<input className="rounded-md border border-slate-300 px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
              <label className="grid gap-1 text-sm font-medium">Email<input className="rounded-md border border-slate-300 px-3 py-2" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
              <label className="grid gap-1 text-sm font-medium">Nacionalidad<input className="rounded-md border border-slate-300 px-3 py-2" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} /></label>
              <label className="grid gap-1 text-sm font-medium">Anio de nacimiento<input className="rounded-md border border-slate-300 px-3 py-2" type="number" value={form.birthYear} onChange={(e) => setForm({ ...form, birthYear: e.target.value })} /></label>
              <label className="grid gap-1 text-sm font-medium">Bio<textarea className="min-h-24 rounded-md border border-slate-300 px-3 py-2" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
            </div>
            {error && <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            {message && <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p>}
            <div className="mt-5 flex gap-3">
              <button className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800" disabled={saving}>{saving ? "Guardando..." : editingId ? "Actualizar" : "Crear"}</button>
              {editingId && <button type="button" className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={() => { setEditingId(null); setForm(emptyAuthor); }}>Cancelar</button>}
            </div>
          </form>

          <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-5">
              <h2 className="text-xl font-semibold">Autores registrados</h2>
              <p className="mt-1 text-sm text-slate-500">Incluye conteo y acceso a libros por autor.</p>
            </div>
            {loading ? (
              <p className="p-6 text-slate-500">Cargando autores...</p>
            ) : authors.length === 0 ? (
              <p className="p-6 text-slate-500">Aun no hay autores. Crea el primero desde el formulario.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {authors.map((author) => (
                  <article key={author.id} className="grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
                    <div>
                      <h3 className="font-semibold">{author.name}</h3>
                      <p className="text-sm text-slate-500">{author.email}</p>
                      <p className="mt-2 text-sm text-slate-600">{author.nationality ?? "Nacionalidad no registrada"} · {author._count?.books ?? author.books.length} libros</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50" href={`/authors/${author.id}`}>Ver libros</Link>
                      <button className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50" onClick={() => startEdit(author)}>Editar</button>
                      <button className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50" onClick={() => void deleteAuthor(author.id)}>Eliminar</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
