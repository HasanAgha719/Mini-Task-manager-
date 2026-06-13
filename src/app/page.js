'use client';

import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  addTask, 
  toggleDone, 
  deleteTask, 
  setFilter, 
  hydrateTasks 
} from '@/store/tasksSlice';

export default function Home() {
  const dispatch = useDispatch();
  
  // Redux state selectors
  const tasks = useSelector((state) => state.tasks.tasks) || [];
  const activeFilter = useSelector((state) => state.tasks.activeFilter) || 'all';

  // Form states
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium'); // 'Low' | 'Medium' | 'High'
  
  // Hydration state to prevent Next.js SSR hydration mismatches
  const [isHydrated, setIsHydrated] = useState(false);

  // Date formatting for header
  const [currentDate, setCurrentDate] = useState('');

  // Hydrate tasks from localStorage on initial client mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTasks = localStorage.getItem('tasks_state');
      if (savedTasks) {
        try {
          dispatch(hydrateTasks(JSON.parse(savedTasks)));
        } catch (e) {
          console.error('Failed to parse tasks from localStorage:', e);
        }
      }
      setIsHydrated(true);

      // Set date on client only to avoid hydration mismatch
      const options = { weekday: 'long', month: 'short', day: 'numeric' };
      setCurrentDate(new Date().toLocaleDateString('en-US', options));
    }
  }, [dispatch]);

  // Handle task submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    dispatch(addTask({ title: title.trim(), priority }));
    setTitle('');
    setPriority('Medium'); // Reset to default
  };

  // Filter computation
  const filteredTasks = tasks.filter((task) => {
    if (activeFilter === 'pending') return !task.completed;
    if (activeFilter === 'done') return task.completed;
    return true; // 'all'
  });

  // Task count computations
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;

  // Percentage calculator
  const completionPercentage = totalCount > 0 
    ? Math.round((completedCount / totalCount) * 100) 
    : 0;

  return (
    <main className="app-container">
      {/* Header section with Stats */}
      <header className="glass-panel app-header">
        <div className="header-top">
          <div className="brand">
            <div className="brand-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h1 className="brand-title">TaskFlow</h1>
          </div>
          {currentDate && <span className="current-date">{currentDate}</span>}
        </div>

        {/* Dashboard Progress Indicator */}
        <div className="progress-card">
          <div className="progress-header">
            <span className="progress-title">Task Progress</span>
            <span className="progress-percentage">{completionPercentage}%</span>
          </div>
          <div className="progress-bar-bg">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
          <div className="progress-stats-labels">
            <div className="stat-label-item">
              Total: <span>{totalCount}</span>
            </div>
            <div className="stat-label-item">
              Completed: <span>{completedCount}</span>
            </div>
            <div className="stat-label-item">
              Pending: <span>{pendingCount}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Task Creation Form */}
      <section className="glass-panel">
        <h2 className="form-title">Create New Task</h2>
        <form onSubmit={handleSubmit} className="task-form">
          <div className="input-group">
            <label htmlFor="task-title" className="input-label">Task Title</label>
            <div className="text-input-wrapper">
              <input
                id="task-title"
                type="text"
                className="text-input"
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoComplete="off"
              />
            </div>
          </div>

          <div className="input-group">
            <span className="input-label">Priority Level</span>
            <div className="priority-selector">
              {['Low', 'Medium', 'High'].map((p) => (
                <label 
                  key={p} 
                  className="priority-radio-label" 
                  data-priority={p}
                >
                  <input
                    type="radio"
                    name="priority"
                    value={p}
                    checked={priority === p}
                    onChange={() => setPriority(p)}
                  />
                  <div className="priority-radio-button">
                    <span className="priority-dot"></span>
                    {p}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="submit-btn" id="add-task-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Add Task
          </button>
        </form>
      </section>

      {/* Filter Tabs & Task List Dashboard */}
      <section className="dashboard-main">
        {/* Filters */}
        <div className="filter-tabs">
          <button 
            type="button"
            className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => dispatch(setFilter('all'))}
            id="filter-all"
          >
            All
            <span className="filter-badge">{totalCount}</span>
          </button>
          <button 
            type="button"
            className={`filter-btn ${activeFilter === 'pending' ? 'active' : ''}`}
            onClick={() => dispatch(setFilter('pending'))}
            id="filter-pending"
          >
            Pending
            <span className="filter-badge">{pendingCount}</span>
          </button>
          <button 
            type="button"
            className={`filter-btn ${activeFilter === 'done' ? 'active' : ''}`}
            onClick={() => dispatch(setFilter('done'))}
            id="filter-done"
          >
            Completed
            <span className="filter-badge">{completedCount}</span>
          </button>
        </div>

        {/* Task List items with Hydration check */}
        {!isHydrated ? (
          <div className="glass-panel loading-wrapper">
            <div className="spinner"></div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading Workspace...</span>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="glass-panel empty-state">
            <div className="empty-icon">
              {activeFilter === 'done' ? (
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              ) : (
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 12h-6l-2 3h-4l-2-3H2"></path>
                  <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>
                </svg>
              )}
            </div>
            <h3 className="empty-title">
              {activeFilter === 'all' && 'Your task board is clear'}
              {activeFilter === 'pending' && 'No pending tasks'}
              {activeFilter === 'done' && 'No completed tasks yet'}
            </h3>
            <p className="empty-description">
              {activeFilter === 'all' && 'Enjoy your day, or create a new task to get started.'}
              {activeFilter === 'pending' && 'Great job! You have finished all your assignments.'}
              {activeFilter === 'done' && 'Tasks you mark as completed will appear here.'}
            </p>
          </div>
        ) : (
          <ul className="task-list">
            {filteredTasks.map((task) => (
              <li 
                key={task.id} 
                className={`task-item ${task.completed ? 'completed' : ''}`}
              >
                <div className="task-left">
                  <label className="checkbox-container">
                    <input 
                      type="checkbox" 
                      checked={task.completed} 
                      onChange={() => dispatch(toggleDone(task.id))}
                    />
                    <span className="checkbox-custom"></span>
                  </label>
                  <span className="task-title">{task.title}</span>
                </div>
                <div className="task-right">
                  <span className={`priority-badge ${task.priority.toLowerCase()}`}>
                    {task.priority}
                  </span>
                  <button 
                    type="button" 
                    className="delete-btn"
                    onClick={() => dispatch(deleteTask(task.id))}
                    title="Delete Task"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      <line x1="10" y1="11" x2="10" y2="17"></line>
                      <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
