import React, { useRef, useState } from "react";
import "./Navbar.scss";
import ROUTES from "../../Routes.js";
import { Link, useNavigate } from "react-router-dom";
import useUser from "../../Hooks/useUser.js";
import { userStore } from "../../Helper/userStore.js";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuToggleRef = useRef(null);
  const user = useUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    userStore.logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className={`Nav${isMenuOpen ? " menu-open" : ""}`}>
      <div className="navlogo">
        <i className="bi bi-check2-square"></i>
        <h1>MyTask</h1>
      </div>

      <button
        className="nav-menu-toggle"
        ref={menuToggleRef}
        type="button"
        aria-label={isMenuOpen ? "Закрыть меню" : "Открыть меню"}
        aria-expanded={isMenuOpen}
        aria-controls="main-navigation"
        onClick={() => setIsMenuOpen((open) => !open)}
      >
        <i className={`bi ${isMenuOpen ? "bi-x-lg" : "bi-list"}`} aria-hidden="true"></i>
      </button>

      <nav
        className="Navigation"
        id="main-navigation"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setIsMenuOpen(false);
            menuToggleRef.current?.focus();
          }
        }}
      >
        <ul>
          <li>
            <i className="bi bi-card-checklist"></i>
            <Link to={ROUTES.MYTASK} onClick={() => setIsMenuOpen(false)}>My Task</Link>
          </li>

          <li>
            <i className="bi bi-calendar-date"></i>
            <Link to={ROUTES.TODAY} onClick={() => setIsMenuOpen(false)}>Today</Link>
          </li>

          <li>
            <i className="bi bi-calendar2-month"></i>
            <Link to={ROUTES.CALENDAR} onClick={() => setIsMenuOpen(false)}>Calendar</Link>
          </li>

          <li>
            <i className="bi bi-bar-chart"></i>
            <Link to={ROUTES.STATISTICS} onClick={() => setIsMenuOpen(false)}>Statistics</Link>
          </li>

          <li>
            <i className="bi bi-gear"></i>
            <Link to={ROUTES.SETINGS} onClick={() => setIsMenuOpen(false)}>Settings</Link>
          </li>
        </ul>
      </nav>
      <div className="nav-account mt-6 flex flex-wrap items-center gap-3 px-4">
        {user && <span className="min-w-0 flex-1 break-words text-sm text-slate-300">{user.name}</span>}
        <button
          className="min-h-11 rounded-lg border border-slate-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          type="button"
          onClick={handleLogout}
        >
          Выйти
        </button>
      </div>
    </div>
  );
};

export default Navbar;
