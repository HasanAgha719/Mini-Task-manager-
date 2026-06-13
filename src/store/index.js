import { configureStore } from '@reduxjs/toolkit';
import tasksReducer from './tasksSlice';
import { localStorageMiddleware } from './localStorageMiddleware';

export const makeStore = () => {
  return configureStore({
    reducer: {
      tasks: tasksReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(localStorageMiddleware),
  });
};
