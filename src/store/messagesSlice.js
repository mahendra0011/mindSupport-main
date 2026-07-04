import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";
const initialState = { items: [], status: "idle", error: null, replyToId: null };
function normalizeMessage(msg) {
  if (!msg) return null;
  const r = msg.toObject ? msg.toObject() : msg;
  return {
    id: String(r._id || r.id),
    from: r.from ? { id: String(r.from._id || r.from.id), name: r.from.name || "Unknown", role: r.from.role || "user" } : null,
    to: r.to ? { id: String(r.to._id || r.to.id), name: r.to.name || "Unknown", role: r.to.role || "user" } : null,
    text: r.text || r.task || "",
    attachment: r.attachment ? { url: r.attachment.fileUrl || r.attachment.url || "", name: r.attachment.fileName || "", type: r.attachment.fileType || "" } : null,
    readBy: Array.isArray(r.readBy) ? r.readBy.map(String) : [],
    reactions: Array.isArray(r.reactions) ? r.reactions : [],
    deleted: Boolean(r.deletedAt),
    createdAt: r.createdAt || "",
  };
}
export const fetchMessages = createAsyncThunk("messages/fetch", async ({ userId } = {}, { rejectWithValue }) => {
  try {
    const qs = userId ? `?peer=${encodeURIComponent(userId)}` : "";
    const { data } = await api.get(`/api/messages${qs}`);
    return (Array.isArray(data) ? data : []).map(normalizeMessage);
  } catch (e) { return rejectWithValue(e.message || "Failed"); }
});
export const sendMessage = createAsyncThunk("messages/send", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/api/messages", payload);
    return normalizeMessage(data);
  } catch (e) { return rejectWithValue(e.message || "Failed"); }
});
const messagesSlice = createSlice({
  name: "messages", initialState,
  reducers: { setReplyTo(s, a) { s.replyToId = a.payload; }, clearReplyTo(s) { s.replyToId = null; } },
  extraReducers: (b) => {
    b
      .addCase(fetchMessages.pending, (s) => { s.status = "loading"; s.error = null; })
      .addCase(fetchMessages.fulfilled, (s, a) => { s.status = "succeeded"; s.items = a.payload; })
      .addCase(fetchMessages.rejected, (s, a) => { s.status = "failed"; s.error = a.payload; })
      .addCase(sendMessage.fulfilled, (s, a) => { s.items.unshift(a.payload); s.replyToId = null; })
      .addCase(sendMessage.rejected, (s, a) => { s.error = a.payload; });
  },
});
export const { setReplyTo, clearReplyTo } = messagesSlice.actions;
export const selectMessages = (s) => s.messages.items;
export const selectMessagesStatus = (s) => s.messages.status;
export default messagesSlice.reducer;