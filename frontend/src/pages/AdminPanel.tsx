import { useEffect, useState } from "react";
import axios from "axios";
import { bookClient } from "../api/clients";
import { getUser } from "../utils/auth";
import type { Book } from "../types";

const AdminPanel = () => {
  const user = getUser();
  const [books, setBooks] = useState<Book[]>([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAuthor, setEditAuthor] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchBooks = async () => {
    try {
      const response = await bookClient.get("/api/books");
      setBooks(response.data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "Failed to load catalog.");
      } else {
        setMessage("Failed to load catalog.");
      }
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  if (!user || user.role !== "admin") {
    return (
      <section className="card rise-in px-8 py-10">
        <h1 className="text-3xl font-serif">Admin access only</h1>
        <p className="mt-2 text-sm text-muted">You need admin credentials to manage books.</p>
      </section>
    );
  }

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await bookClient.post("/api/books", { title, author });
      setTitle("");
      setAuthor("");
      setMessage("Book added.");
      await fetchBooks();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "Failed to add book.");
      } else {
        setMessage("Failed to add book.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    try {
      await bookClient.delete(`/api/books/${id}`);
      setMessage("Book deleted.");
      await fetchBooks();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "Failed to delete book.");
      } else {
        setMessage("Failed to delete book.");
      }
    }
  };

  const startEdit = (book: Book) => {
    setEditingId(book._id);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setMessage(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditAuthor("");
  };

  const handleUpdate = async (id: string) => {
    const nextTitle = editTitle.trim();
    const nextAuthor = editAuthor.trim();

    if (!nextTitle || !nextAuthor) {
      setMessage("Title and author are required.");
      return;
    }

    setSavingId(id);
    setMessage(null);

    try {
      await bookClient.put(`/api/books/${id}`, { title: nextTitle, author: nextAuthor });
      setMessage("Book updated.");
      setEditingId(null);
      setEditTitle("");
      setEditAuthor("");
      await fetchBooks();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "Failed to update book.");
      } else {
        setMessage("Failed to update book.");
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section className="flex flex-col gap-8">
      <div className="card rise-in px-8 py-10">
        <p className="text-xs uppercase tracking-[0.35em] text-muted">Admin</p>
        <h1 className="text-3xl font-serif">Manage the catalog</h1>
        <form onSubmit={handleCreate} className="mt-6 grid gap-4 md:grid-cols-3">
          <input
            className="rounded-xl border border-slate-200 px-4 py-3"
            placeholder="Title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
          <input
            className="rounded-xl border border-slate-200 px-4 py-3"
            placeholder="Author"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:brightness-110"
          >
            {loading ? "Adding..." : "Add book"}
          </button>
        </form>
        {message && <p className="mt-4 text-sm text-accent2">{message}</p>}
      </div>
      <div className="grid gap-4">
        {books.map((book) => {
          const isEditing = editingId === book._id;
          const isBusy = savingId === book._id;

          return (
          <div key={book._id} className="card rise-in px-6 py-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              {!isEditing && (
                <div>
                  <h2 className="text-xl font-serif">{book.title}</h2>
                  <p className="text-sm text-muted">{book.author}</p>
                </div>
              )}
              {isEditing && (
                <div className="flex w-full flex-col gap-3 md:flex-row md:items-center">
                  <input
                    className="w-full rounded-xl border border-slate-200 px-4 py-2"
                    value={editTitle}
                    onChange={(event) => setEditTitle(event.target.value)}
                    placeholder="Title"
                    required
                  />
                  <input
                    className="w-full rounded-xl border border-slate-200 px-4 py-2"
                    value={editAuthor}
                    onChange={(event) => setEditAuthor(event.target.value)}
                    placeholder="Author"
                    required
                  />
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => startEdit(book)}
                    disabled={Boolean(editingId) && editingId !== book._id}
                    className="rounded-full border border-slate-300 px-4 py-2 text-xs text-slate-700 hover:border-slate-400 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Edit
                  </button>
                )}
                {isEditing && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleUpdate(book._id)}
                      disabled={isBusy}
                      className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60"
                    >
                      {isBusy ? "Saving..." : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      disabled={isBusy}
                      className="rounded-full border border-slate-300 px-4 py-2 text-xs text-slate-700 hover:border-slate-400 hover:text-slate-900 disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </>
                )}
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => handleDelete(book._id)}
                    className="rounded-full border border-accent px-4 py-2 text-xs text-accent hover:bg-accent hover:text-white"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        );
        })}
      </div>
    </section>
  );
};

export default AdminPanel;
