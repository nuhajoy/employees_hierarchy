import { configureStore } from "@reduxjs/toolkit";
import positionReducer from "./positionSlice";

export const store = configureStore({
  reducer: {
    positions: positionReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
