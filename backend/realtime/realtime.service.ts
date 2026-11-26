import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'node:http';
import type { Response } from 'express';

interface AliveWebSocket extends WebSocket {
  isAlive?: boolean;
}

@Injectable()
export class RealtimeService implements OnModuleDestroy {
  private wss: WebSocketServer | null = null;
  private readonly sseClients = new Set<Response>();
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private sseHeartbeatInterval: NodeJS.Timeout | null = null;

  attachToServer(httpServer: Server) {
    if (this.wss) return;

    this.sseHeartbeatInterval = setInterval(() => {
      for (const client of this.sseClients) {
        try {
          client.write(': keepalive\n\n');
        } catch {
          this.sseClients.delete(client);
        }
      }
    }, 20000);

    this.wss = new WebSocketServer({ server: httpServer });

    this.wss.on('connection', (ws: AliveWebSocket) => {
      ws.isAlive = true;
      ws.on('pong', () => {
        ws.isAlive = true;
      });

      ws.send(
        JSON.stringify({
          type: 'WS_CONNECTED',
          message: 'Conexión WebSocket activa para sincronización de calificaciones en tiempo real.',
          timestamp: Date.now()
        })
      );

      ws.on('message', (data) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.type === 'PING') {
            ws.send(JSON.stringify({ type: 'PONG', timestamp: Date.now() }));
          }
        } catch {
          // ignore malformed messages
        }
      });

      ws.on('error', () => {});
    });

    this.heartbeatInterval = setInterval(() => {
      if (!this.wss) return;
      this.wss.clients.forEach((client) => {
        const ws = client as AliveWebSocket;
        if (ws.isAlive === false) return ws.terminate();
        ws.isAlive = false;
        ws.ping();
      });
    }, 30000);
  }

  addSseClient(res: Response) {
    this.sseClients.add(res);
  }

  removeSseClient(res: Response) {
    this.sseClients.delete(res);
  }

  broadcastEvent(type: string, payload: Record<string, any> = {}) {
    const evt = { type, payload, timestamp: Date.now() };
    const message = `data: ${JSON.stringify(evt)}\n\n`;

    for (const client of this.sseClients) {
      try {
        client.write(message);
      } catch {
        this.sseClients.delete(client);
      }
    }

    if (this.wss && this.wss.clients) {
      const wsPayload = JSON.stringify(evt);
      for (const client of this.wss.clients) {
        if (client.readyState === WebSocket.OPEN) {
          try {
            client.send(wsPayload);
          } catch {
            // ignore send errors
          }
        }
      }
    }
  }

  onModuleDestroy() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    if (this.sseHeartbeatInterval) {
      clearInterval(this.sseHeartbeatInterval);
    }
    if (this.wss) {
      this.wss.close();
    }
  }
}

