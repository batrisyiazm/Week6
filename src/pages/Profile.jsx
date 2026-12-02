
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const { error } = await logout();

    if (error) {
      alert(error.message);
      return;
    }

    navigate('/login');
  };

  return (
    <div className="profile-page">

      <header className="profile-header">
        <h2>TASK<span>FLOW</span></h2>

        <button onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </header>

      <main className="profile-content">

        <div className="profile-heading">
          <h1>My Profile</h1>
          <p>Manage your account information.</p>
        </div>

        <section className="profile-card">

          <div className="profile-avatar-large">
            {user?.email?.charAt(0).toUpperCase()}
          </div>

          <h2>Account Information</h2>

          <div className="profile-info">

            <div className="profile-info-item">
              <label>Email Address</label>
              <p>{user?.email}</p>
            </div>

            <div className="profile-info-item">
              <label>User ID</label>
              <p className="user-id">{user?.id}</p>
            </div>

            <div className="profile-info-item">
              <label>Account Status</label>
              <span className="account-status">
                Active
              </span>
            </div>

          </div>

          <button
            className="profile-logout"
            onClick={handleLogout}
          >
            Logout
          </button>

        </section>

      </main>
    </div>
  );
}
