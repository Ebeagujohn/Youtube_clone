import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Clock, Check } from "lucide-react";
import { toggleWatchLater } from "../features/appSlice";
import { formatCount, timeAgo } from "../services/youtubeApi";

export default function VideoCard({ video, horizontal = false }) {
  const dispatch = useDispatch();
  const isSaved = useSelector((state) => state.app.watchLater.some((v) => v.id === video.id));
  const isDark = useSelector((state) => state.app.theme === "dark");
  const views = formatCount(video.viewCount);

  const handleSave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWatchLater(video));
  };

  if (horizontal) {
    return (
      <Link to={`/watch?v=${video.id}`} className="flex gap-3 group relative">
        <div className="w-40 aspect-video rounded-lg overflow-hidden bg-zinc-800 shrink-0 relative">
          <img
            src={video.thumbnail}
            alt={video.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
          />
          <button
            onClick={handleSave}
            title={isSaved ? "Remove from Watch Later" : "Save to Watch Later"}
            className="absolute top-1.5 right-1.5 bg-black/80 hover:bg-black text-white p-1.5 rounded-md opacity-90 cursor-pointer"
          >
            {isSaved ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Clock className="w-3.5 h-3.5" />}
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <h4
            className={`text-sm font-medium line-clamp-2 ${isDark ? "text-zinc-100" : "text-zinc-900"}`}
            dangerouslySetInnerHTML={{ __html: video.title }}
          />
          <p className="text-xs text-zinc-400 mt-1 truncate">{video.channelTitle}</p>
          <p className="text-xs text-zinc-500">
            {views ? `${views} views • ` : ""}
            {timeAgo(video.publishedAt)}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/watch?v=${video.id}`} className="group flex flex-col">
      <div className="w-full aspect-video rounded-xl overflow-hidden bg-zinc-800 relative">
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
        />
        <button
          onClick={handleSave}
          title={isSaved ? "Saved to Watch Later" : "Save to Watch Later"}
          className="absolute top-2 right-2 bg-black/80 hover:bg-black text-white px-2 py-1 rounded-lg text-xs flex items-center gap-1 opacity-95 cursor-pointer"
        >
          {isSaved ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Clock className="w-3.5 h-3.5" />}
          <span>{isSaved ? "Saved" : "Watch Later"}</span>
        </button>
      </div>
      <div className="flex gap-3 mt-3">
        <div className="w-9 h-9 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-bold text-white shrink-0 uppercase">
          {video.channelTitle?.slice(0, 2) || "YT"}
        </div>
        <div className="min-w-0 flex-1">
          <h3
            className={`text-sm font-semibold line-clamp-2 leading-snug ${isDark ? "text-zinc-100" : "text-zinc-900"}`}
            dangerouslySetInnerHTML={{ __html: video.title }}
          />
          <p className="text-xs text-zinc-400 mt-1 truncate">{video.channelTitle}</p>
          <p className="text-xs text-zinc-400">
            {views ? `${views} views • ` : ""}
            {timeAgo(video.publishedAt)}
          </p>
        </div>
      </div>
    </Link>
  );
}
