"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Book = {
  id: string;
  title: string;
  isbn: string;
  genre: string | null;
  pages: number | null;
  publishedYear: number | null;
  description: string | null;
};
type Author = {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  nationality: string | null;
  birthYear: number | null;
  books: Book[];
};
type Stats = {
  authorId: string;
  authorName: string;
  totalBooks: number;
  firstBook: Book | null;
  latestBook: Book | null;
  averagePages: number | null;
  genres: string[];
  longestBook: Book | null;
  shortestBook: Book | null;
};

const emptyBook = { title: "", isbn: "", genre: "", pages: "", publishedYear: "", description: "" };

export default function AuthorDetailPage() {
  const params = useParams<{ id: string }>();
  const [author, setAuthor] = useState<Author | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [authorForm, setAuthorForm] = useState({ name: "", email: "", bio: "", nationality: "", birthYear: "" });
  const [bookForm, setBookForm] = useState(emptyBook);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadDetail = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    const [authorResponse, statsResponse] = await Promise.all([
      fetch(`/api/authors/${params.id}`),
      fetch(`/api/authors/${params.id}/stats`),
    ]);
    if (authorResponse.ok) {
      const authorData: Author = await authorResponse.json();
      setAuthor(authorData);
      setAuthorForm({
        name: authorData.name,
        email: authorData.email,
        bio: authorData.bio ?? "",
        nationality: authorData.nationality ?? "",
        birthYear: authorData.birthYear?.toString() ?? "",
      });
    }
    if (statsResponse.ok) setStats(await statsResponse.json());
    setLoading(false);
  }, [params.id]);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetch(`/api/authors/${params.id}`),
      fetch(`/api/authors/${params.id}/stats`),
    ]).then(async ([authorResponse, statsResponse]) => {
      if (!active) return;
      if (authorResponse.ok) {
        const authorData: Author = await authorResponse.json();
        setAuthor(authorData);
        setAuthorForm({
          name: authorData.name,
          email: authorData.email,
          bio: authorData.bio ?? "",
          nationality: authorData.nationality ?? "",
          birthYear: authorData.birthYear?.toString() ?? "",
        });
      }
      if (statsResponse.ok) setStats(await statsResponse.json());
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [params.id]);

  async function updateAuthor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch(`/api/authors/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...authorForm,
        birthYear: authorForm.birthYear ? Number(authorForm.birthYear) : null,
      }),
    });
    const data = await response.json();
    setMessage(response.ok ? "Autor actualizado." : data.error ?? "No se pudo actualizar.");
    if (response.ok) await loadDetail(false);
  }

  async function addBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...bookForm,
        authorId: params.id,
        pages: bookForm.pages ? Number(bookForm.pages) : undefined,
        publishedYear: bookForm.publishedYear ? Number(bookForm.publishedYear) : undefined,
      }),
    });
    const data = await response.json();
    setMessage(response.ok ? "Libro agregado al autor." : data.error ?? "No se pudo agregar.");
    if (response.ok) {
      setBookForm(emptyBook);
      await loadDetail(false);
    }
  }

  if (loading) {
    return <main className="min-h-screen bg-slate-50 p-8 text-slate-600">Cargando detalle del autor...</main>;
  }

  if (!author) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <p className="text-slate-600">Autor no encontrado.</p>
        <Link className="mt-4 inline-flex rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white" href="/">Volver</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{author.name}</h1>
            <p className="mt-2 text-slate-600">{author.email} · {author.nationality ?? "Nacionalidad no registrada"}</p>
          </div>
          <Link className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-white" href="/">Volver al dashboard</Link>
        </header>

        {message && <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Libros</p><p className="mt-2 text-3xl font-bold">{stats?.totalBooks ?? 0}</p></article>
          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Promedio paginas</p><p className="mt-2 text-3xl font-bold">{stats?.averagePages ?? "-"}</p></article>
          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Primer libro</p><p className="mt-2 text-lg font-semibold">{stats?.firstBook?.title ?? "Sin datos"}</p></article>
          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Ultimo libro</p><p className="mt-2 text-lg font-semibold">{stats?.latestBook?.title ?? "Sin datos"}</p></article>
        </section>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <aside className="flex flex-col gap-6">
            <form className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm" onSubmit={updateAuthor}>
              <h2 className="text-xl font-semibold">Editar autor</h2>
              <div className="mt-5 grid gap-4">
                <label className="grid gap-1 text-sm font-medium">Nombre<input className="rounded-md border border-slate-300 px-3 py-2" value={authorForm.name} onChange={(e) => setAuthorForm({ ...authorForm, name: e.target.value })} required /></label>
                <label className="grid gap-1 text-sm font-medium">Email<input className="rounded-md border border-slate-300 px-3 py-2" type="email" value={authorForm.email} onChange={(e) => setAuthorForm({ ...authorForm, email: e.target.value })} required /></label>
                <label className="grid gap-1 text-sm font-medium">Nacionalidad<input className="rounded-md border border-slate-300 px-3 py-2" value={authorForm.nationality} onChange={(e) => setAuthorForm({ ...authorForm, nationality: e.target.value })} /></label>
                <label className="grid gap-1 text-sm font-medium">Anio nacimiento<input className="rounded-md border border-slate-300 px-3 py-2" type="number" value={authorForm.birthYear} onChange={(e) => setAuthorForm({ ...authorForm, birthYear: e.target.value })} /></label>
                <label className="grid gap-1 text-sm font-medium">Bio<textarea className="min-h-24 rounded-md border border-slate-300 px-3 py-2" value={authorForm.bio} onChange={(e) => setAuthorForm({ ...authorForm, bio: e.target.value })} /></label>
              </div>
              <button className="mt-5 rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Guardar cambios</button>
            </form>

            <form className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm" onSubmit={addBook}>
              <h2 className="text-xl font-semibold">Agregar libro</h2>
              <div className="mt-5 grid gap-4">
                <label className="grid gap-1 text-sm font-medium">Titulo<input className="rounded-md border border-slate-300 px-3 py-2" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} required /></label>
                <label className="grid gap-1 text-sm font-medium">ISBN<input className="rounded-md border border-slate-300 px-3 py-2" value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} required /></label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-sm font-medium">Genero<input className="rounded-md border border-slate-300 px-3 py-2" value={bookForm.genre} onChange={(e) => setBookForm({ ...bookForm, genre: e.target.value })} /></label>
                  <label className="grid gap-1 text-sm font-medium">Paginas<input className="rounded-md border border-slate-300 px-3 py-2" type="number" min="1" value={bookForm.pages} onChange={(e) => setBookForm({ ...bookForm, pages: e.target.value })} /></label>
                </div>
                <label className="grid gap-1 text-sm font-medium">Anio<input className="rounded-md border border-slate-300 px-3 py-2" type="number" value={bookForm.publishedYear} onChange={(e) => setBookForm({ ...bookForm, publishedYear: e.target.value })} /></label>
              </div>
              <button className="mt-5 rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">Agregar libro</button>
            </form>
          </aside>

          <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-5">
              <h2 className="text-xl font-semibold">Libros del autor</h2>
              <p className="mt-1 text-sm text-slate-500">Generos: {stats?.genres.length ? stats.genres.join(", ") : "sin generos registrados"}</p>
            </div>
            {author.books.length === 0 ? (
              <p className="p-6 text-slate-500">Este autor aun no tiene libros. Agrega uno desde el formulario.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {author.books.map((book) => (
                  <article key={book.id} className="p-5">
                    <h3 className="font-semibold">{book.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{book.genre ?? "Sin genero"} · {book.publishedYear ?? "Sin anio"} · ISBN {book.isbn}</p>
                    <p className="mt-2 text-sm text-slate-600">{book.description ?? "Sin descripcion."}</p>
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
