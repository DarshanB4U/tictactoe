import { WebSocket } from "ws";
import { INIT_GAME } from "./messages";

export class GameManager {
  private game: Game[];
  private pendingUser: WebSocket;
  private users: WebSocket[];
  constructor() {
    this.game = [];
  }
  addUser(socket: WebSocket) {
    this.users.push(socket);
  }
  removeUser(socket: WebSocket) {}

  private addHandler(socket: WebSocket) {
    socket.on("message", (data) => {
      const message = JSON.parse(data.toString());
      if (message.type === INIT_GAME) {
        if (this.pendingUser) {
          //start game
        } else {
          this.pendingUser = socket;
        }
      }
    });
  }
}
