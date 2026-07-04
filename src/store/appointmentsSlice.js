import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";

// --- Initial State ---
const initialState = {
  items: [],
  status: "idle",
  error: null,
};

function normalizeAppointment(appt) {
  return {
    id: appt._id || appt.id,
    studentId: appt.student?._id || appt.student,
    studentName: appt.studentName || appt.student?.name || "",
    studentEmail: appt.studentEmail || appt.student?.email || "",
    counsellorId: appt.counsellor?._id || appt.counsellor,
    counsellorName: appt.counsellorName || appt.counsellor?.name || "",
    counsellorEmail: appt.counsellorEmail || appt.counsellor?.email || "",
    profilePhotoUrl: appt.profilePhotoUrl || appt.counsellor?.profilePhotoUrl || "",
    date: appt.date || "",
    time: appt.time || "",
    mode: appt.mode || "google-meet",
    status: appt.status || "pending",
    supportPlanId: appt.supportPlanId || appt.plan || "short-term",
    supportPlanName: appt.supportPlanName || appt.planName || "",
    supportPlanPrice: appt.supportPlanPrice || appt.price || 0,
    sessionNumber: appt.sessionNumber || 1,
    totalSessions: appt.totalSessions || 1,
    concern: appt.concern || "",
    notes: appt.notes || "",
    meetingLink: appt.meetingLink || "",
    meetingProvider: appt.meetingProvider || "",
    reviewSubmitted: appt.reviewSubmitted || false,
    packageId: appt.packageId || "",
    createdAt: appt.createdAt || "",
  };
}

export const fetchMyAppointments = createAsyncThunk(
  "appointments/fetchMy",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/api/appointments/my");
      return (Array.isArray(data) ? data : []).map(normalizeAppointment);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch appointments");
    }
  }
);

export const createAppointment = createAsyncThunk(
  "appointments/create",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/appointments", payload);
      return normalizeAppointment(data);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to book appointment");
    }
  }
);

export const updateAppointment = createAsyncThunk(
  "appointments/update",
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const { data } = await api.put("/api/appointments/" + encodeURIComponent(id), payload);
      return normalizeAppointment(data);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update appointment");
    }
  }
);

export const cancelAppointment = createAsyncThunk(
  "appointments/cancel",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete("/api/appointments/" + encodeURIComponent(id));
      return id;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to cancel appointment");
    }
  }
);

export const fetchAllAppointments = createAsyncThunk(
  "appointments/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/api/admin/appointments");
      return (Array.isArray(data) ? data : []).map(normalizeAppointment);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch all appointments");
    }
  }
);

const appointmentsSlice = createSlice({
  name: "appointments",
  initialState,
  reducers: {
    clearAppointments() { return initialState; },
    setAppointments(state, action) {
      state.items = (Array.isArray(action.payload) ? action.payload : []).map(normalizeAppointment);
      state.status = "succeeded";
      state.error = null;
    },
    clearAppointmentsError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyAppointments.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchMyAppointments.fulfilled, (state, action) => { state.status = "succeeded"; state.items = action.payload; })
      .addCase(fetchMyAppointments.rejected, (state, action) => { state.status = "failed"; state.error = action.payload; })
      .addCase(createAppointment.pending, (state) => { state.error = null; })
      .addCase(createAppointment.fulfilled, (state, action) => { state.items.unshift(action.payload); state.error = null; })
      .addCase(createAppointment.rejected, (state, action) => { state.error = action.payload; })
      .addCase(updateAppointment.fulfilled, (state, action) => { const i = state.items.findIndex((a) => a.id === action.payload.id); if (i !== -1) state.items[i] = action.payload; state.error = null; })
      .addCase(updateAppointment.rejected, (state, action) => { state.error = action.payload; })
      .addCase(cancelAppointment.fulfilled, (state, action) => { state.items = state.items.filter((a) => a.id !== action.payload); state.error = null; })
      .addCase(cancelAppointment.rejected, (state, action) => { state.error = action.payload; })
      .addCase(fetchAllAppointments.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchAllAppointments.fulfilled, (state, action) => { state.status = "succeeded"; state.items = action.payload; })
      .addCase(fetchAllAppointments.rejected, (state, action) => { state.status = "failed"; state.error = action.payload; });
  },
});

export const { clearAppointments, setAppointments, clearAppointmentsError } = appointmentsSlice.actions;
export const selectAllAppointments = (state) => state.appointments.items;
export const selectAppointmentsStatus = (state) => state.appointments.status;
export const selectAppointmentsError = (state) => state.appointments.error;
export default appointmentsSlice.reducer;
