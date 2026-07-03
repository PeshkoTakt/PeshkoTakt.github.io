const SudokuRenderer = {
  renderBoard(state) {
    const {
      boardEl,
      currentPuzzle,
      initialPuzzle,
      config,
      variant,
      cages,
      whisperCells,
      whisperPaths,
      cellNotes,
      wrongCells
    } = state;

    boardEl.innerHTML = "";
    boardEl.className = "sudoku-board";

    if (variant === "mini") {
      boardEl.classList.add("mini-board");
    }

    boardEl.style.gridTemplateColumns = `repeat(${config.size}, 1fr)`;
    boardEl.style.gridTemplateRows = `repeat(${config.size}, 1fr)`;

    for (let r = 0; r < config.size; r++) {
      for (let c = 0; c < config.size; c++) {
        const cell = document.createElement("div");

        cell.classList.add("cell");
        cell.dataset.row = r;
        cell.dataset.col = c;

        const key = cellKey(r, c);
        const value = currentPuzzle[r][c];

        if (wrongCells.has(key)) {
          cell.classList.add("wrong");
        }

        if (variant === "killer") {
          this.applyKillerCell(cell, r, c, cages);
        }

        if (variant === "whispers") {
          this.applyWhisperCell(cell, r, c, whisperCells);
        }

        if (value !== 0) {
          cell.textContent = value;

          if (initialPuzzle[r][c] !== 0) {
            cell.classList.add("system-generated");
          }
        } else {
          this.renderNotes(cell, r, c, cellNotes, config);
        }

        cell.addEventListener("click", () => {
          SudokuInput.selectCell(cell, state);
        });

        boardEl.appendChild(cell);
      }
    }

    if (variant === "whispers") {
      this.renderWhisperLines(boardEl, whisperPaths, config);
    }
  },

  renderNotes(cell, row, col, cellNotes, config) {
    const index = row * config.size + col;
    const notes = cellNotes[index];

    if (!notes || notes.length === 0) return;

    const notesGrid = document.createElement("div");
    notesGrid.classList.add("notes-grid");

    notesGrid.style.gridTemplateColumns =
      config.size === 6 ? "repeat(3, 1fr)" : "repeat(3, 1fr)";

    notesGrid.style.gridTemplateRows =
      config.size === 6 ? "repeat(2, 1fr)" : "repeat(3, 1fr)";

    for (const digit of config.digits) {
      const noteDigit = document.createElement("div");
      noteDigit.classList.add("note-digit");

      if (notes.includes(digit)) {
        noteDigit.textContent = digit;
      }

      notesGrid.appendChild(noteDigit);
    }

    cell.appendChild(notesGrid);
  },

  applyKillerCell(cell, row, col, cages) {
    const cage = cages.find(cage =>
      cage.cells.some(item => item.row === row && item.col === col)
    );

    if (!cage) return;

    cell.classList.add("killer-cell");

    const firstCell = cage.cells[0];

    if (firstCell.row === row && firstCell.col === col) {
      const sumLabel = document.createElement("span");
      sumLabel.classList.add("killer-sum");
      sumLabel.textContent = cage.sum;
      cell.appendChild(sumLabel);
    }

    const hasTop = cage.cells.some(item => item.row === row - 1 && item.col === col);
    const hasRight = cage.cells.some(item => item.row === row && item.col === col + 1);
    const hasBottom = cage.cells.some(item => item.row === row + 1 && item.col === col);
    const hasLeft = cage.cells.some(item => item.row === row && item.col === col - 1);

    if (!hasTop) cell.classList.add("cage-border-top");
    if (!hasRight) cell.classList.add("cage-border-right");
    if (!hasBottom) cell.classList.add("cage-border-bottom");
    if (!hasLeft) cell.classList.add("cage-border-left");
  },

  applyWhisperCell(cell, row, col, whisperCells) {
    const found = whisperCells.some(item => item.row === row && item.col === col);

    if (found) {
      cell.classList.add("whisper-cell");
    }
  },

  renderWhisperLines(boardEl, whisperPaths, config) {
    if (!whisperPaths || whisperPaths.length === 0) return;

    const boardSize = boardEl.offsetWidth;
    const cellSize = boardSize / config.size;

    whisperPaths.forEach(path => {
      for (let i = 0; i < path.length - 1; i++) {
        const a = path[i];
        const b = path[i + 1];

        const x1 = a.col * cellSize + cellSize / 2;
        const y1 = a.row * cellSize + cellSize / 2;
        const x2 = b.col * cellSize + cellSize / 2;
        const y2 = b.row * cellSize + cellSize / 2;

        const dx = x2 - x1;
        const dy = y2 - y1;

        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;

        const line = document.createElement("div");
        line.classList.add("whisper-line");

        line.style.width = `${length}px`;
        line.style.height = "10px";
        line.style.left = `${x1}px`;
        line.style.top = `${y1 - 5}px`;
        line.style.transformOrigin = "0 50%";
        line.style.transform = `rotate(${angle}deg)`;

        boardEl.appendChild(line);
      }
    });
  },

  getCell(row, col, boardEl) {
    return boardEl.querySelector(
      `.cell[data-row='${row}'][data-col='${col}']`
    );
  },

  updateNumberPad(state) {
    const { currentPuzzle, config, wrongCells } = state;
    const counts = Array(10).fill(0);

    for (let r = 0; r < config.size; r++) {
      for (let c = 0; c < config.size; c++) {
        const key = cellKey(r, c);

        if (!wrongCells.has(key)) {
          counts[currentPuzzle[r][c]]++;
        }
      }
    }

    document.querySelectorAll(".num-btn").forEach(btn => {
      const num = Number(btn.dataset.num);

      if (config.digits.includes(num)) {
        btn.style.display = "block";
        btn.classList.toggle("completed", counts[num] >= config.size);
      } else {
        btn.style.display = "none";
      }
    });
  },

  updateVariantDescription(variant) {
    const box = document.getElementById("variant-description");
    if (!box) return;

    const descriptions = {
      classic:
        "Класическо судоку 9×9. Попълни редовете, колоните и 3×3 квадратите с числата от 1 до 9.",

      mini:
        "Mini Sudoku е по-бърз вариант 6×6. Използват се числата от 1 до 6.",

      killer:
        "Killer Sudoku има допълнителни зони със сбор. Числата в зоната трябва да дават посочената сума.",

      whispers:
        "German Whispers използва зелени линии. Съседни числа по линията трябва да имат разлика поне 5."
    };

    box.textContent = descriptions[variant] || descriptions.classic;
  }
};