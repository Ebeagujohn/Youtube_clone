import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { Home, Flame, Music2, Gamepad2, Newspaper, Trophy, History, Clock } from "lucide-react";
import { setActiveCategory } from "../features/appSlice";

const NAV_ITEMS = [
  { label: "Home", category: "All", icon: Home },
  { label: "Trending", category: "Trending Nigeria", icon: Flame },
  { label: "Music", category: "Afrobeats Music", icon: Music2 },
  { label: "Gaming", category: "Gaming", icon: Gamepad2 },
  { label: "News", category: "World News", icon: Newspaper },
  { label: "Sports", category: "Football Highlights", icon: Trophy },
];

export default function Sidebar() {
  const { isSidebarOpen, activeCategory, watchHistory, watchLater, theme } = useSelector((state) => state.app);
  const dispatch = useDispatch();
  const location = useLocation();
  const isDark = theme === "dark";

  if (!isSidebarOpen) return null;

  return (
    <aside
      className={`w-56 shrink-0 border-r p-3 hidden md:block ${
        isDark ? "bg-[#0f0f0f] border-zinc-800 text-zinc-200" : "bg-white border-zinc-200 text-zinc-800"
      }`}
    >
      <nav className="space-y-1">
        {NAV_ITEMS.map(({ label, category, icon: Icon }) => {
          const isActive = location.pathname === "/" && activeCategory === category;
          return (
            <Link
              key={label}
              to="/"
              onClick={() => dispatch(setActiveCategory(category))}
              className={`flex items-center gap-4 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? isDark
                    ? "bg-zinc-800 text-white"
                    : "bg-zinc-200 text-black"
                  : isDark
                  ? "text-zinc-300 hover:bg-zinc-900"
                  : "text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {watchLater.length > 0 && (
        <div className="mt-5 pt-4 border-t border-zinc-700/40">
          <div className="flex items-center gap-2 px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <Clock className="w-4 h-4" />
            <span>Watch Later ({watchLater.length})</span>
          </div>
          <div className="space-y-1">
            {watchLater.slice(0, 6).map((item) => (
              <Link
                key={item.id}
                to={`/watch?v=${item.id}`}
                className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-emerald-400 rounded-lg truncate"
              >
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {watchHistory.length > 0 && (
        <div className="mt-5 pt-4 border-t border-zinc-700/40">
          <div className="flex items-center gap-2 px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <History className="w-4 h-4" />
            <span>Recent History</span>
          </div>
          <div className="space-y-1">
            {watchHistory.slice(0, 5).map((item) => (
              <Link
                key={item.id}
                to={`/watch?v=${item.id}`}
                className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-white rounded-lg truncate"
              >
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
