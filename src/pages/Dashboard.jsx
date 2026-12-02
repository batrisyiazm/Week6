
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { fetchTasks, subscribeToTasks } from '../services/tasks';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const handleLogout = async () => {
    const { error } = await logout();

    if (error) {
      setError(error.message);
      return;
    }

    navigate('/login');
  };

  const completedTasks = tasks.filter(
    (task) => task.is_completed
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  const recentTasks = tasks.slice(0, 3);

  return (
    <div className="taskflow-layout">
      <aside className="taskflow-sidebar">
        <div className="sidebar-brand">
          TASK<span>FLOW</span>
        </div>

        <p className="sidebar-label">MENU</p>

        <button
          className="sidebar-link active"
          onClick={() => navigate('/dashboard')}
        >
          <span>▦</span> Dashboard
        </button>

        <button
          className="sidebar-link"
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
            <h2>Dashboard</h2>
            <p>Your personal productivity overview</p>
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
            <h1>
              Hello, {user?.email?.split('@')[0]}! 👋
            </h1>
            <p>Here's an overview of your productivity today.</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon total-icon">▤</div>
              <div>
                <p>Total Tasks</p>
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
                <p>Pending</p>
                <h2>{loading ? '...' : pendingTasks}</h2>
              </div>
            </div>
          </div>

          <section className="tasks-panel">
            <div className="tasks-panel-header">
              <div>
                <h2>Recent Tasks 🌷</h2>
                <p>A quick look at your latest activities.</p>
              </div>

              <button
                className="task-count"
                onClick={() => navigate('/tasks')}
                style={{ border: 'none', cursor: 'pointer' }}
              >
                View All →
              </button>
            </div>

            {error && (
              <div className="task-error">{error}</div>
            )}

            <div className="task-list">
              {loading ? (
                <div className="empty-tasks">
                  Loading your tasks...
                </div>
              ) : recentTasks.length === 0 ? (
                <div className="empty-tasks">
                  <div className="empty-icon">🌸</div>
                  <h3>No tasks yet</h3>
                  <p>Your tasks will appear here once you add them.</p>
                  <button
                    className="add-task-form-button"
                    onClick={() => navigate('/tasks')}
                  >
                    Create your first task
                  </button>
                </div>
              ) : (
                recentTasks.map((task) => (
                  <div className="task-item" key={task.id}>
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
