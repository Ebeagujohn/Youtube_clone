import { createSlice } from "@reduxjs/toolkit";

const loadJSON = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const appSlice = createSlice({
  name: "app",
  initialState: {
    isSidebarOpen: true,
    activeCategory: "All",
    watchHistory: loadJSON("yt_history", []),
    watchLater: loadJSON("yt_watch_later", []),
    videoNotes: loadJSON("yt_notes", {}), // { [videoId]: [{ id, timestamp, text, createdAt }] }
    focusMode: false,
    ambientGlow: true,
    theme: loadJSON("yt_theme", "dark"),
  },
  reducers: {
    toggleSidebar(state) {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setActiveCategory(state, action) {
      state.activeCategory = action.payload;
    },
    toggleFocusMode(state) {
      state.focusMode = !state.focusMode;
    },
    toggleAmbientGlow(state) {
      state.ambientGlow = !state.ambientGlow;
    },
    toggleTheme(state) {
      state.theme = state.theme === "dark" ? "light" : "dark";
      localStorage.setItem("yt_theme", JSON.stringify(state.theme));
    },
    recordWatchHistory(state, action) {
      const video = action.payload;
      if (!video?.id) return;
      const filtered = state.watchHistory.filter((v) => v.id !== video.id);
      state.watchHistory = [video, ...filtered].slice(0, 30);
      localStorage.setItem("yt_history", JSON.stringify(state.watchHistory));
    },
    toggleWatchLater(state, action) {
      const video = action.payload;
      if (!video?.id) return;
      const exists = state.watchLater.some((v) => v.id === video.id);
      state.watchLater = exists
        ? state.watchLater.filter((v) => v.id !== video.id)
        : [video, ...state.watchLater];
      localStorage.setItem("yt_watch_later", JSON.stringify(state.watchLater));
    },
    addVideoNote(state, action) {
      const { videoId, timestamp, text } = action.payload;
      if (!videoId || !text.trim()) return;
      const current = state.videoNotes[videoId] || [];
      state.videoNotes[videoId] = [
        { id: Date.now(), timestamp: timestamp.trim() || "00:00", text: text.trim() },
        ...current,
      ];
      localStorage.setItem("yt_notes", JSON.stringify(state.videoNotes));
    },
    deleteVideoNote(state, action) {
      const { videoId, noteId } = action.payload;
      if (!state.videoNotes[videoId]) return;
      state.videoNotes[videoId] = state.videoNotes[videoId].filter((n) => n.id !== noteId);
      localStorage.setItem("yt_notes", JSON.stringify(state.videoNotes));
    },
  },
});

export const {
  toggleSidebar,
  setActiveCategory,
  toggleFocusMode,
  toggleAmbientGlow,
  toggleTheme,
  recordWatchHistory,
  toggleWatchLater,
  addVideoNote,
  deleteVideoNote,
} = appSlice.actions;

export default appSlice.reducer;
