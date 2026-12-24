import { useDispatch, useSelector } from "react-redux";
import { setActiveCategory } from "../features/appSlice";

const CATEGORIES = [
  "All",
  "Afrobeats",
  "JavaScript",
  "React JS",
  "Football",
  "Comedy",
  "Tech Reviews",
  "Gaming",
  "Podcasts",
  "Live",
];

export default function CategoryBar() {
  const active = useSelector((state) => state.app.activeCategory);
  const dispatch = useDispatch();

  return (
    <div className="sticky top-[57px] z-20 flex gap-2 overflow-x-auto no-scrollbar bg-[#0f0f0f]/95 backdrop-blur py-3 px-4 border-b border-zinc-800/60">
      {CATEGORIES.map((cat) => {
        const selected = active === cat;
        return (
          <button
            key={cat}
            onClick={() => dispatch(setActiveCategory(cat))}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
              selected
                ? "bg-white text-black font-semibold"
                : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
