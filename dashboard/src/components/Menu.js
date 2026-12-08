import React, { useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import GeneralContext from "./GeneralContext";
import { LANDING_URL } from "../api";

const Menu = () => {
  const location = useLocation();
  const { user, funds } = useContext(GeneralContext);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const displayName = user?.name || "Trader";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = `${LANDING_URL}/login`;
  };

  const navItems = [
    { label: "Dashboard", path: "/" },
    { label: "Orders", path: "/orders" },
    { label: "Holdings", path: "/holdings" },
    { label: "Positions", path: "/positions" },
    { label: "Funds", path: "/funds" },
    { label: "Apps", path: "/apps" },
  ];

  return (
    <div className="menu-container">
      <Link to="/">
        <img src="/logo.svg" alt="Kite" style={{ width: "36px" }} />
      </Link>
      <div className="menus">
        <ul>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link style={{ textDecoration: "none" }} to={item.path}>
                  <p className={isActive ? "menu selected" : "menu"}>{item.label}</p>
                </Link>
              </li>
            );
          })}
        </ul>
        <hr />
        <div
          className="profile-wrapper"
          style={{ position: "relative" }}
        >
          <div
            className="profile"
            onClick={() => setIsProfileDropdownOpen((o) => !o)}
          >
            <div className="avatar">{initials || "ZU"}</div>
            <p className="username">{displayName.split(" ")[0].toUpperCase()}</p>
          </div>

          {isProfileDropdownOpen && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-header">
                <strong>{displayName}</strong>
                <small>{user?.email || "demo@zerodha.local"}</small>
              </div>
              <div className="profile-dropdown-meta">
                <span>Available Margin</span>
                <strong>
                  ₹{Number(funds?.availableMargin || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </strong>
              </div>
              <a
                href={LANDING_URL}
                className="profile-dropdown-item"
                onClick={() => setIsProfileDropdownOpen(false)}
              >
                Zerodha Home
              </a>
              <Link
                to="/funds"
                className="profile-dropdown-item"
                onClick={() => setIsProfileDropdownOpen(false)}
              >
                Manage Funds
              </Link>
              <button
                type="button"
                className="profile-dropdown-item logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Menu;
