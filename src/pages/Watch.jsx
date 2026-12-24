import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { ThumbsUp, EyeOff, Eye, Sparkles, NotebookPen, Trash2, Clock, Check } from "lucide-react";
import VideoCard from "../components/VideoCard";
import {
  addVideoNote,
  deleteVideoNote,
  recordWatchHistory,
  toggleAmbientGlow,
  toggleFocusMode,
  toggleWatchLater,
} from "../features/appSlice";
import { loadWatchData } from "../features/videoSlice";
import { formatCount, timeAgo } from "../services/youtubeApi";

const YT_HOST = "https://" + ["www", "youtube", "com"].join(".");

export default function Watch() {
  const [searchParams] = useSearchParams();
  const videoId = searchParams.get("v");
  const dispatch = useDispatch();
  const { watchBundle, watchLoading } = useSelector((state) => state.videos);
  const { focusMode, ambientGlow, videoNotes, watchLater, theme } = useSelector((state) => state.app);
  const isDark = theme === "dark";

  const [showFullDesc, setShowFullDesc] = useState(false);
  const [noteTimestamp, setNoteTimestamp] = useState("");
  const [noteText, setNoteText] = useState("");

  useEffect(() => {
    if (videoId) {
      dispatch(loadWatchData(videoId));
    }
  }, [videoId, dispatch]);

  useEffect(() => {
    if (watchBundle?.video?.id === videoId) {
      dispatch(recordWatchHistory(watchBundle.video));
    }
  }, [watchBundle, videoId, dispatch]);

  if (watchLoading || !watchBundle) {
    return <div className="p-6 text-zinc-400 text-sm">Loading video player...</div>;
  }

  const { video, comments, related } = watchBundle;
  const notes = videoNotes[videoId] || [];
  const isSaved = watchLater.some((v) => v.id === video.id);

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    dispatch(addVideoNote({ videoId, timestamp: noteTimestamp, text: noteText }));
    setNoteText("");
    setNoteTimestamp("");
  };

  return (
    <div
      className={`flex-1 mx-auto p-4 grid gap-6 ${
        focusMode ? "max-w-4xl grid-cols-1" : "max-w-[1400px] grid-cols-1 lg:grid-cols-3"
      }`}
    >
      {/* Primary Column */}
      <div className={focusMode ? "col-span-1" : "lg:col-span-2"}>
        {/* Player with Optional Ambient Cinema Glow */}
        <div className="relative">
          {ambientGlow && isDark && (
            <div
              className="absolute -inset-2 rounded-2xl blur-2xl opacity-35 pointer-events-none"
              style={{
                backgroundImage: `url(${video.thumbnail})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
          )}
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black shadow-2xl">
            <iframe
              className="w-full h-full"
              src={`${YT_HOST}/embed/${videoId}?autoplay=1`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>

        {/* Title & Distraction-Free Controls */}
        <div className="flex flex-wrap items-start justify-between gap-3 mt-3">
          <h1
            className={`text-lg sm:text-xl font-bold flex-1 ${isDark ? "text-white" : "text-zinc-900"}`}
            dangerouslySetInnerHTML={{ __html: video.title }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => dispatch(toggleFocusMode())}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-full cursor-pointer transition ${
                focusMode
                  ? "bg-emerald-600 text-white"
                  : isDark
                  ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
                  : "bg-zinc-200 hover:bg-zinc-300 text-zinc-800"
              }`}
            >
              {focusMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{focusMode ? "Exit Focus Mode" : "Focus Mode"}</span>
            </button>

            {isDark && (
              <button
                onClick={() => dispatch(toggleAmbientGlow())}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-full cursor-pointer ${
                  ambientGlow ? "bg-indigo-600/80 text-white" : "bg-zinc-800 text-zinc-400"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ambient</span>
              </button>
            )}
          </div>
        </div>

        {/* Channel & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pb-3 border-b border-zinc-700/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-700 flex items-center justify-center font-bold text-sm text-white uppercase">
              {video.channelTitle?.slice(0, 2) || "YT"}
            </div>
            <div>
              <div className={`font-semibold text-sm ${isDark ? "text-white" : "text-zinc-900"}`}>
                {video.channelTitle}
              </div>
              <div className="text-xs text-zinc-400">YouTube Creator</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatch(toggleWatchLater(video))}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                isDark ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-100" : "bg-zinc-200 hover:bg-zinc-300 text-zinc-900"
              }`}
            >
              {isSaved ? <Check className="w-4 h-4 text-emerald-400" /> : <Clock className="w-4 h-4" />}
              <span>{isSaved ? "Saved" : "Watch Later"}</span>
            </button>

            {video.likeCount && (
              <div
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold ${
                  isDark ? "bg-zinc-800 text-zinc-100" : "bg-zinc-200 text-zinc-900"
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{formatCount(video.likeCount)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Description Box */}
        <div className={`rounded-xl p-3.5 mt-3 text-sm ${isDark ? "bg-zinc-900 text-zinc-200" : "bg-zinc-100 text-zinc-800"}`}>
          <div className="font-semibold text-xs mb-1">
            {video.viewCount ? `${formatCount(video.viewCount)} views • ` : ""}
            {timeAgo(video.publishedAt)}
          </div>
          <p className={`whitespace-pre-line text-xs leading-relaxed ${showFullDesc ? "" : "line-clamp-3"}`}>
            {video.description || "No description provided."}
          </p>
          {video.description?.length > 150 && (
            <button
              onClick={() => setShowFullDesc(!showFullDesc)}
              className="mt-1.5 text-xs font-semibold cursor-pointer"
            >
              {showFullDesc ? "Show less" : "...more"}
            </button>
          )}
        </div>

        {/* Timestamped Smart Study Notes */}
        <div
          className={`mt-5 rounded-xl p-4 border ${
            isDark ? "bg-zinc-900/70 border-zinc-800" : "bg-zinc-50 border-zinc-200"
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-sm mb-3">
            <NotebookPen className="w-4 h-4 text-emerald-400" />
            <span>Timestamped Study Notes ({notes.length})</span>
          </div>

          <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-2 mb-3">
            <input
              type="text"
              value={noteTimestamp}
              onChange={(e) => setNoteTimestamp(e.target.value)}
              placeholder="Time (e.g. 04:20)"
              className={`sm:w-32 px-3 py-2 rounded-lg text-xs border focus:outline-none ${
                isDark ? "bg-zinc-950 border-zinc-700 text-zinc-100" : "bg-white border-zinc-300 text-zinc-900"
              }`}
            />
            <input
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write a key takeaway or code note for this video..."
              className={`flex-1 px-3 py-2 rounded-lg text-xs border focus:outline-none ${
                isDark ? "bg-zinc-950 border-zinc-700 text-zinc-100" : "bg-white border-zinc-300 text-zinc-900"
              }`}
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              Save Note
            </button>
          </form>

          {notes.length > 0 ? (
            <div className="space-y-2">
              {notes.map((n) => (
                <div
                  key={n.id}
                  className={`flex items-start justify-between gap-2 p-2.5 rounded-lg text-xs ${
                    isDark ? "bg-zinc-950" : "bg-white border border-zinc-200"
                  }`}
                >
                  <div>
                    <span className="inline-block bg-emerald-500/20 text-emerald-400 font-mono font-semibold px-2 py-0.5 rounded mr-2">
                      {n.timestamp}
                    </span>
                    <span>{n.text}</span>
                  </div>
                                    <button
                    onClick={() => dispatch(deleteVideoNote({ videoId, noteId: n.id }))}
                    className="text-zinc-500 hover:text-red-400 cursor-pointer"
                    title="Delete Note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">No notes saved for this video yet.</p>
          )}
        </div>

        {/* Comments Section (Hidden automatically in Focus Mode) */}
        {!focusMode && (
          <div className="mt-6">
            <h3 className="text-base font-bold mb-4">{comments.length} Top Comments</h3>
            <div className="space-y-4">
              {comments.map((c) => (
                <div key={c.id} className="flex gap-3">
                  <img
                    src={c.avatar}
                    alt={c.author}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src =
                        "data:image/svg+xml;utf8,<svg xmlns='http://w3.org' width='32' height='32'><rect width='32' height='32' fill='%233f3f46'/></svg>";
                    }}
                    className="w-8 h-8 rounded-full bg-zinc-800 shrink-0"
                  />
                  <div className="text-xs">
                    <div className={`font-semibold ${isDark ? "text-zinc-200" : "text-zinc-900"}`}>
                      {c.author}{" "}
                      <span className="font-normal text-zinc-500 ml-1">{timeAgo(c.publishedAt)}</span>
                    </div>
                    <p
                      className={`mt-1 leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-700"}`}
                      dangerouslySetInnerHTML={{ __html: c.text }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Secondary Column: Up Next (Hidden automatically in Focus Mode) */}
      {!focusMode && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Up Next</h3>
          {related.map((item) => (
            <VideoCard key={item.id} video={item} horizontal />
          ))}
        </div>
      )}
    </div>
  );
}
