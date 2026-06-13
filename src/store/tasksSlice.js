import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  tasks: [],
  activeFilter: 'all', // 'all' | 'pending' | 'done'
};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    addTask: (state, action) => {
      const { title, priority } = action.payload;
      state.tasks.push({
        id: Date.now().toString(),
        title,
        priority, // 'Low' | 'Medium' | 'High'
        completed: false,
      });
    },
    toggleDone: (state, action) => {
      const task = state.tasks.find((t) => t.id === action.payload);
      if (task) {
        task.completed = !task.completed;
      }
    },
    deleteTask: (state, action) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },
    setFilter: (state, action) => {
      state.activeFilter = action.payload; // 'all' | 'pending' | 'done'
    },
    hydrateTasks: (state, action) => {
      state.tasks = action.payload || [];
    },
  },
});

export const { addTask, toggleDone, deleteTask, setFilter, hydrateTasks } = tasksSlice.actions;
export default tasksSlice.reducer;
