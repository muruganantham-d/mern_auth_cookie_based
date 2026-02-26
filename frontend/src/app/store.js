import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import itemsReducer from "../features/items/itemSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    items: itemsReducer,
  },
});

/*
FILE EXPLANATION
- Creates the Redux Toolkit store and combines feature slices.
- Keeps global state predictable and centralized.
- Common mistake: mutating state directly outside Redux Toolkit reducers.

INTERVIEW PERSPECTIVE
Q1: Why Redux Toolkit over plain Redux?
A1: Less boilerplate, built-in immutability via Immer, easier async thunks.
Q2: When should state be global?
A2: When multiple distant components need shared consistent data.
*/

