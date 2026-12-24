import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchPopularVideos, fetchVideoDetails, searchVideos } from "../services/youtubeApi";

export const loadFeed = createAsyncThunk(
  "videos/loadFeed",
  async ({ category = "All", pageToken = "", append = false }) => {
    const data = await fetchPopularVideos({ category, pageToken });
    return { ...data, append };
  }
);

export const loadSearch = createAsyncThunk(
  "videos/loadSearch",
  async ({ query, pageToken = "", append = false }) => {
    const data = await searchVideos(query, pageToken);
    return { ...data, query, append };
  }
);

export const loadWatchData = createAsyncThunk("videos/loadWatchData", async (videoId) => {
  return await fetchVideoDetails(videoId);
});

const videoSlice = createSlice({
  name: "videos",
  initialState: {
    feedItems: [],
    feedNextToken: "",
    feedLoading: false,
    isFallback: false,
    searchItems: [],
    searchNextToken: "",
    searchLoading: false,
    watchBundle: null,
    watchLoading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadFeed.pending, (state) => {
        state.feedLoading = true;
        state.error = null;
      })
      .addCase(loadFeed.fulfilled, (state, action) => {
        state.feedLoading = false;
        state.isFallback = Boolean(action.payload.isFallback);
        state.feedNextToken = action.payload.nextPageToken || "";
        state.feedItems = action.payload.append
          ? [...state.feedItems, ...action.payload.items]
          : action.payload.items;
      })
      .addCase(loadFeed.rejected, (state, action) => {
        state.feedLoading = false;
        state.error = action.error.message;
      })
      .addCase(loadSearch.pending, (state) => {
        state.searchLoading = true;
        state.error = null;
      })
      .addCase(loadSearch.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchNextToken = action.payload.nextPageToken || "";
        state.searchItems = action.payload.append
          ? [...state.searchItems, ...action.payload.items]
          : action.payload.items;
      })
      .addCase(loadSearch.rejected, (state, action) => {
        state.searchLoading = false;
        state.error = action.error.message;
      })
      .addCase(loadWatchData.pending, (state) => {
        state.watchLoading = true;
      })
      .addCase(loadWatchData.fulfilled, (state, action) => {
        state.watchLoading = false;
        state.watchBundle = action.payload;
      })
      .addCase(loadWatchData.rejected, (state, action) => {
        state.watchLoading = false;
        state.error = action.error.message;
      });
  },
});

export default videoSlice.reducer;
