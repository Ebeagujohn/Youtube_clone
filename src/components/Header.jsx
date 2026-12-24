import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Menu, Search, UserCircle, LogOut, PlaySquare, Sun, Moon } from "lucide-react";
import { toggleSidebar, toggleTheme } from "../features/appSlice";
import { setUser } from "../features/authSlice";
import { loginWithGoogle, logoutFirebase } from "../services/firebase";

export default function Header() {
  const [query, setQuery] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const theme = useSelector((state) => state.app.theme);
  const isDark = theme === "dark";

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/results?search_query=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleLogin = async () => {
    try {
      const profile = await loginWithGoogle();
      dispatch(setUser(profile));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogout = async () => {
    await logoutFirebase();
    dispatch(setUser(null));
  };

  return (
    <header
      className={`sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-2.5 border-b transition-colors ${
        isDark ? "bg-[#0f0f0f] border-zinc-800 text-zinc-100" : "bg-white border-zinc-200 text-zinc-900"
      }`}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={() => dispatch(toggleSidebar())}
          className={`p-2 rounded-full cursor-pointer ${isDark ? "hover:bg-zinc-800" : "hover:bg-zinc-100"}`}
          aria-label="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link to="/" className="flex items-center gap-1.5 font-bold text-lg tracking-tight">
          <span className="bg-red-600 p-1 rounded-lg flex items-center justify-center">
            <PlaySquare className="w-4 h-4 fill-white text-white" />
          </span>
          <span>YouTube</span>
        </Link>
      </div>

      <form onSubmit={handleSearch} className="flex flex-1 max-w-xl items-center">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className={`w-full border rounded-l-full px-4 py-1.5 text-sm focus:outline-none focus:border-blue-500 ${
            isDark ? "bg-[#121212] text-zinc-100 border-zinc-700" : "bg-zinc-50 text-zinc-900 border-zinc-300"
          }`}
        />
        <button
          type="submit"
          className={`border border-l-0 rounded-r-full px-5 py-1.5 cursor-pointer ${
            isDark ? "bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-200" : "bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-700"
          }`}
          aria-label="Search"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>

      <div className="flex items-center gap-2">
        <button
          onClick={() => dispatch(toggleTheme())}
          className={`p-2 rounded-full cursor-pointer ${isDark ? "hover:bg-zinc-800 text-amber-300" : "hover:bg-zinc-100 text-zinc-700"}`}
          title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {user ? (
          <div className="flex items-center gap-2">
            {user.photo ? (
              <img
                src={user.photo}
                alt={user.name || "User"}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="w-8 h-8 rounded-full object-cover border border-zinc-700"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold uppercase">
                {(user.name || user.email || "U").slice(0, 2)}
              </div>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-full text-zinc-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogin}
            className="flex items-center gap-1.5 text-sm font-medium text-blue-500 border border-zinc-500/40 hover:bg-blue-500/10 px-3 py-1.5 rounded-full cursor-pointer"
          >
            <UserCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Sign in</span>
          </button>
        )}
      </div>
    </header>
  );
}
