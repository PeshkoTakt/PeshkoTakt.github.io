const SudokuConfig = {
  classic: {
    name: "Класическо Судоку",
    size: 9,
    boxRows: 3,
    boxCols: 3,
    digits: [1, 2, 3, 4, 5, 6, 7, 8, 9]
  },

  mini: {
    name: "Mini Sudoku 6×6",
    size: 6,
    boxRows: 2,
    boxCols: 3,
    digits: [1, 2, 3, 4, 5, 6]
  },

  killer: {
    name: "Killer Sudoku",
    size: 9,
    boxRows: 3,
    boxCols: 3,
    digits: [1, 2, 3, 4, 5, 6, 7, 8, 9]
  },

  whispers: {
    name: "German Whispers",
    size: 9,
    boxRows: 3,
    boxCols: 3,
    digits: [1, 2, 3, 4, 5, 6, 7, 8, 9]
  }
};

function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function cloneBoard(board) {
  return board.map(row => [...row]);
}

function makeEmptyBoard(size) {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

function cellKey(row, col) {
  return `${row}-${col}`;
}