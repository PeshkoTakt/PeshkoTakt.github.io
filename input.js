const SudokuInput = {
  selectCell(cell, state) {
    document.querySelectorAll(".cell").forEach(item => {
      item.classList.remove("selected", "highlighted", "same-number");
    });

    state.selectedCell = cell;
    cell.classList.add("selected");

    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    const value = state.currentPuzzle[row][col];

    document.querySelectorAll(".cell").forEach(other => {
      const r = Number(other.dataset.row);
      const c = Number(other.dataset.col);

      const sameRow = r === row;
      const sameCol = c === col;

      const sameBox =
        Math.floor(r / state.config.boxRows) === Math.floor(row / state.config.boxRows) &&
        Math.floor(c / state.config.boxCols) === Math.floor(col / state.config.boxCols);

      const sameNumber =
        value !== 0 &&
        state.currentPuzzle[r][c] === value;

      if (sameRow || sameCol || sameBox) {
        other.classList.add("highlighted");
      }

      if (sameNumber) {
        other.classList.add("same-number");
      }
    });

    cell.classList.remove("highlighted", "same-number");
    cell.classList.add("selected");
  },

  handleNumberInput(num, state) {
    if (!state.selectedCell || SudokuTimer.isPaused()) return;
    if (!state.config.digits.includes(num)) return;

    const row = Number(state.selectedCell.dataset.row);
    const col = Number(state.selectedCell.dataset.col);
    const index = row * state.config.size + col;
    const key = cellKey(row, col);

    if (state.initialPuzzle[row][col] !== 0) return;

    if (state.notesMode) {
      this.toggleNote(num, row, col, state);
      return;
    }

    if (state.currentPuzzle[row][col] === num) return;

    state.moveHistory.push({
      row,
      col,
      prevValue: state.currentPuzzle[row][col],
      prevNotes: [...state.cellNotes[index]],
      wasWrong: state.wrongCells.has(key),
      prevMistakes: state.mistakes,
      prevScore: state.score
    });

    state.currentPuzzle[row][col] = num;
    state.cellNotes[index] = [];

    if (state.solutionBoard[row][col] === num) {
      state.wrongCells.delete(key);

      state.score += 50 + Math.max(10, 100 - SudokuTimer.getSeconds());
      state.scoreEl.textContent = state.score;
    } else {
      state.wrongCells.add(key);

      state.mistakes++;
      state.mistakesEl.textContent = `${state.mistakes}/3`;

      if (state.mistakes >= 3) {
        setTimeout(() => {
          alert("Играта свърши! Направихте 3 грешки.");
          SudokuGame.initGame();
        }, 100);

        return;
      }
    }

    SudokuVariants.validateVariantRules(state);

    SudokuRenderer.renderBoard(state);
    SudokuRenderer.updateNumberPad(state);

    const newCell = SudokuRenderer.getCell(row, col, state.boardEl);
    if (newCell) this.selectCell(newCell, state);

    SudokuGame.checkWinCondition();
  },

  toggleNote(num, row, col, state) {
    const index = row * state.config.size + col;

    if (state.cellNotes[index].includes(num)) {
      state.cellNotes[index] = state.cellNotes[index].filter(x => x !== num);
    } else {
      state.cellNotes[index].push(num);
      state.cellNotes[index].sort((a, b) => a - b);
    }

    SudokuRenderer.renderBoard(state);

    const cell = SudokuRenderer.getCell(row, col, state.boardEl);
    if (cell) this.selectCell(cell, state);
  },

  eraseSelected(state) {
    if (!state.selectedCell || SudokuTimer.isPaused()) return;

    const row = Number(state.selectedCell.dataset.row);
    const col = Number(state.selectedCell.dataset.col);
    const index = row * state.config.size + col;
    const key = cellKey(row, col);

    if (state.initialPuzzle[row][col] !== 0) return;

    state.moveHistory.push({
      row,
      col,
      prevValue: state.currentPuzzle[row][col],
      prevNotes: [...state.cellNotes[index]],
      wasWrong: state.wrongCells.has(key),
      prevMistakes: state.mistakes,
      prevScore: state.score
    });

    state.currentPuzzle[row][col] = 0;
    state.cellNotes[index] = [];
    state.wrongCells.delete(key);

    SudokuRenderer.renderBoard(state);
    SudokuRenderer.updateNumberPad(state);

    const cell = SudokuRenderer.getCell(row, col, state.boardEl);
    if (cell) this.selectCell(cell, state);
  },

  undo(state) {
    if (state.moveHistory.length === 0 || SudokuTimer.isPaused()) return;

    const lastMove = state.moveHistory.pop();
    const key = cellKey(lastMove.row, lastMove.col);
    const index = lastMove.row * state.config.size + lastMove.col;

    state.currentPuzzle[lastMove.row][lastMove.col] = lastMove.prevValue;
    state.cellNotes[index] = lastMove.prevNotes || [];
    state.mistakes = lastMove.prevMistakes;
    state.score = lastMove.prevScore;

    if (lastMove.wasWrong) {
      state.wrongCells.add(key);
    } else {
      state.wrongCells.delete(key);
    }

    state.mistakesEl.textContent = `${state.mistakes}/3`;
    state.scoreEl.textContent = state.score;

    SudokuRenderer.renderBoard(state);
    SudokuRenderer.updateNumberPad(state);

    const cell = SudokuRenderer.getCell(lastMove.row, lastMove.col, state.boardEl);
    if (cell) this.selectCell(cell, state);
  },

  toggleNotes(state) {
    state.notesMode = !state.notesMode;

    state.notesBtn.classList.toggle("active", state.notesMode);
    state.notesBtn.querySelector(".badge-status").textContent =
      state.notesMode ? "ON" : "OFF";
  },

  useHint(state) {
    if (state.hintsLeft <= 0 || !state.selectedCell || SudokuTimer.isPaused()) return;

    const row = Number(state.selectedCell.dataset.row);
    const col = Number(state.selectedCell.dataset.col);
    const index = row * state.config.size + col;
    const key = cellKey(row, col);

    if (state.initialPuzzle[row][col] !== 0) return;

    state.moveHistory.push({
      row,
      col,
      prevValue: state.currentPuzzle[row][col],
      prevNotes: [...state.cellNotes[index]],
      wasWrong: state.wrongCells.has(key),
      prevMistakes: state.mistakes,
      prevScore: state.score
    });

    state.currentPuzzle[row][col] = state.solutionBoard[row][col];
    state.cellNotes[index] = [];
    state.wrongCells.delete(key);

    state.hintsLeft--;
    state.hintCountEl.textContent = state.hintsLeft;

    SudokuRenderer.renderBoard(state);
    SudokuRenderer.updateNumberPad(state);

    const cell = SudokuRenderer.getCell(row, col, state.boardEl);
    if (cell) this.selectCell(cell, state);

    SudokuGame.checkWinCondition();
  },

  bindControls(state) {
    document.querySelectorAll(".num-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        this.handleNumberInput(Number(btn.dataset.num), state);
      });
    });

    document.getElementById("btn-undo").addEventListener("click", () => {
      this.undo(state);
    });

    document.getElementById("btn-erase").addEventListener("click", () => {
      this.eraseSelected(state);
    });

    document.getElementById("btn-notes").addEventListener("click", () => {
      this.toggleNotes(state);
    });

    document.getElementById("btn-hint").addEventListener("click", () => {
      this.useHint(state);
    });

    document.addEventListener("keydown", event => {
      const num = Number(event.key);

      if (num >= 1 && num <= 9) {
        this.handleNumberInput(num, state);
      }

      if (
        event.key === "Backspace" ||
        event.key === "Delete" ||
        event.key === "0"
      ) {
        this.eraseSelected(state);
      }
    });
  }
};