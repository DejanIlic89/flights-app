import { Link, useNavigate } from "react-router-dom";
import { useAuthContext } from "../../context/useAuthContext";
import styles from "./AppNavigation.module.css";

function AppNavigation() {
  const { isAuthenticated, logout, user } = useAuthContext();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className={styles.appNavigation}>
      <div className={styles.content}>
        <div className={styles.leftGroup}>
          <div className={styles.logo}>Perk⁺</div>

          <div className={styles.links}>
            <Link to="/flights">Flights</Link>
            <Link to="/bookings">My Bookings</Link>
          </div>
        </div>

        <div className={styles.rightGroup}>
          <p className={styles.user}>{user?.email}</p>

          <button type="button" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}

export default AppNavigation;
