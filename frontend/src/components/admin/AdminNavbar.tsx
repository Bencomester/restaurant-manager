import React from 'react';
import './AdminNavbar.css';

export const AdminNavbar: React.FC = () => {
    return (
        <nav className="admin-navbar">
            <div className="admin-navbar-brand">Flavoria Admin</div>
            <ul className="admin-navbar-links">
                <li>
                    <a href="/" className="nav-link">Vissza a főoldalra</a>
                </li>
            </ul>
        </nav>
    );
};