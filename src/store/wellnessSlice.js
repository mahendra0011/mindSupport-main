import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";

/* --- Initial State ------------------------------------------------------------ */
const initialState = {
  moodEntries: [],
  latestAssessment: null,
  status: "idle",
  error: null,
};

/* --- Async Thunks ------------------------------------------------------------- */

export const submitMoodEntry = createAsyncThunk(
  "wellness/submitMood",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/wellness/mood", payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to save mood entry");
    }
  }
);

export const fetchMoodEntries = createAsyncThunk(
  "wellness/fetchMood",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/api/wellness/mood");
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load mood entries");
    }
  }
);

export const submitAssessment = createAsyncThunk(
  "wellness/submitAssessment",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/wellness/assessment", payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to save assessment");
    }
  }
);

export const fetchLatestAssessment = createAsyncThunk(
  "wellness/fetchAssessment",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/api/wellness/assessment");
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load assessment");
    }
  }
);

export const triggerEmergencySupport = createAsyncThunk(
  "wellness/emergency",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/wellness/emergency", payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to send emergency request");
    }
  }
);

/* --- Slice -------------------------------------------------------------------- */
const wellnessSlice = createSlice({
  name: "wellness",
  initialState,
  reducers: {
    /** Clear wellness state on logout */
    clearWellness() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder

      /* -- submitMoodEntry --------------------------------------------------- */
      .addCase(submitMoodEntry.fulfilled, (state, action) => {
        if (action.payload) {
          state.moodEntries = [action.payload, ...state.moodEntries];
        }
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(submitMoodEntry.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      /* -- fetchMoodEntries -------------------------------------------------- */
      .addCase(fetchMoodEntries.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchMoodEntries.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.moodEntries = action.payload;
        state.error = null;
      })
      .addCase(fetchMoodEntries.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      /* -- submitAssessment -------------------------------------------------- */
      .addCase(submitAssessment.fulfilled, (state, action) => {
        state.latestAssessment = action.payload;
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(submitAssessment.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      /* -- fetchLatestAssessment --------------------------------------------- */
      .addCase(fetchLatestAssessment.fulfilled, (state, action) => {
        state.latestAssessment = action.payload;
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(fetchLatestAssessment.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      /* -- triggerEmergencySupport ------------------------------------------- */
      .addCase(triggerEmergencySupport.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(triggerEmergencySupport.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

/* --- Exports ------------------------------------------------------------------ */
export const { clearWellness } = wellnessSlice.actions;

/* --- Selectors ---------------------------------------------------------------- */
export const selectMoodEntries = (state) => state.wellness.moodEntries;
export const selectLatestAssessment = (state) => state.wellness.latestAssessment;
export const selectWellnessStatus = (state) => state.wellness.status;
export const selectWellnessError = (state) => state.wellness.error;

export default wellnessSlice.reducer;
