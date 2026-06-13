export const localStorageMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  
  // Only save on changes that modify tasks state
  if (
    action.type.startsWith('tasks/') && 
    action.type !== 'tasks/hydrateTasks' &&
    typeof window !== 'undefined'
  ) {
    const state = store.getState();
    try {
      localStorage.setItem('tasks_state', JSON.stringify(state.tasks.tasks));
    } catch (e) {
      console.error('Failed to save state to localStorage:', e);
    }
  }
  
  return result;
};
