"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type Author = { id: string; name: string; email: string };
type Book = {
  id: string;
  title: string;
  description: string | null;
  isbn: string;
  genre: string | null;
  pages: number | null;
  publishedYear: number | null;
  author: Author;
};
type SearchResponse = {
  data: Book[];
  pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean };
};

const emptyBook = { title: "", isbn: "", genre: "", pages: "", publishedYear: "", description: "", authorId: "" };

export default function BooksPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState(emptyBook);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<SearchResponse["pagination"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    fetch("/api/authors").then((res) => res.json()).then((data) => setAuthors(data));
  }, []);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "6", sortBy, order });
    if (search) params.set("search", search);
    if (genre) params.set("genre", genre);
    if (authorName) params.set("authorName", authorName);
    const response = await fetch(`/api/books/search?${params.toString()}`);
    const data: SearchResponse = await response.json();
    setBooks(data.data ?? []);
    setPagination(data.pagination ?? null);
    setLoading(false);
  }, [authorName, genre, order, page, search, sortBy]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void loadBooks(), 250);
    return () => window.clearTimeout(timeout);
  }, [loadBooks]);

  const genres = useMemo(() => Array.from(new Set(books.map((book) => book.genre).filter(Boolean))) as string[], [books]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback("");
    const response = await fetch(editingId ? `/api/books/${editingId}` : "/api/books", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        pages: form.pages ? Number(form.pages) : undefined,
        publishedYear: form.publishedYear ? Number(form.publishedYear) : undefined,
      }),
    });
    const data = await response.json();
    setFeedback(response.ok ? (editingId ? "Libro actualizado." : "Libro creado.") : data.error ?? "No se pudo guardar.");
    if (response.ok) {
      setForm(emptyBook);
      setEditingId(null);
      await loadBooks();
    }
    setSaving(false);
  }

  function startEdit(book: Book) {
    setEditingId(book.id);
    setForm({
      title: book.title,
      isbn: book.isbn,
      genre: book.genre ?? "",
      pages: book.pages?.toString() ?? "",
      publishedYear: book.publishedYear?.toString() ?? "",
      description: book.description ?? "",
      authorId: book.author.id,
    });
  }

  async function deleteBook(id: string) {
    if (!confirm("Eliminar este libro?")) return;
    const response = await fetch(`/api/books/${id}`, { method: "DELETE" });
    setFeedback(response.ok ? "Libro eliminado." : "No se pudo eliminar.");
    await loadBooks();
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Busqueda y gestion de libros</h1>
            <p className="mt-2 text-slate-600">Filtra por titulo, genero, autor y ordena resultados con paginacion.</p>
          </div>
          <Link className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-white" href="/">Volver al dashboard</Link>
        </header>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <form className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
            <h2 className="text-xl font-semibold">{editingId ? "Editar libro" : "Crear libro"}</h2>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-1 text-sm font-medium">Titulo<input className="rounded-md border border-slate-300 px-3 py-2" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
              <label className="grid gap-1 text-sm font-medium">ISBN<input className="rounded-md border border-slate-300 px-3 py-2" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} required /></label>
              <label className="grid gap-1 text-sm font-medium">Autor<select className="rounded-md border border-slate-300 px-3 py-2" value={form.authorId} onChange={(e) => setForm({ ...form, authorId: e.target.value })} required><option value="">Seleccionar autor</option>{authors.map((author) => <option key={author.id} value={author.id}>{author.name}</option>)}</select></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium">Genero<input className="rounded-md border border-slate-300 px-3 py-2" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} /></label>
                <label className="grid gap-1 text-sm font-medium">Paginas<input className="rounded-md border border-slate-300 px-3 py-2" type="number" min="1" value={form.pages} onChange={(e) => setForm({ ...form, pages: e.target.value })} /></label>
              </div>
              <label className="grid gap-1 text-sm font-medium">Anio publicado<input className="rounded-md border border-slate-300 px-3 py-2" type="number" value={form.publishedYear} onChange={(e) => setForm({ ...form, publishedYear: e.target.value })} /></label>
              <label className="grid gap-1 text-sm font-medium">Descripcion<textarea className="min-h-24 rounded-md border border-slate-300 px-3 py-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            </div>
            {feedback && <p className="mt-4 rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700">{feedback}</p>}
            <div className="mt-5 flex gap-3">
              <button disabled={saving} className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">{saving ? "Guardando..." : editingId ? "Actualizar" : "Crear"}</button>
              {editingId && <button type="button" className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={() => { setEditingId(null); setForm(emptyBook); }}>Cancelar</button>}
            </div>
          </form>

          <section className="flex flex-col gap-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                <input className="rounded-md border border-slate-300 px-3 py-2 text-sm xl:col-span-2" placeholder="Buscar por titulo..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                <select className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={genre} onChange={(e) => { setGenre(e.target.value); setPage(1); }}><option value="">Todos los generos</option>{genres.map((item) => <option key={item} value={item}>{item}</option>)}</select>
                <select className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={authorName} onChange={(e) => { setAuthorName(e.target.value); setPage(1); }}><option value="">Todos los autores</option>{authors.map((author) => <option key={author.id} value={author.name}>{author.name}</option>)}</select>
                <div className="grid grid-cols-2 gap-2">
                  <select className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={sortBy} onChange={(e) => setSortBy(e.target.value)}><option value="title">Titulo</option><option value="publishedYear">Anio</option><option value="createdAt">Creacion</option></select>
                  <select className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={order} onChange={(e) => setOrder(e.target.value)}><option value="asc">Asc</option><option value="desc">Desc</option></select>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 p-5">
                <h2 className="text-xl font-semibold">Resultados</h2>
                <p className="text-sm text-slate-500">{pagination?.total ?? 0} encontrados</p>
              </div>
              {loading ? <p className="p-6 text-slate-500">Buscando libros...</p> : books.length === 0 ? <p className="p-6 text-slate-500">No hay libros que coincidan con los filtros.</p> : (
                <div className="divide-y divide-slate-100">
                  {books.map((book) => (
                    <article key={book.id} className="grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
                      <div>
                        <h3 className="font-semibold">{book.title}</h3>
                        <p className="text-sm text-slate-500">{book.author.name} · {book.genre ?? "Sin genero"} · {book.publishedYear ?? "Sin anio"}</p>
                        <p className="mt-2 text-sm text-slate-600">ISBN {book.isbn} {book.pages ? `· ${book.pages} paginas` : ""}</p>
                      </div>
                      <div className="flex gap-2">
                        <button className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50" onClick={() => startEdit(book)}>Editar</button>
                        <button className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50" onClick={() => void deleteBook(book.id)}>Eliminar</button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between border-t border-slate-200 p-4">
                <button className="rounded-md border border-slate-300 px-3 py-2 text-sm disabled:opacity-40" disabled={!pagination?.hasPrev} onClick={() => setPage((current) => Math.max(1, current - 1))}>Anterior</button>
                <p className="text-sm text-slate-500">Pagina {pagination?.page ?? 1} de {pagination?.totalPages || 1}</p>
                <button className="rounded-md border border-slate-300 px-3 py-2 text-sm disabled:opacity-40" disabled={!pagination?.hasNext} onClick={() => setPage((current) => current + 1)}>Siguiente</button>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
