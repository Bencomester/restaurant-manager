import React, { useState } from 'react';
import type { UserDto } from '../../types/auth';
import { authService } from '../../services/authService';
import './LoginPage.css';

export interface LoginPageProps {
  onSuccess: (user: UserDto) => void;
  onNavigateRegister: () => void;
  onNavigateHome: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onSuccess,
  onNavigateRegister,
  onNavigateHome,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setErrorMessage('Kérjük, adja meg a felhasználónevét és jelszavát!');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const user = await authService.login({
        username: username.trim(),
        password,
      });
      onSuccess(user);
    } catch (err: unknown) {
      console.error('Bejelentkezési hiba:', err);
      const msg = err instanceof Error ? err.message : 'Sikertelen bejelentkezés.';
      setErrorMessage(msg || 'Helytelen felhasználónév vagy jelszó. Kérjük próbálja újra!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card-container">
        {/* Vissza a főoldalra gomb */}
        <button
          type="button"
          className="auth-back-home-btn"
          onClick={onNavigateHome}
        >
          <span>← Vissza a főoldalra</span>
        </button>

        <div className="auth-card">
          {/* Címsor és jelvény */}
          <div className="auth-card-header">
            <div className="auth-brand-badge" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <span className="auth-card-tag">FLAVORIA VENDÉGFIÓK</span>
            <h1 className="auth-card-title">Bejelentkezés</h1>
            <p className="auth-card-subtitle">
              Jelentkezzen be fiókjába a gyorsabb asztalfoglaláshoz és rendelésleadáshoz.
            </p>
          </div>

          {/* Hibaüzenet banner */}
          {errorMessage && (
            <div className="auth-error-banner" role="alert">
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Bejelentkező űrlap */}
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field-group">
              <label htmlFor="login-username" className="auth-field-label">
                Felhasználónév
              </label>
              <input
                id="login-username"
                type="text"
                className="auth-input-field"
                placeholder="Pl. janos.vendegh"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="auth-field-group">
              <label htmlFor="login-password" className="auth-field-label">
                Jelszó
              </label>
              <input
                id="login-password"
                type="password"
                className="auth-input-field"
                placeholder="Adja meg jelszavát"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn-auth-submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <span>Bejelentkezés folyamatban...</span>
              ) : (
                <>
                  <span>Bejelentkezés</span>
                  <span>→</span>
                </>
              )}
            </button>
          </form>

          {/* Váltás regisztrációra */}
          <div className="auth-card-footer">
            <p className="auth-switch-text">
              Még nem rendelkezik fiókkal?{' '}
              <button
                type="button"
                className="auth-switch-link"
                onClick={onNavigateRegister}
              >
                Regisztráljon most
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
