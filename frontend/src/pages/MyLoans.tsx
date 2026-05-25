import { useEffect, useState } from "react";
import axios from "axios";
import { bookClient, borrowClient } from "../api/clients";
import type { Book, Loan } from "../types";

const MyLoans = () => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [activeOnly, setActiveOnly] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [bookMap, setBookMap] = useState<Record<string, Book | null>>({});

  const fetchBooksForLoans = async (loanList: Loan[]) => {
    const uniqueIds = Array.from(new Set(loanList.map((loan) => loan.bookId).filter(Boolean)));
    if (uniqueIds.length === 0) {
      setBookMap({});
      return;
    }

    const entries: Array<[string, Book | null]> = await Promise.all(
      uniqueIds.map(async (bookId) => {
        try {
          const response = await bookClient.get(`/api/books/${bookId}`);
          return [bookId, response.data as Book];
        } catch (err) {
          return [bookId, null];
        }
      })
    );

    const nextMap: Record<string, Book | null> = {};
    for (const [bookId, book] of entries) {
      nextMap[bookId] = book;
    }
    setBookMap(nextMap);
  };

  const fetchLoans = async (active: boolean) => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await borrowClient.get("/api/loans", {
        params: { active }
      });
      setLoans(response.data);
      await fetchBooksForLoans(response.data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "Failed to load loans.");
      } else {
        setMessage("Failed to load loans.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans(activeOnly);
  }, [activeOnly]);

  const handleReturn = async (loanId: string) => {
    setMessage(null);
    try {
      await borrowClient.post(`/api/loans/${loanId}/return`);
      setMessage("Loan returned.");
      await fetchLoans(activeOnly);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "Return failed.");
      } else {
        setMessage("Return failed.");
      }
    }
  };

  return (
    <section className="flex flex-col gap-8">
      <div className="card rise-in px-8 py-10">
        <p className="text-xs uppercase tracking-[0.35em] text-muted">Loans</p>
        <h1 className="text-3xl font-serif">Your active reads</h1>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setActiveOnly(true)}
            className={`rounded-full px-4 py-2 text-xs ${
              activeOnly ? "bg-accent text-white" : "border border-accent text-accent"
            }`}
          >
            Active
          </button>
          <button
            type="button"
            onClick={() => setActiveOnly(false)}
            className={`rounded-full px-4 py-2 text-xs ${
              !activeOnly ? "bg-accent text-white" : "border border-accent text-accent"
            }`}
          >
            Returned
          </button>
        </div>
        {message && <p className="mt-4 text-sm text-accent2">{message}</p>}
      </div>
      <div className="grid gap-4">
        {loading && <div className="card px-6 py-5">Loading loans...</div>}
        {!loading && loans.length === 0 && <div className="card px-6 py-5">No loans to show.</div>}
        {loans.map((loan) => {
          const book = bookMap[loan.bookId];
          const title = book?.title || "Unknown title";
          const author = book?.author || "Book removed from catalog";

          return (
          <div key={loan._id} className="card rise-in px-6 py-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-serif">{title}</h2>
                <p className="text-sm text-muted">{author}</p>
                <p className="text-xs text-muted break-all">ID {loan.bookId}</p>
                <p className="mt-2 text-xs text-muted">
                  Borrowed {new Date(loan.borrowDate).toLocaleDateString()}
                </p>
              </div>
              {!loan.returnDate && (
                <button
                  type="button"
                  onClick={() => handleReturn(loan._id)}
                  className="rounded-full border border-accent px-4 py-2 text-xs text-accent hover:bg-accent hover:text-white"
                >
                  Return
                </button>
              )}
              {loan.returnDate && (
                <span className="text-xs uppercase tracking-[0.2em] text-muted">Returned</span>
              )}
            </div>
          </div>
        );
        })}
      </div>
    </section>
  );
};

export default MyLoans;
