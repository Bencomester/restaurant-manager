import React, { useState, useEffect, useCallback } from 'react';
import { TableMap } from '../../components/customer/TableMap';
import { reservationService } from '../../services/reservationService';
import { authService } from '../../services/authService';
import { ApiHttpError } from '../../services/api';
import type { RestaurantTable } from '../../types/reservation';
import type { UserDto } from '../../types/auth';
import './ReservationPage.css';

interface ReservationPageProps {
  currentUser: UserDto | null;
  onUserUpdated: (user: UserDto | null) => void;
  onNavigateHome: () => void;
  onNavigateLogin: () => void;
}

export const ReservationPage: React.FC<ReservationPageProps> = ({
                                                                  currentUser,
                                                                  onUserUpdated,
                                                                  onNavigateHome,
                                                                  onNavigateLogin,
                                                                }) => {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedTable, setConfirmedTable] = useState<RestaurantTable | null>(null);

  const currentUserId = currentUser?.id ?? null;

  const loadTables = useCallback(async () => {
    if (currentUserId === null) {
      setTables([]);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await reservationService.getTables();
      setTables(data);
      setSelectedTable((prev) => {
        if (!prev) return null;
        const current = data.find((t) => t.id === prev.id);
        return current && current.isAvailable ? current : null;
      });
    } catch (err: unknown) {
      if (err instanceof ApiHttpError && err.status === 401) {
        await authService.logout();
        onUserUpdated(null);
        return;
      }
      const msg = err instanceof Error ? err.message : 'Nem sikerült betölteni az asztalokat.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, onUserUpdated]);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  const myTable =
      currentUser != null
          ? tables.find((t) => t.userId === currentUser.id) ?? null
          : null;

  const canReserve =
      currentUser != null &&
      currentUser.role !== 'COOK' &&
      myTable === null;

  const handleConfirmReservation = async () => {
    if (!selectedTable || !canReserve) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const reserved = await reservationService.selectTable(selectedTable.id);
      const refreshedUser = await authService.getCurrentUser();
      onUserUpdated(refreshedUser);
      setConfirmedTable(reserved);
      setSelectedTable(null);
      await loadTables();
    } catch (err: unknown) {
      if (err instanceof ApiHttpError && err.status === 401) {
        await authService.logout();
        onUserUpdated(null);
        return;
      }
      const msg = err instanceof Error ? err.message : 'Nem sikerült rögzíteni a foglalást.';
      setErrorMessage(msg);
      await loadTables();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFreeMyTable = async () => {
    if (!myTable) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await reservationService.freeTable(myTable.id);
      const refreshedUser = await authService.getCurrentUser();
      onUserUpdated(refreshedUser);
      setConfirmedTable(null);
      await loadTables();
    } catch (err: unknown) {
      if (err instanceof ApiHttpError && err.status === 401) {
        await authService.logout();
        onUserUpdated(null);
        return;
      }
      const msg = err instanceof Error ? err.message : 'Nem sikerült felszabadítani az asztalt.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <div className="reservation-page">
        <section className="reservation-hero">
          <div className="reservation-hero-container">
            <nav className="reservation-breadcrumbs">
              <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome();
                  }}
              >
                Főoldal
              </a>
              <span> / </span>
              <span>Asztalfoglalás</span>
            </nav>
            <h1 className="reservation-title">ASZTALFOGLALÁS</h1>
            <p className="reservation-subtitle">
              Kattintson a lefoglalni kívánt szabad asztalra az alaprajzon! A foglalás a rendelés lezárásáig érvényes marad.
            </p>
          </div>
        </section>

        <main className="reservation-main">
          {!currentUser ? (
              <div className="reservation-success-card">
                <h2 className="success-title">Bejelentkezés szükséges</h2>
                <p className="success-desc">
                  Az étterem aktuális asztalfoglaltságának megtekintéséhez és asztal kiválasztásához kérjük, jelentkezzen be fiókjába.
                </p>
                <button
                    type="button"
                    className="btn-confirm-reservation"
                    onClick={onNavigateLogin}
                >
                  Bejelentkezés →
                </button>
              </div>
          ) : confirmedTable ? (
              <div className="reservation-success-card">
                <div className="success-icon">✓</div>
                <h2 className="success-title">Sikeres asztalfoglalás!</h2>
                <p className="success-desc">
                  Az asztalt sikeresen hozzárendeltük a fiókjához. Most már adhat le rendelést az étlapról.
                </p>

                <div className="success-details-box">
                  <div className="success-details-row">
                    <span>Lefoglalt asztal:</span>
                    <strong>{confirmedTable.tableNumber}. asztal ({confirmedTable.capacity} fős)</strong>
                  </div>
                  <div className="success-details-row">
                    <span>Foglaló:</span>
                    <strong>{currentUser.name}</strong>
                  </div>
                  <div className="success-details-row">
                    <span>Állapot:</span>
                    <strong>Rendelés lezárásáig fenntartva</strong>
                  </div>
                </div>

                <div className="reservation-card-actions">
                  <button
                      type="button"
                      className="btn-confirm-reservation"
                      onClick={onNavigateHome}
                  >
                    Tovább az étlaphoz
                  </button>
                  <button
                      type="button"
                      className="btn-secondary-outline"
                      onClick={() => setConfirmedTable(null)}
                  >
                    Vissza az alaprajzhoz
                  </button>
                </div>
              </div>
          ) : (
              <div className="reservation-container-centered">
                {errorMessage && (
                    <div className="reservation-error-banner" role="alert">
                      {errorMessage}
                    </div>
                )}

                {isLoading && tables.length === 0 ? (
                    <div className="reservation-success-card">
                      <p className="success-desc">Asztalok betöltése...</p>
                    </div>
                ) : (
                    <>
                      <TableMap
                          tables={tables}
                          selectedTableId={selectedTable ? selectedTable.id : null}
                          currentUserId={currentUser.id}
                          canSelect={canReserve}
                          onSelectTable={(table) => {
                            setErrorMessage(null);
                            setSelectedTable(table);
                          }}
                      />

                      <div className="reservation-action-bar">
                        {myTable ? (
                            <>
                              <div className="selected-summary">
                                <div>
                                  <span className="summary-label">Jelenlegi asztala:</span>
                                  <strong className="summary-table">
                                    {myTable.tableNumber}. asztal ({myTable.capacity} fős)
                                  </strong>
                                  <span className="summary-time">Aktív foglalás</span>
                                </div>
                              </div>

                              <div className="reservation-card-actions">
                                <button
                                    type="button"
                                    className="btn-confirm-reservation"
                                    onClick={onNavigateHome}
                                >
                                  Rendelés leadása →
                                </button>
                                <button
                                    type="button"
                                    className="btn-free-table"
                                    disabled={isSubmitting}
                                    onClick={handleFreeMyTable}
                                >
                                  {isSubmitting ? 'Felszabadítás...' : 'Asztal felszabadítása'}
                                </button>
                              </div>
                            </>
                        ) : currentUser.role === 'COOK' ? (
                            <span className="summary-placeholder">
                      Szakács szerepkörrel az asztalok állapota csak megtekinthető.
                    </span>
                        ) : (
                            <>
                              <div className="selected-summary">
                                {selectedTable ? (
                                    <div>
                                      <span className="summary-label">Kijelölt asztal:</span>
                                      <strong className="summary-table">
                                        {selectedTable.tableNumber}. asztal ({selectedTable.capacity} fős)
                                      </strong>
                                      <span className="summary-time">Fizetésig lefoglalva</span>
                                    </div>
                                ) : (
                                    <span className="summary-placeholder">
                            Kérjük, kattintson egy szabad asztalra a fenti alaprajzon!
                          </span>
                                )}
                              </div>

                              <button
                                  type="button"
                                  className="btn-confirm-reservation"
                                  disabled={!selectedTable || isSubmitting}
                                  onClick={handleConfirmReservation}
                              >
                                {isSubmitting
                                    ? 'Foglalás rögzítése...'
                                    : selectedTable
                                        ? `${selectedTable.tableNumber}. asztal lefoglalása →`
                                        : 'Válasszon asztalt'}
                              </button>
                            </>
                        )}
                      </div>
                    </>
                )}
              </div>
          )}
        </main>
      </div>
  );
};

export default ReservationPage;