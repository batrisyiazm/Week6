
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

import {
  fetchTasks,
  createTask,
  toggleTask,
  deleteTask,
  subscribeToTasks,
} from '../services/tasks';

export default function Tasks() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  const loadTasks = useCallback(async () => {
    try {
      const data = await fetchTasks();
      setTasks(data);
      setError('');
    } catch (err) {
      console.error('Fetch tasks error:', err);
      setError('Unable to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    loadTasks();

    const channel = subscribeToTasks(user.id, loadTasks);

    return () => {
      channel.unsubscribe();
    };
  }, [user?.id, loadTasks]);

  const handleAddTask = async (e) => {
    e.preventDefault();

    const title = newTask.trim();
    if (!title) return;

    setAdding(true);
    setError('');

    try {
      await createTask(title);
      setNewTask('');
      await loadTasks();
    } catch (err) {
      console.error('Add task error:', err);
      setError(err.message || 'Unable to create task.');
    } finally {
      setAdding(false);
    }
  };

  const handleToggle = async (task) => {
    setError('');

    try {
      await toggleTask(task.id, !task.is_completed);
      await loadTasks();
    } catch (err) {
      console.error('Toggle task error:', err);
      setError(err.message || 'Unable to update task.');
    }
  };

  const handleDelete = async (taskId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    );

    if (!confirmed) return;

    setError('');

    try {
      await deleteTask(taskId);
      await loadTasks();
    } catch (err) {
      console.error('Delete task error:', err);
      setError(err.message || 'Unable to delete task.');
    }
  };

  const handleLogout = async () => {
    const { error } = await logout();

    if (error) {
      setError(error.message);
      return;
    }

    navigate('/login');
  };

  const filteredTasks = useMemo(() => {
    if (filter === 'Pending') {
      return tasks.filter((task) => !task.is_completed);
    }

    if (filter === 'Completed') {
      return tasks.filter((task) => task.is_completed);
    }

    return tasks;
  }, [tasks, filter]);

  const completedTasks = tasks.filter(
    (task) => task.is_completed
  ).length;

  return (
    <div className="taskflow-layout">
      <aside className="taskflow-sidebar">
        <div className="sidebar-brand">
          TASK<span>FLOW</span>
        </div>

        <p className="sidebar-label">MENU</p>

        <button
          className="sidebar-link"
          onClick={() => navigate('/dashboard')}
        >
          <span>▦</span> Dashboard
        </button>

        <button
          className="sidebar-link active"
          onClick={() => navigate('/tasks')}
        >
          <span>☑</span> Tasks
        </button>

        <button
          className="sidebar-link"
          onClick={() => navigate('/profile')}
        >
          <span>👤</span> Profile
        </button>

        <p className="sidebar-label sidebar-bottom-label">
          ACCOUNT
        </p>

        <div className="sidebar-user">
          <div className="user-avatar">
            {user?.email?.charAt(0).toUpperCase()}
          </div>

          <div className="sidebar-user-info">
            <strong>My Account</strong>
            <small>{user?.email}</small>
          </div>
        </div>

        <button className="sidebar-logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="taskflow-main">
        <header className="taskflow-topbar">
          <div>
            <h2>My Tasks</h2>
            <p>Organize your daily activities</p>
          </div>

          <div className="topbar-profile">
            <div className="profile-avatar">
              {user?.email?.charAt(0).toUpperCase()}
            </div>
            <span>{user?.email}</span>
          </div>
        </header>

        <section className="taskflow-content">
          <div className="welcome-section">
            <h1>My Tasks 🌷</h1>
            <p>One little step at a time. You've got this!</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon total-icon">▤</div>
              <div>
                <p>All Tasks</p>
                <h2>{loading ? '...' : tasks.length}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon completed-icon">✓</div>
              <div>
                <p>Completed</p>
                <h2>{loading ? '...' : completedTasks}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon pending-icon">⌛</div>
              <div>
                <p>Remaining</p>
                <h2>{loading ? '...' : tasks.length - completedTasks}</h2>
              </div>
            </div>
          </div>

          <section className="tasks-panel">
            <div className="tasks-panel-header">
              <div>
                <h2>Task List ✨</h2>
                <p>Add, manage and track your activities.</p>
              </div>

              <span className="task-count">
                {tasks.length} {tasks.length === 1 ? 'Task' : 'Tasks'}
              </span>
            </div>

            <form className="add-task-form" onSubmit={handleAddTask}>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                maxLength={120}
                required
              />

              <button type="submit" disabled={adding}>
                {adding ? 'Adding...' : '+ Add Task'}
              </button>
            </form>

            {error && (
              <div className="task-error">{error}</div>
            )}

            <div className="task-filters">
              {['All', 'Pending', 'Completed'].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`task-filter ${filter === item ? 'active' : ''}`}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="task-list">
              {loading ? (
                <div className="empty-tasks">
                  Loading your tasks...
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="empty-tasks">
                  <div className="empty-icon">🌸</div>
                  <h3>
                    {tasks.length === 0
                      ? 'No tasks yet'
                      : `No ${filter.toLowerCase()} tasks`}
                  </h3>
                  <p>
                    {tasks.length === 0
                      ? 'Add your first task to get started!'
                      : 'Try selecting another filter.'}
                  </p>
                </div>
              ) : (
                filteredTasks.map((task) => (
                  <div className="task-item" key={task.id}>
                    <label className="task-checkbox-wrapper">
                      <input
                        type="checkbox"
                        checked={task.is_completed}
                        onChange={() => handleToggle(task)}
                      />
                      <span className="custom-checkbox"></span>
                    </label>

                    <div className="task-details">
                      <span
                        className={
                          task.is_completed
                            ? 'task-title completed'
                            : 'task-title'
                        }
                      >
                        {task.title}
                      </span>

                      <small>
                        {new Date(task.created_at).toLocaleDateString()}
                      </small>
                    </div>

                    <span
                      className={
                        task.is_completed
                          ? 'task-status completed-status'
                          : 'task-status pending-status'
                      }
                    >
                      {task.is_completed ? 'Completed' : 'Pending'}
                    </span>

                    <button
                      className="delete-task-btn"
                      onClick={() => handleDelete(task.id)}
                      title="Delete task"
                      aria-label={`Delete ${task.title}`}
                    >
                      🗑
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}
