import { Link, NavLink } from "react-router-dom";
import { clearAuth, getUser } from "../utils/auth";

type NavBarProps = {
  onLogout: () => void;
};

const NavBar = ({ onLogout }: NavBarProps) => {
  const user = getUser();

  const handleLogout = () => {
    clearAuth();
    onLogout();
  };

  return (
    <header className="glass sticky top-0 z-10 mb-10">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/dashboard" className="flex items-baseline gap-2">
          <span className="text-2xl font-serif">BookLib</span>
          <span className="text-xs uppercase tracking-[0.3em] text-muted">Library</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <NavLink to="/dashboard" className="hover:text-accent2">
            Catalog
          </NavLink>
          {user && (
            <NavLink to="/loans" className="hover:text-accent2">
              My Loans
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink to="/admin" className="hover:text-accent2">
              Admin
            </NavLink>
          )}
          {!user && (
            <>
              <NavLink to="/login" className="hover:text-accent2">
                Login
              </NavLink>
              <NavLink to="/register" className="rounded-full border border-accent px-4 py-2 text-accent hover:bg-accent hover:text-white">
                Register
              </NavLink>
            </>
          )}
          {user && (
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-muted md:block">{user.username}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-accent px-4 py-2 text-accent hover:bg-accent hover:text-white"
              >
                Sign out
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default NavBar;
