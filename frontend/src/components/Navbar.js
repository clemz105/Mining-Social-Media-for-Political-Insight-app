// src/components/Navbar.js
import React from 'react';
import { Link } from 'react-router-dom';


const Navbar = () => (
  <>
    <style>
      {`
        /* Base Navbar Styling */
        .navbar {
          background: linear-gradient(135deg, #2c3e50 0%, #1a1a2e 100%) !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          padding: 0.8rem 1rem;
          transition: all 0.3s ease;
        }

        /* Brand/Logo Styling */
        .navbar-brand {
          font-weight: 700;
          font-size: 1.5rem;
          color: #fff !important;
          letter-spacing: 0.5px;
          transition: all 0.3s ease;
          padding: 0.5rem 0;
        }

        .navbar-brand:hover {
          color: #4da6ff !important;
          transform: translateY(-1px);
        }

        /* Nav Items Styling */
        .navbar-nav {
          gap: 0.5rem;
        }

        .nav-link {
          color: rgba(255, 255, 255, 0.85) !important;
          font-weight: 500;
          padding: 0.5rem 1rem !important;
          border-radius: 4px;
          transition: all 0.3s ease;
          position: relative;
          font-size: 1rem;
          text-decoration: none;
        }

        .nav-link:hover, 
        .nav-link:focus {
          color: #fff !important;
          background-color: rgba(255, 255, 255, 0.1);
          transform: translateY(-1px);
        }

        .nav-link::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          width: 0;
          height: 2px;
          background: #4da6ff;
          transition: all 0.3s ease;
        }

        .nav-link:hover::after {
          width: 70%;
          left: 15%;
        }

        /* Active Link Styling */
        .nav-link.active {
          color: #fff !important;
          font-weight: 600;
        }

        .nav-link.active::after {
          width: 70%;
          left: 15%;
        }

        /* Mobile Menu Button */
        .navbar-toggler {
          border: none;
          padding: 0.5rem;
        }

        .navbar-toggler:focus {
          box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.25);
        }

        .navbar-toggler-icon {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3e%3cpath stroke='rgba%28255, 255, 255, 0.85%29' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e");
        }

        /* Mobile Menu Dropdown */
        .collapse.navbar-collapse {
          padding: 1rem 0;
        }

        /* Responsive Adjustments */
        @media (max-width: 991.98px) {
          .navbar-nav {
            gap: 0;
          }
          
          .nav-link {
            padding: 0.75rem 1rem !important;
            margin: 0.15rem 0;
          }
          
          .nav-link::after {
            display: none;
          }
        }
      `}
    </style>

    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
      <Link className="navbar-brand" to="/">Political Insight</Link>
      <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
        <span className="navbar-toggler-icon"></span>
      </button>
      <div className="collapse navbar-collapse" id="navbarNav">
        <ul className="navbar-nav ms-auto">
          <li className="nav-item">
            <Link className="nav-link" to="/">Posts</Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/create">Create Post</Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/sentiment">Sentiments</Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/predict">Predict</Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/chart">Sentiment Chart</Link>
          </li>
        </ul>
      </div>
    </nav>
  </>
);

export default Navbar;