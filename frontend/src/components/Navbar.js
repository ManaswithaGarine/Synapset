import React from "react";
import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <header className="top-nav">
      <div className="brand">AI Learning Brain Simulator</div>
      <nav className="nav-links">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          Dashboard
        </NavLink>
        <NavLink to="/graph" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          Graph
        </NavLink>
        <NavLink
          to="/stress-buster"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          Stress Buster
        </NavLink>
        <NavLink to="/insights" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          Insights
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;
