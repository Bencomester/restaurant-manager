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

const AVAILABLE_TIMES = ['12:00', '13:30', '18:00', '19:30', '21:00'];

// Mai nap YYYY-MM-DD formátumban
const getTodayString = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

export const ReservationPage: React.FC<ReservationPageProps> = ({
  onNavigateHome,
}) => {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  const [selectedTime, setSelectedTime] = useState<string>('18:00');
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);

  // Foglalás állapota
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedReservation, setConfirmedReservation] =
    useState<ReservationResponse | null>(null);

  // Asztalok betöltése a választott időpontra
  useEffect(() => {
    let isMounted = true;
    reservationService.getTables(selectedDate, selectedTime).then((data) => {
      if (!isMounted) return;
      setTables(data);
      // Ha a korábban kijelölt asztal az új időpontban foglalt, feloldjuk a kijelölést
      setSelectedTable((prev) => {
        if (!prev) return null;
        const currentInNewSlot = data.find((t) => t.id === prev.id);
        return currentInNewSlot && currentInNewSlot.isAvailable ? prev : null;
      });
    });

    return () => {
      isMounted = false;
    };
  }, [selectedDate, selectedTime]);

  const handleSelectTable = (table: RestaurantTable) => {
    setSelectedTable(table);
  };

  const handleConfirmReservation = async () => {
    if (!selectedTable) return;

    setIsSubmitting(true);
    try {
      const response = await reservationService.createReservation({
        tableId: selectedTable.id,
        reservationDate: selectedDate,
        reservationTime: selectedTime,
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
            Válassza ki a kívánt időpontot, és kattintson a lefoglalni kívánt
            asztalra az alaprajzon!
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
              Köszönjük! Az asztalt sikeresen lefoglaltuk az Ön számára.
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
                <span>Dátum és Időpont:</span>
                <strong>
                  {confirmedReservation.reservationDate} –{' '}
                  {confirmedReservation.reservationTime}
                </strong>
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
            {/* Dátum és Idősáv választó vezérlősáv */}
            <div className="datetime-selector-bar">
              <div className="datetime-field">
                <label className="datetime-label">1. Válasszon dátumot</label>
                <input
                  type="date"
                  className="datetime-input"
                  min={getTodayString()}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>

              <div className="datetime-field">
                <label className="datetime-label">2. Válasszon idősávot</label>
                <div className="timeslot-chips">
                  {AVAILABLE_TIMES.map((time) => (
                    <button
                      key={time}
                      type="button"
                      className={`timeslot-btn ${
                        selectedTime === time ? 'active' : ''
                      }`}
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            </div>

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
                    <span className="summary-time">
                      {selectedDate} – {selectedTime}
                    </span>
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
