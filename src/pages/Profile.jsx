
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Profile() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("Loading profile...");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setMessage("Please login to view your profile.");
          return;
        }

        const response = await fetch(
          "http://localhost:5001/api/auth/me",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile");
        }

        setUser(data.user);
        setMessage("");

      } catch (error) {
        setMessage(error.message);
      }
    };

    fetchProfile();
  }, []);

  return (
    <div className="auth-container">
      <div className="auth-card profile-card">
        <h1>My Profile 👤</h1>

        {user ? (
          <>
            <div className="profile-details">
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
            </div>

            <p className="auth-message">
              Welcome to ShopEase!
            </p>
          </>
        ) : (
          <p className="auth-message">{message}</p>
        )}

        {!user && (
          <Link to="/login" className="profile-login-link">
            Go to Login
          </Link>
        )}
      </div>
    </div>
  );
}

export default Profile;
