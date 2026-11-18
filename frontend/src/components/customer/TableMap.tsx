import React from 'react';
import type { RestaurantTable } from '../../types/reservation';
import './TableMap.css';

interface TableMapProps {
  /** Asztalok listája a backendből/service-ből */
  tables: RestaurantTable[];
  /** A felhasználó által éppen kijelölt asztal azonosítója */
  selectedTableId: number | null;
  /** Asztal kijelölésének eseménykezelője */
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

export const TableMap: React.FC<TableMapProps> = ({
  tables,
  selectedTableId,
  onSelectTable,
}) => {
  return (
    <div className="table-map-wrapper">
      {/* 1. Alaprajz Fejléc: Cím és Jelmagyarázat */}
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
            <span className="legend-dot occupied"></span>
            <span>Foglalt</span>
          </div>
        </div>
      </div>

      {/* 2. Pixelpontos 3D Alaptervrajz */}
      <div className="floorplan-3d-card">
        <div className="floorplan-3d-stage">
          {/* Valódi generált 3D felülnézeti látványterv (1200 x 896) */}
          <img
            src="/images/flavoria_floor_plan.jpg"
            alt="Flavoria Étterem 3D Alaptervrajz"
            className="floorplan-3d-render"
          />

          {/* Tájékozódási pont a tervrajzon */}
          <div className="stage-landmark entrance-landmark">
            FŐBEJÁRAT
          </div>

          {/* Pixelpontosan illesztett asztalgombok közvetlenül a bútorokon */}
          {TABLE_POSITIONS.map((pos) => {
            const table = tables.find((t) => t.tableNumber === pos.tableNumber);
            if (!table) return null;

            const isSelected = table.id === selectedTableId;
            const isAvailable = table.isAvailable;

            let statusClass = 'available';
            if (!isAvailable) {
              statusClass = 'occupied';
            } else if (isSelected) {
              statusClass = 'selected';
            }

            return (
              <div
                key={table.id}
                className={`table-pin-anchor ${statusClass}`}
                style={{
                  left: `${pos.xPercent}%`,
                  top: `${pos.yPercent}%`,
                }}
              >
                {/* Meleg fényudvar a 3D asztal körül kiválasztáskor */}
                {isSelected && <div className="table-spotlight-halo" />}

                <button
                  type="button"
                  className={`table-pin-btn ${statusClass}`}
                  onClick={() => {
                    if (isAvailable) {
                      onSelectTable(table);
                    }
                  }}
                  disabled={!isAvailable}
                  title={`${table.tableNumber}. asztal (${table.capacity} fős) – ${pos.name} [${
                    !isAvailable ? 'Foglalt' : isSelected ? 'Kiválasztva' : 'Szabad'
                  }]`}
                >
                  <span className="pin-number">{table.tableNumber}</span>
                  <span className="pin-capacity">{table.capacity} fős</span>

                  {!isAvailable && <span className="pin-status-tag">Foglalt</span>}
                  {isSelected && <span className="pin-status-tag active">Kiválasztva</span>}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TableMap;
