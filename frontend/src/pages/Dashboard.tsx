import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { bookClient, borrowClient } from "../api/clients";
import { getToken } from "../utils/auth";
import type { Book } from "../types";

const Dashboard = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchBooks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await bookClient.get("/api/books", {
        params: { available: true }
      });
      setBooks(response.data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Failed to load books.");
      } else {
        setError("Failed to load books.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleBorrow = async (bookId: string) => {
    const token = getToken();
    if (!token) {
      navigate("/login");
      return;
    }

    setNotice(null);
    try {
      await borrowClient.post("/api/loans", { bookId });
      setNotice("Book borrowed. Check My Loans for status.");
      await fetchBooks();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setNotice(err.response?.data?.message || "Borrow request failed.");
      } else {
        setNotice("Borrow request failed.");
      }
    }
  };

  return (
    <section className="flex flex-col gap-8">
      <div className="card rise-in flex flex-col gap-4 px-8 py-10">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-muted">Catalog</p>
          <h1 className="text-4xl font-serif">Available books today</h1>
          <p className="mt-2 text-sm text-muted">
            Tap a title to reserve it instantly. Your loans stay synced across services.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchBooks}
          className="w-fit rounded-full border border-accent px-5 py-2 text-sm text-accent hover:bg-accent hover:text-white"
        >
          Refresh list
        </button>
        {notice && <p className="text-sm text-accent2">{notice}</p>}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {loading && <div className="card px-6 py-6">Loading books...</div>}
        {error && <div className="card px-6 py-6 text-red-600">{error}</div>}
        {!loading && !error && books.length === 0 && (
          <div className="card px-6 py-6">No available books right now.</div>
        )}
        {!loading &&
          !error &&
          books.map((book, index) => (
            <div
              key={book._id}
              className={`card rise-in px-6 py-6 ${
                index % 3 === 1 ? "rise-in-delay-1" : index % 3 === 2 ? "rise-in-delay-2" : ""
              }`}
            >
              <p className="text-xs uppercase tracking-[0.3em] text-muted">Book</p>
              <h2 className="mt-2 text-2xl font-serif">{book.title}</h2>
              <p className="mt-1 text-sm text-muted">{book.author}</p>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.2em] text-accent2">Available</span>
                <button
                  type="button"
                  onClick={() => handleBorrow(book._id)}
                  className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white hover:brightness-110"
                >
                  Borrow
                </button>
              </div>
            </div>
          ))}
      </div>
    </section>
  );
};

export default Dashboard;
