
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  MapPin,
  UserRound,
  LogOut,
  Menu,
  X,
  LocateFixed,
  Pencil,
  Save,
  Bell,
  CheckCheck,
} from "lucide-react";

import { io } from "socket.io-client";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { API } from "../api";

function Navbar() {
  const { cartCount } = useCart();
  const { user, token, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Location states
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [location, setLocation] = useState(
    localStorage.getItem("cravekart-location") || ""
  );
  const [locationInput, setLocationInput] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  // Edit Profile states
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    currentPassword: "",
    newPassword: "",
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch notifications and listen for live updates
  useEffect(() => {
    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    const fetchNotifications = async () => {
      try {
        const response = await fetch(
          `${API}/api/notifications`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.ok && data.success) {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        }
      } catch (error) {
        console.error("Notification fetch error:", error);
      }
    };

    fetchNotifications();

    const socket = io(API, {
      auth: { token },
    });

    socket.on("newNotification", (notification) => {
      setNotifications((prev) =>
        [notification, ...prev].slice(0, 50)
      );
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  // Save manual location
  const saveLocation = () => {
    if (!locationInput.trim()) {
      setLocationError("Please enter your location");
      return;
    }

    const parts = locationInput
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);

    const addressData = {
      street: parts.length > 1 ? parts.slice(0, -1).join(", ") : "",
      city: parts.length > 1 ? parts[parts.length - 1] : parts[0],
      pincode: "",
    };

    localStorage.setItem("cravekart-location", locationInput);
    localStorage.setItem(
      "cravekart-address",
      JSON.stringify(addressData)
    );

    setLocation(locationInput);
    setShowLocationModal(false);
    setLocationInput("");
    setLocationError("");
  };

  // Get current location using GPS
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }

    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );

          const data = await response.json();
          const addressDetails = data.address || {};

          const locationName =
            addressDetails.suburb ||
            addressDetails.neighbourhood ||
            addressDetails.city ||
            addressDetails.town ||
            addressDetails.village ||
            data.display_name;

          const addressData = {
            street: [
              addressDetails.house_number,
              addressDetails.road,
              addressDetails.suburb,
            ]
              .filter(Boolean)
              .join(", "),

            city:
              addressDetails.city ||
              addressDetails.town ||
              addressDetails.village ||
              "",

            pincode: addressDetails.postcode || "",
          };

          if (locationName) {
            localStorage.setItem("cravekart-location", locationName);

            localStorage.setItem(
              "cravekart-address",
              JSON.stringify(addressData)
            );

            setLocation(locationName);
            setShowLocationModal(false);
          } else {
            setLocationError("Unable to find your address");
          }
        } catch (error) {
          setLocationError("Unable to get location. Try manually.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocationError("Location permission denied or unavailable");
        setLocating(false);
      }
    );
  };

  // Open Edit Profile modal
  const openEditProfile = () => {
    setProfileData({
      name: user?.name || "",
      email: user?.email || "",
      currentPassword: "",
      newPassword: "",
    });

    setProfileMessage("");
    setProfileError("");
    setShowProfileMenu(false);
    setShowEditProfile(true);
  };

  // Handle profile update
  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    setProfileLoading(true);
    setProfileMessage("");
    setProfileError("");

    try {
      const response = await fetch(
        `${API}/api/auth/profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(profileData),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Profile update failed");
      }

      updateUser(data.user);
      setProfileMessage("Profile updated successfully!");

      setProfileData((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
      }));
    } catch (error) {
      setProfileError(error.message || "Something went wrong");
    } finally {
      setProfileLoading(false);
    }
  };

  // Mark one notification as read
  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        const response = await fetch(
          `${API}/api/notifications/${notification._id}/read`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to mark as read");
        }

        setNotifications((prev) =>
          prev.map((item) =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );

        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (error) {
        console.error("Mark notification error:", error);
      }
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      const response = await fetch(
        `${API}/api/notifications/read-all`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to mark all as read");
      }

      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Mark all notifications error:", error);
    }
  };

  const handleLogout = () => {
    logout();
    setShowProfileMenu(false);
    setShowNotifications(false);
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar">

        <img
  src="/cravekart-logo.png"
  alt="CraveKart"
  className="brand-logo"
/>
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          Crave<span>Kart</span> 🍔
        </Link>

        {/* Location */}
        <button
          className="navbar-location"
          onClick={() => setShowLocationModal(true)}
          type="button"
        >
          <MapPin size={19} />
          <div>
            <small>Deliver to</small>
            <strong>{location || "Select Location"}</strong>
          </div>
        </button>

        {/* Desktop navigation */}
        <div className={`navbar-links ${mobileMenu ? "active" : ""}`}>
          <Link to="/" onClick={() => setMobileMenu(false)}>
            Home
          </Link>

          <Link
            to="/cart"
            className="navbar-cart"
            onClick={() => setMobileMenu(false)}
          >
            <ShoppingCart size={21} />
            Cart
            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </Link>

          {/* Notification Bell */}
          {user && (
            <div className="notification-wrapper">
              <button
                type="button"
                className="notification-trigger"
                onClick={() => {
  setShowNotifications(!showNotifications);
  setShowProfileMenu(false);
}}
              >
                <Bell size={22} />

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <strong>Notifications</strong>

                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                      >
                        <CheckCheck size={15} />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="notification-list">
                    {notifications.length === 0 ? (
                      <p className="no-notifications">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          type="button"
                          key={notification._id}
                          className={`notification-item ${notification.isRead ? "read" : "unread"
                            }`}
                          onClick={() =>
                            handleNotificationClick(notification)
                          }
                      >
                          <span className="notification-dot"></span>

                          <span className="notification-content">
                            <strong>{notification.title}</strong>
                            <small>{notification.message}</small>
                            <small>
                              {new Date(
                                notification.createdAt
                              ).toLocaleString()}
                            </small>
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Profile */}
          {user ? (
            <div className="profile-wrapper">
              <button
                className="profile-trigger"
                type="button"
                onClick={() => {
  setShowProfileMenu(!showProfileMenu);
  setShowNotifications(false);
}}
              >
                <UserRound size={19} />
                <span>{user.name}</span>
              </button>

              {showProfileMenu && (
                <div className="profile-dropdown">
                  <div className="profile-header">
                    <div className="profile-avatar">
                      <UserRound size={24} />
                    </div>

                    <div>
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </div>
                  </div>

                  <div className="profile-divider"></div>

                  <Link
                    to="/my-orders"
                    className="profile-menu-link"
                    onClick={() => setShowProfileMenu(false)}
                  >
                    <ShoppingCart size={17} />
                    My Orders
                  </Link>

                  <button
                    className="profile-edit-btn"
                    type="button"
                    onClick={openEditProfile}
                  >
                    <Pencil size={17} />
                    Edit Profile
                  </button>

                  <div className="profile-divider"></div>

                  <button
                    className="profile-logout"
                    type="button"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="navbar-login">
              Login
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="mobile-menu-btn"
          type="button"
          onClick={() => setMobileMenu(!mobileMenu)}
        >
          {mobileMenu ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {/* LOCATION MODAL */}
      {showLocationModal && (
        <div
          className="location-modal-overlay"
          onClick={() => setShowLocationModal(false)}
        >
          <div
            className="location-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowLocationModal(false)}
              type="button"
            >
              <X />
            </button>

            <h2>Select Your Location</h2>
            <p>Choose where you want your food delivered.</p>

            <button
              className="current-location-btn"
              onClick={getCurrentLocation}
              disabled={locating}
              type="button"
            >
              <LocateFixed size={18} />
              {locating ? "Getting Location..." : "Use Current Location"}
            </button>

            <div className="location-or">OR</div>

            <input
              type="text"
              placeholder="Enter your city or area"
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
            />

            {locationError && (
              <p className="location-error">{locationError}</p>
            )}

            <button
              className="save-location-btn"
              onClick={saveLocation}
              type="button"
            >
              Save Location
            </button>
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {showEditProfile && (
        <div
          className="edit-profile-overlay"
          onClick={() => setShowEditProfile(false)}
        >
          <div
            className="edit-profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="edit-profile-close"
              type="button"
              onClick={() => setShowEditProfile(false)}
            >
              <X size={22} />
            </button>

            <div className="edit-profile-heading">
              <div className="edit-profile-icon">
                <UserRound size={25} />
              </div>
              <h2>Edit Profile</h2>
              <p>Update your personal information</p>
            </div>

            <form onSubmit={handleProfileUpdate}>
              <label>Full Name</label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) =>
                  setProfileData({
                    ...profileData,
                    name: e.target.value,
                  })
                }
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                value={profileData.email}
                onChange={(e) =>
                  setProfileData({
                    ...profileData,
                    email: e.target.value,
                  })
                }
                required
              />

              <div className="password-section-title">
                Change Password (Optional)
              </div>

              <label>Current Password</label>
              <input
                type="password"
                placeholder="Enter current password"
                value={profileData.currentPassword}
                onChange={(e) =>
                  setProfileData({
                    ...profileData,
                    currentPassword: e.target.value,
                  })
                }
              />

              <label>New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={profileData.newPassword}
                onChange={(e) =>
                  setProfileData({
                    ...profileData,
                    newPassword: e.target.value,
                  })
                }
              />

              {profileMessage && (
                <p className="profile-success">{profileMessage}</p>
              )}

              {profileError && (
                <p className="profile-error">{profileError}</p>
              )}

              <button
                className="profile-save-btn"
                type="submit"
                disabled={profileLoading}
              >
                <Save size={18} />
                {profileLoading ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
