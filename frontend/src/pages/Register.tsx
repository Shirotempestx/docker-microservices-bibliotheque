import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { authClient } from "../api/clients";

const Register = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await authClient.post("/api/auth/register", {
        username,
        password,
        role
      });
      navigate("/login");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Registration failed.");
      } else {
        setError("Registration failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-10">
      <div className="card rise-in px-8 py-10">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.35em] text-muted">Join BookLib</p>
          <h1 className="text-3xl font-serif">Create your account</h1>
          <p className="mt-2 text-sm text-muted">
            Keep your library activity in one secure place.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm">
            Username
            <input
              className="rounded-xl border border-slate-200 px-4 py-3"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Choose a username"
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
              placeholder="At least 6 characters"
              required
            />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            Role
            <select
              className="rounded-xl border border-slate-200 px-4 py-3"
              value={role}
              onChange={(event) => setRole(event.target.value)}
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
      </div>
      <p className="text-sm text-muted">
        Already registered?{" "}
        <Link to="/login" className="text-accent underline">
          Sign in
        </Link>
      </p>
    </section>
  );
};

export default Register;
