import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: JSON.parse(localStorage.getItem("yt_user") || "null"),
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      if (action.payload) {
        localStorage.setItem("yt_user", JSON.stringify(action.payload));
      } else {
        localStorage.removeItem("yt_user");
      }
    },
  },
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;
