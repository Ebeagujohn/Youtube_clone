const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
const BASE_URL = "https://" + ["www", "googleapis", "com"].join(".") + "/youtube/v3";
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

const FALLBACK_VIDEOS = [
  {
    id: "dQw4w9WgXcQ",
    title: "Build a Full-Stack App in 2026 — Complete Walkthrough",
    channelTitle: "CodeCraft Nigeria",
    channelId: "UC_demo_1",
    publishedAt: "2026-12-10T14:00:00Z",
    viewCount: "148200",
    likeCount: "9400",
    thumbnail: ["https://ytimg.com", "vi", "dQw4w9WgXcQ", "hqdefault.jpg"].join("/"),
    description: "Demo fallback video shown when YouTube API key is not configured or daily quota is reached.",
  },
  {
    id: "M7lc1UVf-VE",
    title: "YouTube Data API v3 & React Architecture Explained",
    channelTitle: "Google Developers",
    channelId: "UC_demo_2",
    publishedAt: "2026-11-22T09:30:00Z",
    viewCount: "532000",
    likeCount: "21000",
    thumbnail: ["https://ytimg.com", "vi", "M7lc1UVf-VE", "hqdefault.jpg"].join("/"),
    description: "Official overview of embedding YouTube players and querying video metadata cleanly.",
  },
];

function getCached(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      sessionStorage.removeItem(key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function setCached(key, data) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data }));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeVideoItem(item) {
  const id = typeof item.id === "object" ? item.id.videoId : item.id;
  const snippet = item.snippet || {};
  const stats = item.statistics || {};
  const thumbs = snippet.thumbnails || {};
  return {
    id,
    title: snippet.title || "Untitled Video",
    channelTitle: snippet.channelTitle || "Unknown Channel",
    channelId: snippet.channelId || "",
    publishedAt: snippet.publishedAt || new Date().toISOString(),
    description: snippet.description || "",
    thumbnail: thumbs.high?.url || thumbs.medium?.url || thumbs.default?.url || "",
    viewCount: stats.viewCount || null,
    likeCount: stats.likeCount || null,
  };
}

export async function fetchPopularVideos({ category = "All", pageToken = "" } = {}) {
  const cacheKey = `yt_feed_${category}_${pageToken}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  if (!API_KEY || API_KEY === "your_youtube_api_key_here") {
    return { items: FALLBACK_VIDEOS, nextPageToken: "", isFallback: true };
  }

  try {
    let url;
    if (category === "All") {
      // Costs only 1 quota unit!
      const params = new URLSearchParams({
        part: "snippet,statistics",
        chart: "mostPopular",
        regionCode: "NG",
        maxResults: "20",
        key: API_KEY,
      });
      if (pageToken) params.set("pageToken", pageToken);
      url = `${BASE_URL}/videos?${params}`;
    } else {
      const params = new URLSearchParams({
        part: "snippet",
        type: "video",
        q: category,
        maxResults: "20",
        key: API_KEY,
      });
      if (pageToken) params.set("pageToken", pageToken);
      url = `${BASE_URL}/search?${params}`;
    }

    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || "YouTube API error");

    const result = {
      items: (data.items || []).map(normalizeVideoItem).filter((v) => v.id),
      nextPageToken: data.nextPageToken || "",
      isFallback: false,
    };
    setCached(cacheKey, result);
    return result;
  } catch (err) {
    console.warn("YouTube API fallback triggered:", err.message);
    return { items: FALLBACK_VIDEOS, nextPageToken: "", isFallback: true, error: err.message };
  }
}

export async function searchVideos(query, pageToken = "") {
  const clean = query.trim();
  if (!clean) return { items: [], nextPageToken: "" };

  const cacheKey = `yt_search_${clean.toLowerCase()}_${pageToken}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  if (!API_KEY || API_KEY === "your_youtube_api_key_here") {
    const filtered = FALLBACK_VIDEOS.filter((v) =>
      v.title.toLowerCase().includes(clean.toLowerCase())
    );
    return { items: filtered.length ? filtered : FALLBACK_VIDEOS, nextPageToken: "", isFallback: true };
  }

  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    q: clean,
    maxResults: "20",
    key: API_KEY,
  });
  if (pageToken) params.set("pageToken", pageToken);

  const res = await fetch(`${BASE_URL}/search?${params}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Search failed");

  const result = {
    items: (data.items || []).map(normalizeVideoItem).filter((v) => v.id),
    nextPageToken: data.nextPageToken || "",
    isFallback: false,
  };
  setCached(cacheKey, result);
  return result;
}

export async function fetchVideoDetails(videoId) {
  const cacheKey = `yt_detail_${videoId}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  if (!API_KEY || API_KEY === "your_youtube_api_key_here") {
    const match = FALLBACK_VIDEOS.find((v) => v.id === videoId) || FALLBACK_VIDEOS[0];
    return { video: match, comments: [], related: FALLBACK_VIDEOS };
  }

  const detailParams = new URLSearchParams({
    part: "snippet,statistics",
    id: videoId,
    key: API_KEY,
  });
  const detailRes = await fetch(`${BASE_URL}/videos?${detailParams}`);
  const detailData = await detailRes.json();
  const video = detailData.items?.[0]
    ? normalizeVideoItem(detailData.items[0])
    : FALLBACK_VIDEOS[0];

  // Fetch top comments (1 quota unit)
  let comments = [];
  try {
    const commentParams = new URLSearchParams({
      part: "snippet",
      videoId,
      maxResults: "15",
      order: "relevance",
      key: API_KEY,
    });
    const commentRes = await fetch(`${BASE_URL}/commentThreads?${commentParams}`);
    if (commentRes.ok) {
      const commentData = await commentRes.json();
      comments = (commentData.items || []).map((c) => {
        const top = c.snippet.topLevelComment.snippet;
        return {
          id: c.id,
          author: top.authorDisplayName,
          avatar: top.authorProfileImageUrl,
          text: top.textDisplay,
          likeCount: top.likeCount || 0,
          publishedAt: top.publishedAt,
        };
      });
    }
  } catch {
    // Comments may be disabled on some videos
  }

  // Reuse popular feed for "Up Next" to avoid burning 100 search units per watch page load!
  const feed = await fetchPopularVideos({ category: "All" });
  const related = feed.items.filter((v) => v.id !== videoId).slice(0, 12);

  const bundle = { video, comments, related };
  setCached(cacheKey, bundle);
  return bundle;
}

export function formatCount(numStr) {
  if (!numStr) return "";
  const num = Number(numStr);
  if (Number.isNaN(num)) return "";
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(num);
}

export function timeAgo(isoDate) {
  const seconds = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);
  const intervals = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [label, secs] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? "s" : ""} ago`;
  }
  return "Just now";
}
