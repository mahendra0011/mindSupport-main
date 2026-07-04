import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";

/* ─── Initial State ──────────────────────────────────────────────────────────── */
const initialState = {
  items: [],
  status: "idle",
  error: null,
  draft: { title: "", content: "", mood: "", gratitude: "", trigger: "", sharedWithCounsellor: false },
};

/* ─── Async Thunks ───────────────────────────────────────────────────────────── */

export const fetchJournals = createAsyncThunk(
  "journals/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/api/journals");
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load journal entries");
    }
  }
);

export const createJournal = createAsyncThunk(
  "journals/create",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/journals", payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to create journal entry");
    }
  }
);

export const updateJournal = createAsyncThunk(
  "journals/update",
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/api/journals/${encodeURIComponent(id)}`, payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update journal entry");
    }
  }
);

export const updateJournalSharing = createAsyncThunk(
  "journals/updateSharing",
  async ({ id, sharedWithCounsellor }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/api/journals/${encodeURIComponent(id)}`, { sharedWithCounsellor });
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update sharing");
    }
  }
);

/* ─── Slice ──────────────────────────────────────────────────────────────────── */
const journalsSlice = createSlice({
  name: "journals",
  initialState,
  reducers: {
    setJournalDraft(state, action) {
      const { key, value } = action.payload;
      if (key in state.draft) {
        state.draft[key] = value;
      }
    },
    resetJournalDraft(state) {
      state.draft = initialState.draft;
    },
    clearJournals() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchJournals.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchJournals.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchJournals.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createJournal.pending, (state) => {
        state.error = null;
      })
      .addCase(createJournal.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.draft = initialState.draft;
      })
      .addCase(createJournal.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateJournal.fulfilled, (state, action) => {
        const idx = state.items.findIndex((j) => j.id === action.payload.id);
        if (idx !== -1) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(updateJournalSharing.fulfilled, (state, action) => {
        const idx = state.items.findIndex((j) => j.id === action.payload.id);
        if (idx !== -1) {
          state.items[idx] = action.payload;
        }
      });
  },
});

/* ─── Exports ────────────────────────────────────────────────────────────────── */
export const { setJournalDraft, resetJournalDraft, clearJournals } = journalsSlice.actions;

/* ─── Selectors ──────────────────────────────────────────────────────────────── */
export const selectJournals = (state) => state.journals.items;
export const selectJournalDraft = (state) => state.journals.draft;
export const selectJournalsStatus = (state) => state.journals.status;
export const selectJournalsError = (state) => state.journals.error;

export default journalsSlice.reducer;
