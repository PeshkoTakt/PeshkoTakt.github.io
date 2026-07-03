const SudokuVariants = {
  validateVariantRules(state) {
    state.variantWarnings = [];

    if (state.variant === "killer") {
      this.validateKiller(state);
    }

    if (state.variant === "whispers") {
      this.validateWhispers(state);
    }
  },

  validateKiller(state) {
    for (const cage of state.cages) {
      let sum = 0;
      let filled = true;
      const seen = new Set();

      for (const cell of cage.cells) {
        const value = state.currentPuzzle[cell.row][cell.col];

        if (value === 0) {
          filled = false;
        }

        if (value !== 0) {
          if (seen.has(value)) {
            state.variantWarnings.push("Killer Sudoku: повторено число в зона.");
          }

          seen.add(value);
          sum += value;
        }
      }

      if (filled && sum !== cage.sum) {
        state.variantWarnings.push("Killer Sudoku: грешен сбор в зона.");
      }

      if (!filled && sum > cage.sum) {
        state.variantWarnings.push("Killer Sudoku: сборът в зона е надвишен.");
      }
    }
  },

  validateWhispers(state) {
    for (const path of state.whisperPaths) {
      for (let i = 0; i < path.length - 1; i++) {
        const a = path[i];
        const b = path[i + 1];

        const valueA = state.currentPuzzle[a.row][a.col];
        const valueB = state.currentPuzzle[b.row][b.col];

        if (valueA !== 0 && valueB !== 0) {
          if (Math.abs(valueA - valueB) < 5) {
            state.variantWarnings.push(
              "German Whispers: съседните числа по зелената линия трябва да имат разлика поне 5."
            );
          }
        }
      }
    }
  }
};