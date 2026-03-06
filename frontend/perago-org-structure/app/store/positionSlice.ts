import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../lib/api";
import { Position } from "../types/position";

interface PositionState {
  tree: Position[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: PositionState = {
  tree: [],
  status: "idle",
  error: null,
};

export const fetchTree = createAsyncThunk("positions/fetchTree", async () => {
  const response = await api.get<Position[]>("/positions");
  return response.data;
});

export const createPosition = createAsyncThunk(
  "positions/createPosition",
  async (data: { name: string; description?: string; parentId?: string }) => {
    const response = await api.post<Position>("/positions", data);
    return response.data;
  },
);

export const updatePosition = createAsyncThunk(
  "positions/updatePosition",
  async ({
    id,
    ...data
  }: {
    id: string;
    name?: string;
    description?: string;
    parentId?: string | null;
  }) => {
    const response = await api.patch<Position>(`/positions/${id}`, data);
    return response.data;
  },
);

export const deletePosition = createAsyncThunk(
  "positions/deletePosition",
  async (id: string) => {
    await api.delete(`/positions/${id}`);
    return id;
  },
);

const positionSlice = createSlice({
  name: "positions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetchTree
      .addCase(fetchTree.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchTree.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.tree = action.payload;
      })
      .addCase(fetchTree.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to load hierarchy";
      })

      // create / update / delete → we refetch tree after success
      .addCase(createPosition.fulfilled, (state) => {
        state.status = "idle";
      })
      .addCase(updatePosition.fulfilled, (state) => {
        state.status = "idle";
      })
      .addCase(deletePosition.fulfilled, (state) => {
        state.status = "idle";
      });
  },
});

export default positionSlice.reducer;
