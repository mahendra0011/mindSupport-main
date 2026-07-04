import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, getStoredUser } from "@/lib/api";

// ─── Initial State ────────────────────────────────────────────────────────────
const storedUser = getStoredUser();

const initialState = {
  profile: storedUser || null,
  preferences: {
    theme: localStorage.getItem("mindsupport_theme") || "default",
    language: localStorage.getItem("mindsupport_language") || "en",
  },
  status: "idle", // "idle" | "loading" | "succeeded" | "failed"
  error: null,
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/** Fetch full profile from /api/user/profile */
export const fetchUserProfile = createAsyncThunk(
  "userProfile/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/api/user/profile");
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch profile");
    }
  }
);

/** Update profile fields (name, bio, phone, emergency contact, etc.) */
export const updateProfile = createAsyncThunk(
  "userProfile/update",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.put("/api/user/profile", payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update profile");
    }
  }
);

/** Upload / update profile photo */
export const updateProfilePhoto = createAsyncThunk(
  "userProfile/updatePhoto",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/user/profile/photo", formData);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update photo");
    }
  }
);

/** Update counsellor-specific fields (bio, specialization) */
export const updateCounsellorProfile = createAsyncThunk(
  "userProfile/updateCounsellor",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.put("/api/counsellor/profile", payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update counsellor profile");
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────
const userProfileSlice = createSlice({
  name: "userProfile",
  initialState,
  reducers: {
    /** Sync profile from auth login / loadCurrentUser */
    setProfileFromAuth(state, action) {
      state.profile = action.payload;
      if (action.payload) {
        localStorage.setItem("mindsupport_user", JSON.stringify(action.payload));
      }
    },

    /** Update a single preference (theme / language) and persist */
    setPreference(state, action) {
      const { key, value } = action.payload;
      if (key in state.preferences) {
        state.preferences[key] = value;
        const storageKey = key === "theme" ? "mindsupport_theme" : "mindsupport_language";
        localStorage.setItem(storageKey, value);
      }
    },

    /** Reset profile state on logout */
    resetProfile() {
      return initialState;
    },

    /** Clear error */
    clearProfileError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── fetchUserProfile ──────────────────────────────────────────────
      .addCase(fetchUserProfile.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.profile = action.payload;
        if (action.payload) {
          localStorage.setItem("mindsupport_user", JSON.stringify(action.payload));
        }
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // ── updateProfile ─────────────────────────────────────────────────
      .addCase(updateProfile.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.profile = action.payload;
        if (action.payload) {
          localStorage.setItem("mindsupport_user", JSON.stringify(action.payload));
        }
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // ── updateProfilePhoto ────────────────────────────────────────────
      .addCase(updateProfilePhoto.fulfilled, (state, action) => {
        if (action.payload?.profilePhotoUrl && state.profile) {
          state.profile.profilePhotoUrl = action.payload.profilePhotoUrl;
          localStorage.setItem("mindsupport_user", JSON.stringify(state.profile));
        }
      })
      .addCase(updateProfilePhoto.rejected, (state, action) => {
        state.error = action.payload;
      })

      // ── updateCounsellorProfile ───────────────────────────────────────
      .addCase(updateCounsellorProfile.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload) {
          state.profile = { ...state.profile, ...action.payload };
          localStorage.setItem("mindsupport_user", JSON.stringify(state.profile));
        }
      })
      .addCase(updateCounsellorProfile.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

// ─── Exports ──────────────────────────────────────────────────────────────────
export const {
  setProfileFromAuth,
  setPreference,
  resetProfile,
  clearProfileError,
} = userProfileSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────
export const selectProfile = (state) => state.userProfile.profile;
export const selectPreferences = (state) => state.userProfile.preferences;
export const selectTheme = (state) => state.userProfile.preferences.theme;
export const selectLanguage = (state) => state.userProfile.preferences.language;
export const selectProfileStatus = (state) => state.userProfile.status;
export const selectProfileError = (state) => state.userProfile.error;

export default userProfileSlice.reducer;
