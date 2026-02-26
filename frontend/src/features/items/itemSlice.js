import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosClient from "../../services/axiosClient";
import { getApiErrorMessage } from "../../utils/apiErrorMessage";

const initialState = {
  list: [],
  loading: false,
  mutationLoading: false,
  error: null,
};

export const fetchItems = createAsyncThunk(
  "items/fetchItems",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get("/items");
      return response?.data?.data?.items || [];
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to fetch items"));
    }
  }
);

export const createItem = createAsyncThunk(
  "items/createItem",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post("/items", payload);
      return response?.data?.data?.item;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to create item"));
    }
  }
);

export const updateItem = createAsyncThunk(
  "items/updateItem",
  async ({ id, title }, { rejectWithValue }) => {
    try {
      const response = await axiosClient.put(`/items/${id}`, { title });
      return response?.data?.data?.item;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to update item"));
    }
  }
);

export const deleteItem = createAsyncThunk(
  "items/deleteItem",
  async (id, { rejectWithValue }) => {
    try {
      await axiosClient.delete(`/items/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to delete item"));
    }
  }
);

const itemSlice = createSlice({
  name: "items",
  initialState,
  reducers: {
    clearItemsError: (state) => {
      state.error = null;
    },
    resetItemsState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItems.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch items";
      })
      .addCase(createItem.pending, (state) => {
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(createItem.fulfilled, (state, action) => {
        state.mutationLoading = false;
        state.list.unshift(action.payload);
      })
      .addCase(createItem.rejected, (state, action) => {
        state.mutationLoading = false;
        state.error = action.payload || "Failed to create item";
      })
      .addCase(updateItem.pending, (state) => {
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(updateItem.fulfilled, (state, action) => {
        state.mutationLoading = false;
        state.list = state.list.map((item) =>
          item.id === action.payload.id ? action.payload : item
        );
      })
      .addCase(updateItem.rejected, (state, action) => {
        state.mutationLoading = false;
        state.error = action.payload || "Failed to update item";
      })
      .addCase(deleteItem.pending, (state) => {
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(deleteItem.fulfilled, (state, action) => {
        state.mutationLoading = false;
        state.list = state.list.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteItem.rejected, (state, action) => {
        state.mutationLoading = false;
        state.error = action.payload || "Failed to delete item";
      });
  },
});

export const { clearItemsError, resetItemsState } = itemSlice.actions;
export default itemSlice.reducer;
