import React, { useState } from 'react';
import type { UserDto } from '../../types/auth';
import { authService } from '../../services/authService';
import './LoginPage.css'; // Megosztott autentikációs stílusok

export interface RegisterPageProps {
  onSuccess: (user: UserDto) => void;
  onNavigateLogin: () => void;
  onNavigateHome: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onSuccess,
  onNavigateLogin,
  onNavigateHome,
}) => {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Kliens oldali validáció
    if (!username.trim() || !name.trim() || !email.trim() || !password) {
      setErrorMessage('Kérjük, töltse ki az összes kötelező mezőt!');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('A jelszónak legalább 8 karakter hosszúnak kell lennie!');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('A megadott jelszavak nem egyeznek meg!');
      return;
    }

    setIsLoading(true);

    try {
      const newUser = await authService.register({
        username: username.trim(),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() ? phone.trim() : undefined,
        password,
      });

      onSuccess(newUser);
    } catch (err: unknown) {
      console.error('Regisztrációs hiba:', err);
      const msg = err instanceof Error ? err.message : 'A regisztráció sikertelen volt.';
      setErrorMessage(msg || 'Hiba történt a regisztráció során. Kérjük ellenőrizze az adatokat!');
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
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <line x1="20" y1="8" x2="20" y2="14" />
                <line x1="23" y1="11" x2="17" y2="11" />
              </svg>
            </div>
            <span className="auth-card-tag">FLAVORIA VENDÉGFIÓK</span>
            <h1 className="auth-card-title">Regisztráció</h1>
            <p className="auth-card-subtitle">
              Hozza létre saját vendégfiókját exkluzív fine dining élményekhez.
            </p>
          </div>

          {/* Hibaüzenet banner */}
          {errorMessage && (
            <div className="auth-error-banner" role="alert">
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Regisztrációs űrlap */}
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field-group">
              <label htmlFor="reg-name" className="auth-field-label">
                Teljes név <span className="auth-required-star">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                className="auth-input-field"
                placeholder="Pl. Kovács János"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div className="auth-field-group">
              <label htmlFor="reg-username" className="auth-field-label">
                Felhasználónév <span className="auth-required-star">*</span>
              </label>
              <input
                id="reg-username"
                type="text"
                className="auth-input-field"
                placeholder="Pl. janos.kovacs"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="auth-field-group">
              <label htmlFor="reg-email" className="auth-field-label">
                E-mail cím <span className="auth-required-star">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                className="auth-input-field"
                placeholder="pelda@email.hu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field-group">
              <label htmlFor="reg-phone" className="auth-field-label">
                Telefonszám (opcionális)
              </label>
              <input
                id="reg-phone"
                type="tel"
                className="auth-input-field"
                placeholder="+36 30 123 4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
              />
            </div>

            <div className="auth-field-group">
              <label htmlFor="reg-password" className="auth-field-label">
                Jelszó <span className="auth-required-star">*</span>
              </label>
              <input
                id="reg-password"
                type="password"
                className="auth-input-field"
                placeholder="Legalább 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
              <span className="auth-field-hint">A jelszónak legalább 8 karakterből kell állnia.</span>
            </div>

            <div className="auth-field-group">
              <label htmlFor="reg-confirm-password" className="auth-field-label">
                Jelszó megerősítése <span className="auth-required-star">*</span>
              </label>
              <input
                id="reg-confirm-password"
                type="password"
                className="auth-input-field"
                placeholder="Adja meg újra a jelszót"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <button
              type="submit"
              className="btn-auth-submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <span>Fiók létrehozása folyamatban...</span>
              ) : (
                <>
                  <span>Regisztráció véglegesítése</span>
                  <span>→</span>
                </>
              )}
            </button>
          </form>

          {/* Váltás bejelentkezésre */}
          <div className="auth-card-footer">
            <p className="auth-switch-text">
              Már rendelkezik fiókkal?{' '}
              <button
                type="button"
                className="auth-switch-link"
                onClick={onNavigateLogin}
              >
                Jelentkezzen be itt
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
