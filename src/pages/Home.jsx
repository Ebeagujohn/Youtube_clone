import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import CategoryBar from "../components/CategoryBar";
import ShimmerGrid from "../components/ShimmerGrid";
import VideoCard from "../components/VideoCard";
import { loadFeed } from "../features/videoSlice";

export default function Home() {
  const dispatch = useDispatch();
  const activeCategory = useSelector((state) => state.app.activeCategory);
  const { feedItems, feedNextToken, feedLoading, isFallback } = useSelector((state) => state.videos);

  useEffect(() => {
    dispatch(loadFeed({ category: activeCategory }));
  }, [activeCategory, dispatch]);

  return (
    <div className="flex-1 min-w-0">
      <CategoryBar />

      {isFallback && (
        <div className="mx-4 mt-4 rounded-xl bg-amber-950/50 border border-amber-700/60 px-4 py-2.5 text-xs text-amber-200">
          Showing demo fallback videos — add a valid <code>VITE_YOUTUBE_API_KEY</code> in <code>.env</code> for live YouTube feeds.
        </div>
      )}

      {feedLoading && feedItems.length === 0 ? (
        <ShimmerGrid />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 p-4">
            {feedItems.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>

          {feedNextToken && (
            <div className="flex justify-center pb-10">
              <button
                onClick={() =>
                  dispatch(loadFeed({ category: activeCategory, pageToken: feedNextToken, append: true }))
                }
                disabled={feedLoading}
                className="bg-zinc-800 hover:bg-zinc-700 text-sm font-medium px-6 py-2.5 rounded-full text-zinc-100 disabled:opacity-50 cursor-pointer"
              >
                {feedLoading ? "Loading..." : "Load More Videos"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
