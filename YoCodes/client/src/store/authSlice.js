import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async () => {
    try {
      const response = await axios.get("/auth/me");
      return response.data.user;
    } catch (error) {
      localStorage.removeItem("cb_token");
      throw error;
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    loading: true,
  },
  reducers: {
    setAuthenticatedUser(state, action) {
      state.user = action.payload;
    },
    clearAuthenticatedUser(state) {
      state.user = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.user = null;
        state.loading = false;
      });
  },
});

export const { setAuthenticatedUser, clearAuthenticatedUser } =
  authSlice.actions;
export default authSlice.reducer;
