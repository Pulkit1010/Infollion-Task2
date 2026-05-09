import { useState } from 'react';
import { evaluate } from 'mathjs';
import './App.css';

const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function App() {
  const [gridData, setGridData] = useState({});
  const [editingCell, setEditingCell] = useState(null);

  
  const evaluateCell = (id, input, visited = new Set()) => {
    if (!input || !input.startsWith('=')) return input;

    // Detect Circular References
    if (visited.has(id)) return "#CIRCULAR";
    visited.add(id);

    try {
      let formula = input.slice(1).toUpperCase();
      const cellRefRegex = /[A-J][1-9][0]?/g;

      const readyToSolve = formula.replace(cellRefRegex, (match) => {
        const targetRawValue = gridData[match] || "0";
        return evaluateCell(match, targetRawValue, new Set(visited));
      });

      
      if (readyToSolve.includes("#CIRCULAR")) return "#CIRCULAR";
      if (readyToSolve.includes("#ERROR")) return "#ERROR";

      return evaluate(readyToSolve);
    } catch (err) {
      return "#ERROR";
    }
  };

  // Keyboard Navigation: Excel-style dual mode
  const handleKeyDown = (e, colIndex, rowIndex) => {
    const { selectionStart, value } = e.target;
    let nextColIndex = colIndex;
    let nextRowIndex = rowIndex;

    if (e.key === 'Enter') {
      e.preventDefault();
      // Move Row-wise: Next column, or start of next row
      if (colIndex < COLS.length - 1) {
        nextColIndex = colIndex + 1;
      } else if (rowIndex < 10) {
        nextColIndex = 0;
        nextRowIndex = rowIndex + 1;
      }
    } else if (e.key === 'ArrowRight') {
      // Move to next cell only if cursor is at the end of text
      if (selectionStart === value.length) {
        if (colIndex < COLS.length - 1) nextColIndex = colIndex + 1;
      }
    } else if (e.key === 'ArrowLeft') {
      // Move to previous cell only if cursor is at the start of text
      if (selectionStart === 0) {
        if (colIndex > 0) nextColIndex = colIndex - 1;
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (rowIndex < 10) nextRowIndex = rowIndex + 1;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (rowIndex > 1) nextRowIndex = rowIndex - 1;
    }

    // Apply Focus Shift
    if (nextColIndex !== colIndex || nextRowIndex !== rowIndex) {
      const nextId = `${COLS[nextColIndex]}${nextRowIndex}`;
      const nextEl = document.querySelector(`input[data-id="${nextId}"]`);
      if (nextEl) nextEl.focus();
    }
  };

  return (
    <div className="app-container">
      <h2>Spreadsheet Engine</h2>
      <div className="grid-container">
        {/* Top-left corner spacer */}
        <div className="header"></div>
        
        {/* Column Headers A-J */}
        {COLS.map(c => <div key={c} className="header">{c}</div>)}

        {/* Grid Rows */}
        {ROWS.map(r => (
          <div key={`row-${r}`} style={{ display: 'contents' }}>
            {/* Row Label 1-10 */}
            <div className="header">{r}</div>
            
            {/* 10 Cells per Row */}
            {COLS.map((c, colIndex) => {
              const id = `${c}${r}`;
              const isEditing = editingCell === id;
              const result = isEditing ? (gridData[id] || '') : evaluateCell(id, gridData[id]);
              const isError = result === "#ERROR" || result === "#CIRCULAR";

              return (
                <input
                  key={id}
                  data-id={id}
                  className="cell"
                  style={{ color: isError ? 'red' : 'black' }}
                  value={result}
                  onFocus={() => setEditingCell(id)}
                  onBlur={() => setEditingCell(null)}
                  onChange={(e) => setGridData({...gridData, [id]: e.target.value})}
                  onKeyDown={(e) => handleKeyDown(e, colIndex, r)}
                  autoComplete="off"
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;