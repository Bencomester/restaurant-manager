import React from "react";
import {NavLink} from 'react-router-dom';
import './AdminNavbar.css';

export const AdminNavbar: React.FC = () => {
    // @ts-ignore
    return (
        <header className="admin-navbar">
            {/* 1. Title resz */}
            <div className="admin-navbar-brand">
                <h2>Étterem Admin</h2>
            </div>

            {/* 2. Navigációs linkek*/}
            <nav className="admin-navbar-nav">
                {/* Étlap kezelő oldal linkje */}
                <NavLink
                    to="/admin"
                    end
                    className={({ isActive })=> (isActive ? 'nav-link active' : 'nav-link')}
                >
                    Étlapkezelés
                </NavLink>

                {/* későbbi funkciók helye (pl. Kategóriák külön vagy Szerepkörök) */}
            </nav>

            {/* 3. Kivezető gomb a vendég nézetre */}
            <div className="admin-navbar-actions">
                <NavLink to="/" className="exit-btn">
                    &larr; Vissza a főoldalra
                </NavLink>
            </div>
        </header>
    );
};