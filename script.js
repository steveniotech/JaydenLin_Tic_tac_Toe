let board = [
  ["_", "_", "_"],
  ["_", "_", "_"],
  ["_", "_", "_"],
];
let translator = ["X", "O"];
let Turn = 1;
let Bot = 0;
function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function cloneArray(a) {
  return JSON.parse(JSON.stringify(a));
}
function easyBot() {
  if (isWin()) {
    return;
  }
  let hasUnderscore = false;
  for (x = 0; x < 3; x++) {
    for (y = 0; y < 3; y++) {
      if (board[y][x] == "_") {
        hasUnderscore = true;
      }
    }
  }
  if (!hasUnderscore) {
    return;
  }
  delete hasUnderscore;
  let ticks = 0;
  while (true) {
    ticks += 1;
    if (ticks > 1000) {
      throw new Error("while true loop error");
    }
    let x = getRandomInt(0, 2);
    let y = getRandomInt(0, 2);
    if (board[y][x] == "_") {
      setBoardTo(Turn, x, y);
      Turn = Turn + 1;
      if (Turn >= 3) {
        Turn = 1;
      }
      break;
    }
  }
  return;
}
function getEmptyCells(board) {
  let array = [];
  // format: [[x,y]...]
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      if (board[y][x] == "_") {
        array.push([x, y]);
      }
    }
  }
  return array;
}
function hardBot() {
  let copyBoard = cloneArray(board);
  let bestPlacement = minimax(copyBoard, Turn);
  setBoardTo(Turn, bestPlacement.x, bestPlacement.y);
  Turn += 1;
  if (Turn >= 3) {
    Turn = 1;
  }
  return;
}
function mediumBot() {
  let rng = Math.random() < 0.4;
  if (rng) {
    hardBot()
    return;
  }
  easyBot()
  return;
}
function switchTurn(turn) {
  turn = turn + 1;
  if (turn > 2) {
    turn = 1;
  }
  return turn;
}
class MoveElement {
  constructor(x, y, score) {
    this.x = x;
    this.y = y;
    this.score = score;
  }
  static fromScore(score) {
    this.score = score;
    this.x = null;
    this.y = null;
  }
}
function minimax(board, turn) {
  let availableCells = getEmptyCells(board);
  if (isWinforBoard(board)) {
    switch (isWinforBoard(board)) {
      case "X":
        return new MoveElement(null, null, -10);
      case "O":
        return new MoveElement(null, null, 10);
      case "DRAW!":
        return new MoveElement(null, null, 0);
      default:
        throw new Error("Something wrong happened at switch statement!");
    }
  }
  let states = [];
  availableCells.forEach((v, i) => {
    let x = v[0];
    let y = v[1];
    let board2 = cloneArray(board);
    board2[y][x] = turn;
    states.push(new MoveElement(x, y, minimax(board2, switchTurn(turn)).score));
  });

  if (turn == 1) {
    let bestScore = new MoveElement(null, null, Infinity);
    states.forEach((v, i) => {
      if (v.score < bestScore.score) {
        bestScore = v;
      }
    });
    return bestScore;
  }
  if (turn == 2) {
    let bestScore = new MoveElement(null, null, -Infinity);
    states.forEach((v, i) => {
      if (v.score > bestScore.score) {
        bestScore = v;
      }
    });
    return bestScore;
  }
}
class gameTreeElement {
  constructor(board, moveX, moveY) {
    this.board = board;
    this.move = [moveX, moveY];
    this.children = [];
  }
  score() {}
}
function gameTree(board, Turn) {
  let Tree = [];
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      if (board[y][x] == "_") {
        let copiedTurn = Turn + 1 - 1;
        let copiedBoard = cloneArray(board);
        copiedBoard[y][x] = Turn;
        let gte = new gameTreeElement(copiedBoard, x, y);
        copiedTurn += 1;
        if (copiedTurn >= 3) {
          copiedTurn = 1;
        }
        gte.children = gameTree(copiedBoard, copiedTurn);
        Tree.push(gte);
      }
    }
  }
  return Tree;
}
function findBestMove(board, Turn) {
  let Tree = gameTree(board, Turn);
  let move = [0, 0];
  let bestScore = -9999;
  for (i = 0; i < Tree.length; i++) {
    if (Tree[i].score() > bestScore) {
      move = cloneArray(Tree[i].move);
    }
  }
  return move;
}
// 1 = X, 2 = O
function setBoardTo(n, x, y) {
  console.log(x, y);
  if (board[y][x] == "_") {
    board[y][x] = n;
    return true
  } else {
    document.getElementById("1").innerHTML = "Cannot be changed!";
    return false
  }
}
function isWin() {
  for (let y = 0; y < 3; y++) {
    if (board[y][0] + board[y][1] + board[y][2] == 6) {
      return "O";
    }
    if (board[y][0] + board[y][1] + board[y][2] == 3) {
      return "X";
    }
  }
  for (let x = 0; x < 3; x++) {
    if (board[0][x] + board[1][x] + board[2][x] == 6) {
      return "O";
    }
    if (board[0][x] + board[1][x] + board[2][x] == 3) {
      return "X";
    }
  }
  let case1O = new String(board[0][0]) + board[1][1] + board[2][2] == "222";
  let case1X = new String(board[0][0]) + board[1][1] + board[2][2] == "111";
  let case2O = new String(board[0][2]) + board[1][1] + board[2][0] == "222";
  let case2X = new String(board[0][2]) + board[1][1] + board[2][0] == "111";
  if (case1O || case2O) {
    return "O";
  }
  if (case1X || case2X) {
    return "X";
  }
  let hasUnderscore = false;
  for (x = 0; x < 3; x++) {
    for (y = 0; y < 3; y++) {
      if (board[y][x] == "_") {
        hasUnderscore = true;
      }
    }
  }
  if (!hasUnderscore) {
    return "DRAW!";
  }
  delete hasUnderscore;
  return false;
}
function isWinforBoard(board) {
  for (let y = 0; y < 3; y++) {
    if (board[y][0] + board[y][1] + board[y][2] == 6) {
      return "O";
    }
    if (board[y][0] + board[y][1] + board[y][2] == 3) {
      return "X";
    }
  }
  for (let x = 0; x < 3; x++) {
    if (board[0][x] + board[1][x] + board[2][x] == 6) {
      return "O";
    }
    if (board[0][x] + board[1][x] + board[2][x] == 3) {
      return "X";
    }
  }
  let case1O = new String(board[0][0]) + board[1][1] + board[2][2] == "222";
  let case1X = new String(board[0][0]) + board[1][1] + board[2][2] == "111";
  let case2O = new String(board[0][2]) + board[1][1] + board[2][0] == "222";
  let case2X = new String(board[0][2]) + board[1][1] + board[2][0] == "111";
  if (case1O || case2O) {
    return "O";
  }
  if (case1X || case2X) {
    return "X";
  }
  let hasUnderscore = false;
  for (x = 0; x < 3; x++) {
    for (y = 0; y < 3; y++) {
      if (board[y][x] == "_") {
        hasUnderscore = true;
      }
    }
  }
  if (!hasUnderscore) {
    return "DRAW!";
  }
  delete hasUnderscore;
  return false;
}
let _i = 0;
let won = false;
for (let x = 0; x < 3; x++) {
  for (let y = 0; y < 3; y++) {
    _i++;
    let button = document.getElementById("b" + _i);
    button.addEventListener("click", () => {
      if (!won) {
        if (setBoardTo(Turn, x, y)) {
          Turn = Turn + 1;
          if (Turn >= 3) {
            Turn = 1;
          }
          if (Bot == 2) {
            hardBot();
          } else if (Bot == 1) {
            mediumBot();
          } else if (Bot == 3) {
          } else {
            easyBot()
          }
        };
      } else {
        document.getElementById("1").innerHTML +
          "Someone already won. Click the reset game button!";
      }
    });
  }
}
document.getElementById("b0").addEventListener("click", () => {
  Bot = (Bot + 1)%4
})
document.getElementById("b10").addEventListener("click", () => {
  board = [
    ["_", "_", "_"],
    ["_", "_", "_"],
    ["_", "_", "_"],
  ];
  won = false;
  Turn = 1;
});
let time1 = performance.now();
let maxdt = 0;
delete _i;
setInterval(() => {
  let index = 0;
  if (isWin() && !won && isWin() != "DRAW!") {
    document.getElementById("1").innerHTML = "Winner Winner " + isWin();
    won = true;
  } else if (isWin() == "DRAW!" && !won) {
    document.getElementById("1").innerHTML = "Draw";
    won = true;
  }
  let dt = performance.now() - time1;
  maxdt = Math.max(dt, maxdt);
  document.getElementById("0").innerText =
    "dt: " + dt.toFixed(2) + "ms" + " max: " + maxdt.toFixed(2);
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      index++;
      let button = document.getElementById("b" + index);
      if (board[y][x] != "_") {
        button.innerText = translator[board[y][x] - 1];
      } else {
        button.innerText = "_";
      }
    }
  }
  document.getElementById("2").innerHTML = "Current Difficulty: " + ["Easy","Medium","Hard","PVP"][Bot];
  time1 = performance.now();
}, 1000 / 60);
