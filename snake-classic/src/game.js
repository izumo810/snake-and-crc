(function () {
  "use strict";

  var core = window.SnakeCore;
  var boardEl = document.getElementById("board");
  var scoreEl = document.getElementById("score");
  var statusEl = document.getElementById("status");
  var cols = 16;
  var rows = 16;
  var tickMs = 140;
  var cells = [];

  var state = core.createInitialState({ cols: cols, rows: rows });

  function setStatus() {
    if (state.gameOver) {
      statusEl.textContent = "Game over";
      return;
    }
    statusEl.textContent = state.paused ? "Paused" : "Running";
  }

  function buildBoard() {
    boardEl.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
    boardEl.innerHTML = "";
    cells = [];

    for (var y = 0; y < rows; y += 1) {
      for (var x = 0; x < cols; x += 1) {
        var cell = document.createElement("div");
        cell.className = "cell";
        cell.setAttribute("role", "gridcell");
        boardEl.appendChild(cell);
        cells.push(cell);
      }
    }
  }

  function cellAt(x, y) {
    return cells[y * cols + x];
  }

  function clearCells() {
    for (var i = 0; i < cells.length; i += 1) {
      cells[i].className = "cell";
    }
  }

  function render() {
    clearCells();

    if (state.food) {
      cellAt(state.food.x, state.food.y).classList.add("food");
    }

    for (var i = 0; i < state.snake.length; i += 1) {
      var part = state.snake[i];
      var cell = cellAt(part.x, part.y);
      cell.classList.add(i === 0 ? "snake-head" : "snake");
    }

    scoreEl.textContent = String(state.score);
    setStatus();
  }

  function step() {
    state = core.tick(state);
    render();
  }

  function onDirection(direction) {
    state = core.queueDirection(state, direction);
  }

  function onPause() {
    state = core.togglePause(state);
    render();
  }

  function onRestart() {
    state = core.restart(state);
    render();
  }

  document.addEventListener("keydown", function (event) {
    switch (event.key.toLowerCase()) {
      case "arrowup":
      case "w":
        event.preventDefault();
        onDirection(core.DIRECTIONS.UP);
        break;
      case "arrowdown":
      case "s":
        event.preventDefault();
        onDirection(core.DIRECTIONS.DOWN);
        break;
      case "arrowleft":
      case "a":
        event.preventDefault();
        onDirection(core.DIRECTIONS.LEFT);
        break;
      case "arrowright":
      case "d":
        event.preventDefault();
        onDirection(core.DIRECTIONS.RIGHT);
        break;
      case " ":
        event.preventDefault();
        onPause();
        break;
      case "r":
        event.preventDefault();
        onRestart();
        break;
      default:
        break;
    }
  });

  document.getElementById("up").addEventListener("click", function () { onDirection(core.DIRECTIONS.UP); });
  document.getElementById("down").addEventListener("click", function () { onDirection(core.DIRECTIONS.DOWN); });
  document.getElementById("left").addEventListener("click", function () { onDirection(core.DIRECTIONS.LEFT); });
  document.getElementById("right").addEventListener("click", function () { onDirection(core.DIRECTIONS.RIGHT); });
  document.getElementById("pause").addEventListener("click", onPause);
  document.getElementById("restart").addEventListener("click", onRestart);

  buildBoard();
  render();
  setInterval(step, tickMs);
})();