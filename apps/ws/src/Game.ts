import WebSocket, { WebSocketServer } from "ws";

export class Game {
  private playerX: WebSocket;
  private playerO: WebSocket;
  private board: ("X" | "O" | null)[][];
  private turn: WebSocket;
  private moves: string[];
  private startTime: Date;
  private winner: WebSocket | "draw" | null;
  private playerXTime: NodeJS.Timeout | null;
  private playerOTime: NodeJS.Timeout | null;

  constructor(player1: WebSocket, player2: WebSocket) {
    this.playerX = player1;
    this.playerO = player2;
    this.turn = this.playerX;
    this.winner = null;
    this.board = [
      [null, null, null],
      [null, null, null],
      [null, null, null],
    ];
    this.moves = [];
    this.playerOTime = null;
    this.playerXTime = null;
    this.startTime = new Date();
  }
  makeMove(socket: WebSocket, move: string) {
    // check if game is over
    if (this.winner !== null) {
      throw new Error("Invalid move Game is Over");
    }
    // validate the user move
    if (this.turn === socket) {
      const [row, col] = this.ParseMove(move);
      if (this.board[row][col] !== null) throw new Error("Ivalid Move");
      const symbol = this.getPlayerSymbol(socket);
      this.board[row][col] = symbol;
      // push moves to the
      this.moves.push(move);

      const winner = this.checkWin();
      if (winner) {
        if (winner == "draw") {
          this.winner = "draw";
        } else {
          this.winner = socket;
        }
      } else {
        this.turn = this.getOpponent(socket);
      }
    }
  }

  private clearTurnTimer(socket: WebSocket) {
    if (socket === this.playerO) {
      if (this.playerOTime) {
        this.playerXTime = setTimeout(() => {
          this.winner = this.playerO;
        }, 30000);
      }
    } else {
      if (this.playerXTime) {
        clearTimeout(this.playerXTime);
        this.playerOTime = setTimeout(() => {
          this.winner = this.playerX;
        }, 30000);
      }
    }
  }

  getplayes() {
    return [this.playerO, this.playerX];
  }
  getBoard() {
    return this.board;
  }


  private checkWin(): "X" | "O" | "draw" | null {
    const lines: [number, number][][] = [
      // rows
      [
        [0, 0],
        [0, 1],
        [0, 2],
      ],
      [
        [1, 0],
        [1, 1],
        [1, 2],
      ],
      [
        [2, 0],
        [2, 1],
        [2, 2],
      ],
      // cols
      [
        [0, 0],
        [1, 0],
        [2, 0],
      ],
      [
        [0, 1],
        [1, 1],
        [2, 1],
      ],
      [
        [0, 2],
        [1, 2],
        [2, 2],
      ],
      // diags
      [
        [0, 0],
        [1, 1],
        [2, 2],
      ],
      [
        [0, 2],
        [1, 1],
        [2, 0],
      ],
    ];

    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      const v1 = this.board[a[0]][a[1]];
      const v2 = this.board[b[0]][b[1]];
      const v3 = this.board[c[0]][c[1]];
      if (v1 && v1 === v2 && v2 === v3) {
        return v1;
      }
      if (v1 !== null && v2 !== null && v3 !== null) {
        return "draw";
      }
    }
    return null;
  }

  getPlayerSymbol(socket: WebSocket): "O" | "X" {
    if (socket === this.playerO) {
      return "O";
    } else {
      return "X";
    }
  }
  private ParseMove(move: string): [number, number] {
    const index = move.split("-");
    if (index.length !== 2) {
      throw new Error("Invalid Move Format ");
    }
    const r = Number(index[0]);
    const c = Number(index[1]);
    if (r < 0 || r > 2 || c < 0 || c > 2) throw new Error("Out of range");
    return [r, c];
  }

  private getOpponent(socket: WebSocket) {
    if (socket === this.playerO) {
      return this.playerX;
    } else {
      return this.playerO;
    }
  }
}
