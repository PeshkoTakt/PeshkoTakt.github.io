const SudokuGame = {
  state: {
    currentPuzzle: [],
    initialPuzzle: [],
    solutionBoard: [],

    variant: "classic",
    config: SudokuConfig.classic,

    cages: [],
    whisperCells: [],
    whisperPaths: [],
    variantWarnings: [],

    selectedCell: null,
    notesMode: false,
    cellNotes: [],
    moveHistory: [],
    wrongCells: new Set(),

    score: 0,
    mistakes: 0,
    hintsLeft: 3,

    boardEl: null,
    timerEl: null,
    scoreEl: null,
    mistakesEl: null,
    hintCountEl: null,
    notesBtn: null,
    pauseOverlay: null,
    pauseBtn: null,
    themeToggleBtn: null
  },

  init() {
    this.cacheElements();
    this.bindMainControls();

    SudokuStorage.loadBestScore();
    this.initGame();

    SudokuInput.bindControls(this.state);
  },

  cacheElements() {
    this.state.boardEl = document.getElementById("sudoku-board");
    this.state.timerEl = document.getElementById("timer");
    this.state.scoreEl = document.getElementById("score");
    this.state.mistakesEl = document.getElementById("mistakes");
    this.state.hintCountEl = document.getElementById("hint-count");
    this.state.notesBtn = document.getElementById("btn-notes");
    this.state.pauseOverlay = document.getElementById("pause-overlay");
    this.state.pauseBtn = document.getElementById("btn-pause");
    this.state.themeToggleBtn = document.getElementById("theme-toggle");
  },

  initGame() {
    const difficulty = document.getElementById("difficulty-select").value;
    const variant = document.getElementById("variant-select").value;

    const data = SudokuGenerator.generateNewPuzzle(difficulty, variant);

    this.state.variant = data.variant;
    this.state.config = data.config;
    this.state.currentPuzzle = cloneBoard(data.puzzle);
    this.state.initialPuzzle = cloneBoard(data.puzzle);
    this.state.solutionBoard = cloneBoard(data.solution);

    this.state.cages = data.cages || [];
    this.state.whisperPaths = data.whisperPaths || [];
    this.state.whisperCells = this.state.whisperPaths.flat();
    this.state.variantWarnings = [];

    this.state.selectedCell = null;
    this.state.notesMode = false;
    this.state.cellNotes = Array.from(
      { length: this.state.config.size * this.state.config.size },
      () => []
    );

    this.state.moveHistory = [];
    this.state.wrongCells = new Set();

    this.state.score = 0;
    this.state.mistakes = 0;
    this.state.hintsLeft = 3;

    this.state.scoreEl.textContent = "0";
    this.state.mistakesEl.textContent = "0/3";
    this.state.hintCountEl.textContent = "3";
    this.state.timerEl.textContent = "00:00";

    this.state.notesBtn.classList.remove("active");
    this.state.notesBtn.querySelector(".badge-status").textContent = "OFF";

    this.state.pauseOverlay.classList.add("hidden");
    this.state.pauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';

    SudokuTimer.reset();
    SudokuTimer.start(time => {
      this.state.timerEl.textContent = time;
    });

    SudokuRenderer.renderBoard(this.state);
    SudokuRenderer.updateNumberPad(this.state);
    SudokuRenderer.updateVariantDescription(this.state.variant);

    SudokuStorage.updateStreak();
  },

  bindMainControls() {
    document.getElementById("btn-new-game").addEventListener("click", () => {
      this.initGame();
    });

    document.getElementById("btn-reset").addEventListener("click", () => {
      this.resetCurrentGame();
    });

    document.getElementById("difficulty-select").addEventListener("change", () => {
      this.initGame();
    });

    document.getElementById("variant-select").addEventListener("change", () => {
      this.initGame();
    });

    this.state.pauseBtn.addEventListener("click", () => {
      this.togglePause();
    });

    this.state.pauseOverlay.addEventListener("click", () => {
      this.resumeGame();
    });

    this.state.themeToggleBtn.addEventListener("click", () => {
      this.toggleTheme();
    });

    const modal = document.getElementById("tutorial-modal");
    const tutorialBtn = document.getElementById("btn-tutorial");
    const closeModal = document.querySelector(".close-modal");

    if (tutorialBtn && modal) {
      tutorialBtn.addEventListener("click", () => {
        modal.classList.remove("hidden");
      });
    }

    if (closeModal && modal) {
      closeModal.addEventListener("click", () => {
        modal.classList.add("hidden");
      });
    }

    if (modal) {
      modal.addEventListener("click", event => {
        if (event.target === modal) {
          modal.classList.add("hidden");
        }
      });
    }
  },

  resetCurrentGame() {
    this.state.currentPuzzle = cloneBoard(this.state.initialPuzzle);

    this.state.cellNotes = Array.from(
      { length: this.state.config.size * this.state.config.size },
      () => []
    );

    this.state.moveHistory = [];
    this.state.wrongCells = new Set();
    this.state.selectedCell = null;
    this.state.variantWarnings = [];

    this.state.score = 0;
    this.state.mistakes = 0;
    this.state.hintsLeft = 3;
    this.state.notesMode = false;

    this.state.scoreEl.textContent = "0";
    this.state.mistakesEl.textContent = "0/3";
    this.state.hintCountEl.textContent = "3";
    this.state.timerEl.textContent = "00:00";

    this.state.notesBtn.classList.remove("active");
    this.state.notesBtn.querySelector(".badge-status").textContent = "OFF";

    SudokuTimer.reset();
    SudokuTimer.start(time => {
      this.state.timerEl.textContent = time;
    });

    SudokuRenderer.renderBoard(this.state);
    SudokuRenderer.updateNumberPad(this.state);
  },

  togglePause() {
    if (SudokuTimer.isPaused()) {
      this.resumeGame();
      return;
    }

    SudokuTimer.pause();
    this.state.pauseOverlay.classList.remove("hidden");
    this.state.pauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
  },

  resumeGame() {
    SudokuTimer.resume();
    this.state.pauseOverlay.classList.add("hidden");
    this.state.pauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
  },

  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    document.documentElement.setAttribute("data-theme", newTheme);

    this.state.themeToggleBtn.innerHTML =
      newTheme === "dark"
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
  },

  checkWinCondition() {
    if (this.state.wrongCells.size > 0) return;

    const size = this.state.config.size;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (this.state.currentPuzzle[r][c] !== this.state.solutionBoard[r][c]) {
          return;
        }
      }
    }

    SudokuVariants.validateVariantRules(this.state);

    if (this.state.variantWarnings.length > 0) {
      alert(this.state.variantWarnings[0]);
      return;
    }

    setTimeout(() => {
      alert(
        `Поздравления! Спечелихте ${SudokuConfig[this.state.variant].name} с резултат: ${this.state.score} точки!`
      );

      SudokuStorage.saveBestScore(this.state.score);
      this.initGame();
    }, 120);
  }
};

document.addEventListener("DOMContentLoaded", () => {
  SudokuGame.init();
});