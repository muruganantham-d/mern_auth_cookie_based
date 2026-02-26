import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosClient, { setAccessToken } from "../../services/axiosClient";
import { getApiErrorMessage } from "../../utils/apiErrorMessage";

const initialState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  loading: false,
  isInitializing: true,
  error: null,
};

const normalizeAuthResponse = (response) => ({
  user: response?.data?.data?.user || null,
  accessToken: response?.data?.data?.accessToken || null,
});

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post("/auth/register", payload, {
        skipAuthRefresh: true,
      });
      const authData = normalizeAuthResponse(response);
      setAccessToken(authData.accessToken);
      return authData;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Registration failed"));
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post("/auth/login", payload, {
        skipAuthRefresh: true,
      });
      const authData = normalizeAuthResponse(response);
      setAccessToken(authData.accessToken);
      return authData;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Login failed"));
    }
  }
);

export const refreshAccessToken = createAsyncThunk(
  "auth/refreshAccessToken",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post(
        "/auth/refresh",
        {},
        { skipAuthRefresh: true }
      );
      const authData = normalizeAuthResponse(response);
      setAccessToken(authData.accessToken);
      return authData;
    } catch (error) {
      setAccessToken(null);
      return rejectWithValue(getApiErrorMessage(error, "Session refresh failed"));
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get("/auth/me");
      return response?.data?.data?.user || null;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to fetch current user"));
    }
  }
);

export const initializeAuth = createAsyncThunk(
  "auth/initializeAuth",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await dispatch(refreshAccessToken()).unwrap();
      const user = await dispatch(fetchCurrentUser()).unwrap();
      return { user };
    } catch (error) {
      setAccessToken(null);
      return rejectWithValue(
        typeof error === "string" ? error : "No active session. Please log in."
      );
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await axiosClient.post("/auth/logout", {}, { skipAuthRefresh: true });
      setAccessToken(null);
      return true;
    } catch (error) {
      setAccessToken(null);
      return rejectWithValue(getApiErrorMessage(error, "Logout failed"));
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    syncAccessToken: (state, action) => {
      state.accessToken = action.payload;
      if (!action.payload) {
        state.user = null;
        state.isAuthenticated = false;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Registration failed";
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Login failed";
      })
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
      })
      .addCase(refreshAccessToken.rejected, (state) => {
        state.accessToken = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(initializeAuth.pending, (state) => {
        state.isInitializing = true;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.isInitializing = false;
        state.user = action.payload.user;
        state.isAuthenticated = Boolean(action.payload.user);
      })
      .addCase(initializeAuth.rejected, (state, action) => {
        state.isInitializing = false;
        state.error = action.payload || null;
      })
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.error = action.payload || "Logout failed";
      });
  },
});

export const { clearAuthError, syncAccessToken } = authSlice.actions;
export default authSlice.reducer;

/*
FILE EXPLANATION
- Handles auth async flows (register, login, refresh, me, logout, initialize).
- Stores access token in Redux memory while refresh token stays in httpOnly cookie.
- Common mistake: persisting access token in localStorage when cookie refresh is already used.

INTERVIEW PERSPECTIVE
Q1: Why call refresh on app boot?
A1: Access token is memory-only; refresh cookie restores session after reload.
Q2: Why `rejectWithValue`?
A2: Lets reducers receive clean API error messages for UI feedback.
*/

