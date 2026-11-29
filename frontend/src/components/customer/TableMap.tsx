import React from 'react';
import type { RestaurantTable } from '../../types/reservation';
import './TableMap.css';

interface TableMapProps {
  /** Asztalok listája a backendből/service-ből */
  tables: RestaurantTable[];
  /** A felhasználó által éppen kijelölt asztal azonosítója */
  selectedTableId: number | null;
  currentUserId?: number | null;
  canSelect?: boolean;
  onSelectTable: (table: RestaurantTable) => void;
}

interface TablePosition {
  tableNumber: number;
  xPercent: number;
  yPercent: number;
  name: string;
}

/**
 * A generált 1200x896-os ortografikus 3D látványtervhez
 * a képernyőfotó alapján hajszálpontosan középre illesztett 10 asztal koordinátái.
 */
const TABLE_POSITIONS: TablePosition[] = [
  // 1. Oszlop (Bal oldal): 2 fős páros asztalok és 4 fős étkezőasztalok
  { tableNumber: 1, xPercent: 25.0, yPercent: 23.0, name: '2 fős intim asztal' },
  { tableNumber: 2, xPercent: 25.0, yPercent: 37.0, name: '2 fős intim asztal' },
  { tableNumber: 3, xPercent: 25.0, yPercent: 58.0, name: '4 fős étkezőasztal' },
  { tableNumber: 4, xPercent: 25.0, yPercent: 79.5, name: '4 fős étkezőasztal' },

  // 2. Oszlop (Közép): 4 fős kerek asztalok és 6 fős családi asztal
  { tableNumber: 5, xPercent: 50.0, yPercent: 23.5, name: '4 fős kerek étkezőasztal' },
  { tableNumber: 6, xPercent: 50.0, yPercent: 45.0, name: '4 fős kerek étkezőasztal' },
  { tableNumber: 7, xPercent: 50.0, yPercent: 68.0, name: '6 fős családi étkezőasztal' },

  // 3. Oszlop (Jobb oldal): 6 fős prémium asztal és 8 fős nagy bankett asztalok
  { tableNumber: 8, xPercent: 79.0, yPercent: 23.5, name: '6 fős prémium asztal' },
  { tableNumber: 9, xPercent: 79.0, yPercent: 48.5, name: '8 fős nagy családi asztal' },
  { tableNumber: 10, xPercent: 79.0, yPercent: 77.5, name: '8 fős nagy családi asztal' },
];

const MAPPED_NUMBERS = new Set(TABLE_POSITIONS.map((p) => p.tableNumber));

export const TableMap: React.FC<TableMapProps> = ({
                                                    tables,
                                                    selectedTableId,
                                                    currentUserId,
                                                    canSelect = true,
                                                    onSelectTable,
                                                  }) => {
  const extraTables = tables.filter((t) => !MAPPED_NUMBERS.has(t.tableNumber));

  const getStatusClass = (table: RestaurantTable) => {
    const isMine = currentUserId != null && table.userId === currentUserId;
    if (isMine) return 'mine';
    if (!table.isAvailable) return 'occupied';
    if (table.id === selectedTableId) return 'selected';
    return 'available';
  };

  return (
      <div className="table-map-wrapper">
        <div className="floor-plan-header">
          <div className="floor-plan-title-block">
            <h3 className="floor-plan-title">Foglalás</h3>
          </div>

          <div className="table-map-legend">
            <div className="legend-item">
              <span className="legend-dot available"></span>
              <span>Szabad</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot selected"></span>
              <span>Kiválasztva</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot mine"></span>
              <span>Saját asztalom</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot occupied"></span>
              <span>Foglalt</span>
            </div>
          </div>
        </div>

        <div className="floorplan-3d-card">
          <div className="floorplan-3d-stage">
            <img
                src="/images/flavoria_floor_plan.jpg"
                alt="Flavoria Étterem 3D Alaptervrajz"
                className="floorplan-3d-render"
            />

            <div className="stage-landmark entrance-landmark">FŐBEJÁRAT</div>

            {TABLE_POSITIONS.map((pos) => {
              const table = tables.find((t) => t.tableNumber === pos.tableNumber);
              if (!table) return null;

              const statusClass = getStatusClass(table);
              const isSelected = statusClass === 'selected';
              const isMine = statusClass === 'mine';
              const clickable = canSelect && table.isAvailable;

              return (
                  <div
                      key={table.id}
                      className={`table-pin-anchor ${statusClass}`}
                      style={{
                        left: `${pos.xPercent}%`,
                        top: `${pos.yPercent}%`,
                      }}
                  >
                    {(isSelected || isMine) && <div className="table-spotlight-halo" />}

                    <button
                        type="button"
                        className={`table-pin-btn ${statusClass}`}
                        onClick={() => {
                          if (clickable) {
                            onSelectTable(table);
                          }
                        }}
                        disabled={!clickable}
                        title={`${table.tableNumber}. asztal (${table.capacity} fős) – ${pos.name} [${
                            isMine
                                ? 'Saját asztalom'
                                : !table.isAvailable
                                    ? 'Foglalt'
                                    : isSelected
                                        ? 'Kiválasztva'
                                        : 'Szabad'
                        }]`}
                    >
                      <span className="pin-number">{table.tableNumber}</span>
                      <span className="pin-capacity">{table.capacity} fős</span>

                      {isMine && <span className="pin-status-tag active">Saját</span>}
                      {!isMine && !table.isAvailable && <span className="pin-status-tag">Foglalt</span>}
                      {isSelected && <span className="pin-status-tag active">Kiválasztva</span>}
                    </button>
                  </div>
              );
            })}
          </div>
        </div>

        {extraTables.length > 0 && (
            <div className="extra-tables-section">
              <h4 className="extra-tables-title">További asztalok</h4>
              <div className="extra-tables-grid">
                {extraTables.map((table) => {
                  const statusClass = getStatusClass(table);
                  const clickable = canSelect && table.isAvailable;
                  return (
                      <button
                          key={table.id}
                          type="button"
                          className={`extra-table-btn ${statusClass}`}
                          disabled={!clickable}
                          onClick={() => clickable && onSelectTable(table)}
                      >
                        <strong>{table.tableNumber}. asztal</strong>
                        <span>{table.capacity} fős</span>
                        <span>
                    {statusClass === 'mine'
                        ? 'Saját asztalom'
                        : statusClass === 'occupied'
                            ? 'Foglalt'
                            : statusClass === 'selected'
                                ? 'Kiválasztva'
                                : 'Szabad'}
                  </span>
                      </button>
                  );
                })}
              </div>
            </div>
        )}
      </div>
  );
};

export default TableMap;
