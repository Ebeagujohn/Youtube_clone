import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import VideoCard from "../components/VideoCard";
import { loadSearch } from "../features/videoSlice";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("search_query") || "";
  const dispatch = useDispatch();
  const { searchItems, searchNextToken, searchLoading } = useSelector((state) => state.videos);

  useEffect(() => {
    if (query) {
      dispatch(loadSearch({ query }));
    }
  }, [query, dispatch]);

  return (
    <div className="flex-1 max-w-5xl mx-auto p-4">
      <h2 className="text-sm text-zinc-400 mb-4">
        Search results for <span className="text-white font-semibold">"{query}"</span>
      </h2>

      {searchLoading && searchItems.length === 0 ? (
        <div className="text-zinc-400 text-sm">Searching YouTube...</div>
      ) : (
        <div className="space-y-4">
          {searchItems.map((video) => (
            <VideoCard key={video.id} video={video} horizontal />
          ))}

          {searchNextToken && (
            <div className="pt-4">
              <button
                onClick={() =>
                  dispatch(loadSearch({ query, pageToken: searchNextToken, append: true }))
                }
                disabled={searchLoading}
                className="bg-zinc-800 hover:bg-zinc-700 text-sm font-medium px-5 py-2 rounded-full text-zinc-100 cursor-pointer"
              >
                {searchLoading ? "Loading..." : "Load More Results"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
