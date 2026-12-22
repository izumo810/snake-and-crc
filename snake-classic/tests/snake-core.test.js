const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../src/snake-core.js");

function rngFrom(values) {
  let i = 0;
  return function () {
    const next = values[Math.min(i, values.length - 1)];
    i += 1;
    return next;
  };
}

test("moves one cell each tick", function () {
  let state = core.createInitialState({ cols: 8, rows: 8, rng: rngFrom([0]) });
  const before = state.snake[0];
  state = core.tick(state, rngFrom([0]));
  assert.deepEqual(state.snake[0], { x: before.x + 1, y: before.y });
  assert.equal(state.snake.length, 1);
});

test("grows and increases score when eating", function () {
  const state = {
    cols: 6,
    rows: 6,
    snake: [{ x: 2, y: 2 }, { x: 1, y: 2 }],
    direction: core.DIRECTIONS.RIGHT,
    nextDirection: core.DIRECTIONS.RIGHT,
    food: { x: 3, y: 2 },
    score: 0,
    paused: false,
    gameOver: false
  };

  const next = core.tick(state, rngFrom([0]));
  assert.equal(next.score, 1);
  assert.equal(next.snake.length, 3);
  assert.deepEqual(next.snake[0], { x: 3, y: 2 });
  assert.notDeepEqual(next.food, { x: 3, y: 2 });
});

test("sets game over on wall collision", function () {
  const state = {
    cols: 4,
    rows: 4,
    snake: [{ x: 3, y: 1 }],
    direction: core.DIRECTIONS.RIGHT,
    nextDirection: core.DIRECTIONS.RIGHT,
    food: { x: 0, y: 0 },
    score: 0,
    paused: false,
    gameOver: false
  };

  const next = core.tick(state);
  assert.equal(next.gameOver, true);
});

test("sets game over on self collision", function () {
  const state = {
    cols: 8,
    rows: 8,
    snake: [
      { x: 3, y: 3 },
      { x: 3, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 3 }
    ],
    direction: core.DIRECTIONS.LEFT,
    nextDirection: core.DIRECTIONS.DOWN,
    food: { x: 0, y: 0 },
    score: 0,
    paused: false,
    gameOver: false
  };

  const next = core.tick(state);
  assert.equal(next.gameOver, true);
});

test("food placement avoids occupied cells", function () {
  const occupied = new Set(["0,0", "1,0", "0,1"]);
  const food = core.pickFood(2, 2, occupied, rngFrom([0]));
  assert.deepEqual(food, { x: 1, y: 1 });
});