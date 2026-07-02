const SudokuTimer = (() => {
  let timerInterval = null;
  let totalSeconds = 0;
  let paused = false;

  return {
    start(callback) {
      clearInterval(timerInterval);

      timerInterval = setInterval(() => {
        if (!paused) {
          totalSeconds++;
          callback(this.getFormattedTime());
        }
      }, 1000);
    },

    pause() {
      paused = true;
    },

    resume() {
      paused = false;
    },

    isPaused() {
      return paused;
    },

    reset() {
      clearInterval(timerInterval);
      timerInterval = null;
      totalSeconds = 0;
      paused = false;
    },

    getSeconds() {
      return totalSeconds;
    },

    getFormattedTime() {
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;

      return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }
  };
})();