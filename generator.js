const SudokuGenerator = {
  generateNewPuzzle(difficulty, variant = "classic") {
    const config = SudokuConfig[variant] || SudokuConfig.classic;

    const board = makeEmptyBoard(config.size);
    SudokuSolver.solve(board, config);

    const solution = cloneBoard(board);
    const puzzle = cloneBoard(board);

    let holes = this.getHoleCount(difficulty, variant);

    while (holes > 0) {
      const r = Math.floor(Math.random() * config.size);
      const c = Math.floor(Math.random() * config.size);

      if (puzzle[r][c] !== 0) {
        puzzle[r][c] = 0;
        holes--;
      }
    }

    return {
      puzzle,
      solution,
      variant,
      config,
      cages: variant === "killer" ? this.generateKillerCages(solution, config) : [],
      whisperPaths: variant === "whispers" ? this.generateWhisperPaths(solution, config) : []
    };
  },

  getHoleCount(difficulty, variant) {
    if (variant === "mini") {
      if (difficulty === "easy") return 14;
      if (difficulty === "medium") return 18;
      return 22;
    }

    if (difficulty === "easy") return 35;
    if (difficulty === "medium") return 45;
    return 55;
  },

  generateKillerCages(solution, config) {
    const visited = Array.from({ length: config.size }, () =>
      Array(config.size).fill(false)
    );

    const cages = [];

    for (let r = 0; r < config.size; r++) {
      for (let c = 0; c < config.size; c++) {
        if (visited[r][c]) continue;

        const cells = [{ row: r, col: c }];
        visited[r][c] = true;

        const targetSize = Math.random() < 0.7 ? 2 : 3;
        let current = { row: r, col: c };

        for (let i = 1; i < targetSize; i++) {
          const neighbors = this.getFreeNeighbors(current.row, current.col, visited, config);

          if (neighbors.length === 0) break;

          const next = neighbors[Math.floor(Math.random() * neighbors.length)];
          visited[next.row][next.col] = true;
          cells.push(next);
          current = next;
        }

        const sum = cells.reduce((total, cell) => {
          return total + solution[cell.row][cell.col];
        }, 0);

        cages.push({
          id: cages.length + 1,
          sum,
          cells
        });
      }
    }

    return cages;
  },

  getFreeNeighbors(row, col, visited, config) {
    const possible = [
      { row: row - 1, col },
      { row: row + 1, col },
      { row, col: col - 1 },
      { row, col: col + 1 }
    ];

    return possible.filter(cell => {
      return (
        cell.row >= 0 &&
        cell.row < config.size &&
        cell.col >= 0 &&
        cell.col < config.size &&
        !visited[cell.row][cell.col]
      );
    });
  },

  generateWhisperPaths(solution, config) {
    const paths = [];
    const used = new Set();

    for (let pathIndex = 0; pathIndex < 3; pathIndex++) {
      let path = [];
      let attempts = 0;

      while (path.length < 5 && attempts < 300) {
        attempts++;

        const r = Math.floor(Math.random() * config.size);
        const c = Math.floor(Math.random() * config.size);
        const key = cellKey(r, c);

        if (used.has(key)) continue;

        if (path.length === 0) {
          path.push({ row: r, col: c });
          used.add(key);
          continue;
        }

        const last = path[path.length - 1];
        const adjacent =
          Math.abs(last.row - r) + Math.abs(last.col - c) === 1;

        if (!adjacent) continue;

        const diff = Math.abs(solution[last.row][last.col] - solution[r][c]);

        if (diff >= 5) {
          path.push({ row: r, col: c });
          used.add(key);
        }
      }

      if (path.length >= 3) {
        paths.push(path);
      }
    }

    return paths;
  }
};