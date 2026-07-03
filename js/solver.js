const SudokuSolver = {
  isValid(board, row, col, num, config) {
    const size = config.size;

    for (let i = 0; i < size; i++) {
      if (board[row][i] === num) return false;
      if (board[i][col] === num) return false;
    }

    const startRow = row - (row % config.boxRows);
    const startCol = col - (col % config.boxCols);

    for (let r = 0; r < config.boxRows; r++) {
      for (let c = 0; c < config.boxCols; c++) {
        if (board[startRow + r][startCol + c] === num) {
          return false;
        }
      }
    }

    return true;
  },

  solve(board, config) {
    const size = config.size;

    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (board[row][col] === 0) {
          const nums = shuffleArray(config.digits);

          for (const num of nums) {
            if (this.isValid(board, row, col, num, config)) {
              board[row][col] = num;

              if (this.solve(board, config)) return true;

              board[row][col] = 0;
            }
          }

          return false;
        }
      }
    }

    return true;
  }
};