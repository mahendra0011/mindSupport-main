import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";

const initialState = {
  items: [],
  youtubeItems: [],
  status: "idle",
  error: null,
};

function buildQuery(params) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      q.set(key, String(value));
    }
  });
  return q.toString();
}

export const fetchResources = createAsyncThunk(
  "resources/fetch",
  async (params = {}, { rejectWithValue }) => {
    try {
      const qs = buildQuery(params);
      const { data } = await api.get(`/api/resources${qs ? `?${qs}` : ""}`);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load resources");
    }
  }
);

export const fetchYoutubeResources = createAsyncThunk(
  "resources/fetchYoutube",
  async (params = {}, { rejectWithValue }) => {
    try {
      const qs = buildQuery(params);
      const { data } = await api.get(`/api/resources/youtube${qs ? `?${qs}` : ""}`);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load YouTube resources");
    }
  }
);

export const createResource = createAsyncThunk(
  "resources/create",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/resources", payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to create resource");
    }
  }
);

const resourcesSlice = createSlice({
  name: "resources",
  initialState,
  reducers: {
    clearResources() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchResources.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchResources.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchResources.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchYoutubeResources.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchYoutubeResources.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.youtubeItems = action.payload;
      })
      .addCase(fetchYoutubeResources.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createResource.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(createResource.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearResources } = resourcesSlice.actions;

export const selectResources = (state) => state.resources.items;
export const selectYoutubeResources = (state) => state.resources.youtubeItems;
export const selectResourcesStatus = (state) => state.resources.status;
export const selectResourcesError = (state) => state.resources.error;

export default resourcesSlice.reducer;
