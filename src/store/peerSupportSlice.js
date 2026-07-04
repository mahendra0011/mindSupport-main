import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";

/* ─── Initial State ──────────────────────────────────────────────────────────── */
const initialState = {
  posts: [],
  comments: {}, // keyed by postId
  status: "idle",
  error: null,
  draft: { content: "", category: "General Wellness" },
  activeCategory: "All",
};

/* ─── Async Thunks ───────────────────────────────────────────────────────────── */

export const fetchPeerPosts = createAsyncThunk(
  "peerSupport/fetchPosts",
  async (category, { rejectWithValue }) => {
    try {
      const qs = category && category !== "All" ? `?category=${encodeURIComponent(category)}` : "";
      const { data } = await api.get(`/api/peer/posts${qs}`);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load peer posts");
    }
  }
);

export const createPeerPost = createAsyncThunk(
  "peerSupport/createPost",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/peer/posts", payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to create post");
    }
  }
);

export const updatePeerPost = createAsyncThunk(
  "peerSupport/updatePost",
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/api/peer/posts/${encodeURIComponent(id)}`, payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update post");
    }
  }
);

export const deletePeerPost = createAsyncThunk(
  "peerSupport/deletePost",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/api/peer/posts/${encodeURIComponent(id)}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to delete post");
    }
  }
);

export const votePeerPost = createAsyncThunk(
  "peerSupport/votePost",
  async ({ id, direction }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/api/peer/posts/${encodeURIComponent(id)}/vote`, { direction });
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to vote");
    }
  }
);

export const fetchPostComments = createAsyncThunk(
  "peerSupport/fetchComments",
  async (postId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/api/peer/comments?postId=${encodeURIComponent(postId)}`);
      return { postId, comments: Array.isArray(data) ? data : [] };
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load comments");
    }
  }
);

export const createPeerComment = createAsyncThunk(
  "peerSupport/createComment",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/peer/comments", payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to create comment");
    }
  }
);

/* ─── Slice ──────────────────────────────────────────────────────────────────── */
const peerSupportSlice = createSlice({
  name: "peerSupport",
  initialState,
  reducers: {
    setDraftContent(state, action) {
      const { key, value } = action.payload;
      if (key in state.draft) {
        state.draft[key] = value;
      }
    },
    resetDraft(state) {
      state.draft = initialState.draft;
    },
    setActiveCategory(state, action) {
      state.activeCategory = action.payload;
    },
    clearPeerSupport() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPeerPosts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchPeerPosts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.posts = action.payload;
      })
      .addCase(fetchPeerPosts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createPeerPost.fulfilled, (state, action) => {
        state.posts.unshift(action.payload);
        state.draft = initialState.draft;
      })
      .addCase(createPeerPost.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updatePeerPost.fulfilled, (state, action) => {
        const idx = state.posts.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) {
          state.posts[idx] = action.payload;
        }
      })
      .addCase(deletePeerPost.fulfilled, (state, action) => {
        state.posts = state.posts.filter((p) => p.id !== action.payload);
      })
      .addCase(votePeerPost.fulfilled, (state, action) => {
        const idx = state.posts.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) {
          state.posts[idx] = action.payload;
        }
      })
      .addCase(fetchPostComments.fulfilled, (state, action) => {
        const { postId, comments } = action.payload;
        state.comments[postId] = comments;
      })
      .addCase(createPeerComment.fulfilled, (state, action) => {
        const postId = action.payload?.postId || action.payload?.post_id;
        if (postId) {
          if (!state.comments[postId]) state.comments[postId] = [];
          state.comments[postId].unshift(action.payload);
        }
      });
  },
});

/* ─── Exports ────────────────────────────────────────────────────────────────── */
export const { setDraftContent, resetDraft, setActiveCategory, clearPeerSupport } = peerSupportSlice.actions;

/* ─── Selectors ──────────────────────────────────────────────────────────────── */
export const selectPeerPosts = (state) => state.peerSupport.posts;
export const selectPostComments = (postId) => (state) => state.peerSupport.comments[postId] || [];
export const selectPeerSupportStatus = (state) => state.peerSupport.status;
export const selectPeerSupportError = (state) => state.peerSupport.error;
export const selectPeerDraft = (state) => state.peerSupport.draft;
export const selectPeerActiveCategory = (state) => state.peerSupport.activeCategory;

export default peerSupportSlice.reducer;

