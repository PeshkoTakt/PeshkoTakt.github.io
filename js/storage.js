const SudokuStorage = {
  updateStreak() {
    const today = new Date().toDateString();
    const lastPlayed = localStorage.getItem("lastPlayedDate");

    let streak = Number(localStorage.getItem("sudokuStreak") || "0");

    if (lastPlayed !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();

      streak = lastPlayed === yesterday ? streak + 1 : 1;

      localStorage.setItem("sudokuStreak", String(streak));
      localStorage.setItem("lastPlayedDate", today);
    }

    const streakEl = document.getElementById("streak-count");

    if (streakEl) {
      streakEl.textContent = String(streak || 1);
    }
  },

  loadBestScore() {
    const bestScoreEl = document.getElementById("best-score");

    if (bestScoreEl) {
      bestScoreEl.textContent = localStorage.getItem("sudokuBestScore") || "0";
    }
  },

  saveBestScore(score) {
    const best = Number(localStorage.getItem("sudokuBestScore") || "0");

    if (score > best) {
      localStorage.setItem("sudokuBestScore", String(score));

      const bestScoreEl = document.getElementById("best-score");

      if (bestScoreEl) {
        bestScoreEl.textContent = String(score);
      }
    }
  }
};