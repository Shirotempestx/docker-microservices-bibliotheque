import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { authClient } from "../api/clients";
import { setAuth } from "../utils/auth";
import type { User } from "../types";

type LoginProps = {
  onAuthSuccess: () => void;
};

const Login = ({ onAuthSuccess }: LoginProps) => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await authClient.post("/api/auth/login", {
        username,
        password
      });

      const token = response.data.token as string;
      const user = response.data.user as User;
      setAuth(token, user);
      onAuthSuccess();
      navigate("/dashboard");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Login failed.");
      } else {
        setError("Login failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-10">
      <div className="card rise-in px-8 py-10">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.35em] text-muted">Welcome back</p>
          <h1 className="text-3xl font-serif">Sign in to BookLib</h1>
          <p className="mt-2 text-sm text-muted">
            Track loans, reserve books, and keep your reading on schedule.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm">
            Username
            <input
              className="rounded-xl border border-slate-200 px-4 py-3"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="e.g. amina"
              required
            />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            Password
            <input
              className="rounded-xl border border-slate-200 px-4 py-3"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your secure password"
              required
            />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
      <p className="text-sm text-muted">
        New here?{" "}
        <Link to="/register" className="text-accent underline">
          Create an account
        </Link>
      </p>
    </section>
  );
};

export default Login;
