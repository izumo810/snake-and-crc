(function (globalScope) {
  "use strict";

  var DIRECTIONS = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 }
  };

  function serialize(point) {
    return point.x + "," + point.y;
  }

  function samePoint(a, b) {
    return a.x === b.x && a.y === b.y;
  }

  function opposite(a, b) {
    return a.x + b.x === 0 && a.y + b.y === 0;
  }

  function pickFood(cols, rows, occupied, rng) {
    var free = [];
    var x;
    var y;

    for (y = 0; y < rows; y += 1) {
      for (x = 0; x < cols; x += 1) {
        var key = x + "," + y;
        if (!occupied.has(key)) {
          free.push({ x: x, y: y });
        }
      }
    }

    if (free.length === 0) {
      return null;
    }

    var value = Math.max(0, Math.min(0.999999, rng()));
    var index = Math.floor(value * free.length);
    return free[index];
  }

  function createInitialState(config) {
    var cols = (config && config.cols) || 16;
    var rows = (config && config.rows) || 16;
    var rng = (config && config.rng) || Math.random;
    var start = {
      x: Math.floor(cols / 2),
      y: Math.floor(rows / 2)
    };
    var snake = [start];
    var occupied = new Set([serialize(start)]);

    return {
      cols: cols,
      rows: rows,
      snake: snake,
      direction: DIRECTIONS.RIGHT,
      nextDirection: DIRECTIONS.RIGHT,
      food: pickFood(cols, rows, occupied, rng),
      score: 0,
      paused: false,
      gameOver: false
    };
  }

  function queueDirection(state, direction) {
    if (state.gameOver) {
      return state;
    }

    if (!direction || opposite(state.direction, direction)) {
      return state;
    }

    return Object.assign({}, state, { nextDirection: direction });
  }

  function togglePause(state) {
    if (state.gameOver) {
      return state;
    }
    return Object.assign({}, state, { paused: !state.paused });
  }

  function restart(state, rng) {
    return createInitialState({ cols: state.cols, rows: state.rows, rng: rng || Math.random });
  }

  function tick(state, rng) {
    var randomFn = rng || Math.random;

    if (state.gameOver || state.paused) {
      return state;
    }

    var direction = state.nextDirection;
    if (opposite(state.direction, direction)) {
      direction = state.direction;
    }

    var head = state.snake[0];
    var nextHead = { x: head.x + direction.x, y: head.y + direction.y };

    if (nextHead.x < 0 || nextHead.y < 0 || nextHead.x >= state.cols || nextHead.y >= state.rows) {
      return Object.assign({}, state, {
        direction: direction,
        gameOver: true
      });
    }

    var willEat = state.food && samePoint(nextHead, state.food);
    var bodyToCheck = willEat ? state.snake : state.snake.slice(0, state.snake.length - 1);
    var i;

    for (i = 0; i < bodyToCheck.length; i += 1) {
      if (samePoint(nextHead, bodyToCheck[i])) {
        return Object.assign({}, state, {
          direction: direction,
          gameOver: true
        });
      }
    }

    var nextSnake = [nextHead].concat(willEat ? state.snake : state.snake.slice(0, state.snake.length - 1));
    var nextScore = state.score + (willEat ? 1 : 0);
    var food = state.food;

    if (willEat) {
      var occupied = new Set(nextSnake.map(serialize));
      food = pickFood(state.cols, state.rows, occupied, randomFn);
    }

    return {
      cols: state.cols,
      rows: state.rows,
      snake: nextSnake,
      direction: direction,
      nextDirection: direction,
      food: food,
      score: nextScore,
      paused: false,
      gameOver: food === null
    };
  }

  var api = {
    DIRECTIONS: DIRECTIONS,
    createInitialState: createInitialState,
    queueDirection: queueDirection,
    togglePause: togglePause,
    restart: restart,
    tick: tick,
    pickFood: pickFood
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  globalScope.SnakeCore = api;
})(typeof window !== "undefined" ? window : globalThis);