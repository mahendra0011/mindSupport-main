import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";

const initialState = {
  reports: [],
  emergencyAlerts: [],
  reviews: [],
  status: "idle",
  error: null,
};

export const fetchReports = createAsyncThunk(
  "reports/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/api/reports/counsellor");
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load reports");
    }
  }
);

export const updateReportStatus = createAsyncThunk(
  "reports/updateStatus",
  async ({ id, status, adminNotes }, { rejectWithValue }) => {
    try {
      const payload = { status };
      if (adminNotes !== undefined) payload.adminNotes = adminNotes;
      const { data } = await api.patch(`/api/reports/counsellor/${encodeURIComponent(id)}`, payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update report");
    }
  }
);

export const submitReport = createAsyncThunk(
  "reports/submit",
  async ({ counsellorId, reason, details }, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/reports/counsellor", { counsellorId, reason, details });
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to submit report");
    }
  }
);

export const moderateReview = createAsyncThunk(
  "reports/moderateReview",
  async ({ id, status, action, adminNotes }, { rejectWithValue }) => {
    try {
      const payload = { status };
      if (action) payload.action = action;
      if (adminNotes !== undefined) payload.adminNotes = adminNotes;
      const { data } = await api.patch(`/api/admin/reviews/${encodeURIComponent(id)}`, payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to moderate review");
    }
  }
);

export const fetchAdminReviews = createAsyncThunk(
  "reports/fetchReviews",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/api/admin/reviews");
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load reviews");
    }
  }
);

const reportsSlice = createSlice({
  name: "reports",
  initialState,
  reducers: {
    clearReports() {
      return initialState;
    },
    setEmergencyAlerts(state, action) {
      state.emergencyAlerts = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReports.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchReports.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.reports = action.payload;
      })
      .addCase(fetchReports.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(updateReportStatus.fulfilled, (state, action) => {
        const i = state.reports.findIndex((r) => r.id === action.meta.arg.id);
        if (i !== -1) state.reports[i] = { ...state.reports[i], ...action.meta.arg };
      })
      .addCase(submitReport.fulfilled, (state, action) => {
        state.reports.unshift(action.payload);
      })
      .addCase(fetchAdminReviews.fulfilled, (state, action) => {
        state.reviews = action.payload;
      })
      .addCase(moderateReview.fulfilled, (state, action) => {
        const i = state.reviews.findIndex((r) => r.id === action.payload.id);
        if (i !== -1) state.reviews[i] = action.payload;
      });
  },
});

export const { clearReports, setEmergencyAlerts } = reportsSlice.actions;

export const selectReports = (state) => state.reports.reports;
export const selectEmergencyAlerts = (state) => state.reports.emergencyAlerts;
export const selectAdminReviews = (state) => state.reports.reviews;
export const selectReportsStatus = (state) => state.reports.status;
export const selectReportsError = (state) => state.reports.error;

export default reportsSlice.reducer;
