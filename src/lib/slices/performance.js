import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const initialState = {
  loading: false,
  success: false,
  data: null, // one rider: { id, name, fleet, zone, days, total }
  error: null,
};

export const fetchPerformance = createAsyncThunk(
  'performance/fetchPerformance',
  async ({ riderId, sheet }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ id: riderId });
      if (sheet) params.set('sheet', sheet);

      const response = await fetch(`/api/performance?${params}`);
      const text = await response.text();
      const result = text ? JSON.parse(text) : {};

      if (!response.ok) {
        return rejectWithValue(result.error || 'Request failed');
      }

      return result.rider;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

const performanceSlice = createSlice({
  name: 'performance',
  initialState,
  reducers: {
    resetPerformance() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPerformance.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.data = null;
        state.error = null;
      })
      .addCase(fetchPerformance.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.data = action.payload;
      })
      .addCase(fetchPerformance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { resetPerformance } = performanceSlice.actions;
export default performanceSlice.reducer;
