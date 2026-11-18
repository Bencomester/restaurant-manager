import React, { useState, useEffect } from 'react';
import { TableMap } from '../../components/customer/TableMap';
import { reservationService } from '../../services/reservationService';
import type {
  RestaurantTable,
  ReservationResponse,
} from '../../types/reservation';
import './ReservationPage.css';

interface ReservationPageProps {
  /** Visszatérés a főoldalra */
  onNavigateHome: () => void;
}

export const ReservationPage: React.FC<ReservationPageProps> = ({
  onNavigateHome,
}) => {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);

  // Foglalás állapota
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedReservation, setConfirmedReservation] =
    useState<ReservationResponse | null>(null);

  // Asztalok aktuális állapotának betöltése
  useEffect(() => {
    let isMounted = true;
    reservationService.getTables().then((data) => {
      if (!isMounted) return;
      setTables(data);
      setSelectedTable((prev) => {
        if (!prev) return null;
        const current = data.find((t) => t.id === prev.id);
        return current && current.isAvailable ? prev : null;
      });
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectTable = (table: RestaurantTable) => {
    setSelectedTable(table);
  };

  const handleConfirmReservation = async () => {
    if (!selectedTable) return;

    setIsSubmitting(true);
    try {
      const response = await reservationService.createReservation({
        tableId: selectedTable.id,
      });
      setConfirmedReservation(response);
    } catch (err) {
      console.error('Hiba a foglalás beküldésekor:', err);
      alert('Nem sikerült rögzíteni a foglalást. Kérjük próbálja újra!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="reservation-page">
      {/* 1. Hero Címsor Szekció és Kenyérmorzsa */}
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
            Kattintson a lefoglalni kívánt szabad asztalra az alaprajzon! A foglalás a fizetésig érvényes marad.
          </p>
        </div>
      </section>

      {/* 2. Fő tartalom */}
      <main className="reservation-main">
        {confirmedReservation ? (
          /* Sikeres foglalás visszaigazoló nézet */
          <div className="reservation-success-card">
            <div className="success-icon">✓</div>
            <h2 className="success-title">Sikeres asztalfoglalás!</h2>
            <p className="success-desc">
              Köszönjük! Az asztalt sikeresen lefoglaltuk, és a számla kifizetéséig fenntartjuk az Ön számára.
            </p>

            <div className="success-details-box">
              <div className="success-details-row">
                <span>Foglalási kód:</span>
                <strong>{confirmedReservation.reservationId}</strong>
              </div>
              <div className="success-details-row">
                <span>Lefoglalt asztal:</span>
                <strong>{confirmedReservation.tableNumber}. asztal</strong>
              </div>
              <div className="success-details-row">
                <span>Állapot:</span>
                <strong>Fizetésig fenntartva</strong>
              </div>
            </div>

            <button
              type="button"
              className="btn-confirm-reservation"
              onClick={onNavigateHome}
            >
              Vissza a főoldalra
            </button>
          </div>
        ) : (
          <div className="reservation-container-centered">
            {/* Interaktív alaptervrajz (mozi-stílusú térkép) */}
            <TableMap
              tables={tables}
              selectedTableId={selectedTable ? selectedTable.id : null}
              onSelectTable={handleSelectTable}
            />

            {/* Alsó foglalási állapotsáv és megerősítő gomb */}
            <div className="reservation-action-bar">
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
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ReservationPage;
