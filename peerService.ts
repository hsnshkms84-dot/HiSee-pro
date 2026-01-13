
import { Message } from '../types';
import { db } from './db';

declare const Peer: any;

type MessageCallback = (msg: Message, senderId: string) => void;
type ConnectionCallback = (id: string) => void;
type RequestCallback = (data: any) => void; 

class PeerService {
  private peer: any = null;
  private connections: Map<string, any> = new Map();
  private myId: string = '';
  
  private onMessageReceived: MessageCallback | null = null;
  private onRequestReceived: RequestCallback | null = null;
  private onOpenCallback: ConnectionCallback | null = null;

  private reconnectAttempts: number = 0;
  private isReconnecting: boolean = false;
  private messageQueue: Array<{ peerId: string, msg: any, type: 'msg' | 'req' | 'accept' }> = [];

  init(onOpen: ConnectionCallback, onMsg: MessageCallback, onReq?: RequestCallback) {
    this.onOpenCallback = onOpen;
    this.onMessageReceived = onMsg;
    if (onReq) this.onRequestReceived = onReq;
    
    if (this.peer) {
        if (this.peer.disconnected && !this.peer.destroyed) {
            console.log("♻️ Peer disconnected, attempting reconnect...");
            this.peer.reconnect();
        } else if (this.peer.destroyed) {
            console.log("♻️ Peer destroyed, creating new instance...");
            this.peer = null;
        } else {
            return;
        }
    }

    if (this.peer) return;

    const storedId = localStorage.getItem('hisee_my_peer_id');
    if (storedId) {
        this.myId = storedId;
    } else {
        this.myId = 'u-' + Math.floor(100000 + Math.random() * 900000);
        localStorage.setItem('hisee_my_peer_id', this.myId);
    }

    try {
        if (typeof Peer === 'undefined') {
            console.warn("PeerJS library not loaded");
            return onOpen("OFFLINE-MODE");
        }

        this.peer = new Peer(this.myId, {
            debug: 0,
            config: {
                iceServers: [
                    { urls: 'stun:stun.l.google.com:19302' },
                    { urls: 'stun:stun1.l.google.com:19302' },
                    { urls: 'stun:stun2.l.google.com:19302' },
                ],
            },
        });

        this.peer.on('open', (id: string) => {
            console.log('✅ PeerJS Connected. My ID:', id);
            this.reconnectAttempts = 0;
            this.isReconnecting = false;
            localStorage.setItem('hisee_my_peer_id', id);
            this.myId = id;
            if (this.onOpenCallback) this.onOpenCallback(id);
            this.processQueue();
        });

        this.peer.on('connection', (conn: any) => {
            this.handleConnection(conn);
        });
        
        this.peer.on('disconnected', () => {
            console.warn('⚠️ PeerJS Disconnected from server. Attempting reconnect...');
            this.handleDisconnect();
        });

        this.peer.on('error', (err: any) => {
            const errorType = err.type || 'unknown';
            const errorMessage = err.message || '';

            if (errorType === 'peer-unavailable') return; 
            
            if (errorMessage.includes("In a hurry")) {
                return;
            }

            const isNetworkError = 
                ['network', 'server-error', 'socket-error', 'socket-closed', 'webrtc'].includes(errorType) || 
                errorMessage.toLowerCase().includes('lost connection') ||
                errorMessage.toLowerCase().includes('network');

            if (isNetworkError) {
                console.warn(`⚠️ PeerJS Connection Issue (${errorType}): Auto-reconnecting...`);
                this.handleDisconnect();
                return;
            }

            if (errorType === 'unavailable-id') {
                console.warn(`⚠️ Peer ID "${this.myId}" is taken. Generating new ID...`);
                localStorage.removeItem('hisee_my_peer_id');
                this.myId = 'u-' + Math.floor(100000 + Math.random() * 900000);
                localStorage.setItem('hisee_my_peer_id', this.myId);

                if (this.peer) {
                    try { this.peer.destroy(); } catch(e) {}
                    this.peer = null;
                }

                if (this.onOpenCallback && this.onMessageReceived) {
                    setTimeout(() => {
                        this.init(this.onOpenCallback!, this.onMessageReceived!, this.onRequestReceived || undefined);
                    }, 200);
                }
                return;
            }
            console.error("❌ PeerJS Error:", errorType, errorMessage);
        });

    } catch (e) {
        console.error("PeerJS Init Exception:", e);
        onOpen("ERROR-MODE");
    }
  }

  private handleDisconnect() {
      if (this.isReconnecting) return;
      this.isReconnecting = true;
      const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 10000);
      this.reconnectAttempts++;
      
      setTimeout(() => {
          if (this.peer && !this.peer.destroyed) {
              if (this.peer.disconnected) {
                  this.peer.reconnect();
              }
          }
          setTimeout(() => { this.isReconnecting = false; }, 2000);
      }, delay);
  }

  getMyId() {
      return this.myId;
  }

  sendMessage(peerId: string, message: Message) {
    if (this.isPeerUnavailable()) {
        this.queueMessage(peerId, message, 'msg');
        if (this.peer && this.peer.disconnected && !this.peer.destroyed) this.peer.reconnect();
        return;
    }

    const conn = this.connections.get(peerId);
    if (conn && conn.open) {
        try {
            conn.send(message);
        } catch (e) {
            console.warn("Send failed, retrying connection...", e);
            this.connections.delete(peerId);
            this.connectAndSend(peerId, message, 'msg');
        }
    } else {
        this.connectAndSend(peerId, message, 'msg');
    }
  }

  sendFriendRequest(targetId: string, myName: string, myAvatar: string) {
      const payload = { name: myName, avatar: myAvatar };
      if (this.isPeerUnavailable()) {
          this.queueMessage(targetId, payload, 'req');
          if (this.peer && this.peer.disconnected && !this.peer.destroyed) this.peer.reconnect();
          return;
      }
      this.connectAndSend(targetId, payload, 'req');
  }

  acceptFriendRequest(targetId: string, myName: string, myAvatar: string) {
      const payload = { name: myName, avatar: myAvatar };
      if (this.isPeerUnavailable()) {
          this.queueMessage(targetId, payload, 'accept');
          return;
      }
      this.connectAndSend(targetId, payload, 'accept');
  }

  private isPeerUnavailable() {
      return !this.peer || this.peer.disconnected || !this.peer.id || this.peer.destroyed;
  }

  private connectAndSend(peerId: string, data: any, type: 'msg' | 'req' | 'accept') {
      try {
          const conn = this.peer.connect(peerId);
          if (!conn) {
              this.queueMessage(peerId, data, type);
              return;
          }

          this.handleConnection(conn);

          conn.on('open', () => {
              if (type === 'msg') {
                  conn.send(data);
              } else if (type === 'req') {
                  conn.send({
                      type: 'FRIEND_REQUEST',
                      senderId: this.myId,
                      payload: data
                  });
              } else if (type === 'accept') {
                  conn.send({
                      type: 'REQUEST_ACCEPTED',
                      senderId: this.myId,
                      payload: data
                  });
              }
          });

          conn.on('error', (err: any) => {
              console.error(`Connection error to ${peerId}:`, err);
          });

      } catch (e) {
          console.warn("Connect attempt failed (queued):", e);
          this.queueMessage(peerId, data, type);
      }
  }

  private handleConnection(conn: any) {
    conn.on('open', () => {
        this.connections.set(conn.peer, conn);
    });

    conn.on('data', (data: any) => {
        if (data.type === 'FRIEND_REQUEST' || data.type === 'REQUEST_ACCEPTED') {
            if (this.onRequestReceived) this.onRequestReceived(data);
            return;
        }
        if (data.type === 'ping') return;
        db.addMessage(data.senderId, { ...data, senderId: data.senderId });
        if (this.onMessageReceived) this.onMessageReceived(data, data.senderId);
    });
    
    conn.on('close', () => {
        this.connections.delete(conn.peer);
    });

    conn.on('error', (err: any) => console.error("Conn error", err));
  }

  private queueMessage(peerId: string, msg: any, type: 'msg' | 'req' | 'accept') {
      if (this.messageQueue.length > 50) this.messageQueue.shift();
      this.messageQueue.push({ peerId, msg, type });
  }

  private processQueue() {
      if (this.messageQueue.length === 0) return;
      const queue = [...this.messageQueue];
      this.messageQueue = [];
      queue.forEach(item => {
          if (item.type === 'msg') this.sendMessage(item.peerId, item.msg);
          else if (item.type === 'req') this.sendFriendRequest(item.peerId, item.msg.name, item.msg.avatar);
          else if (item.type === 'accept') this.acceptFriendRequest(item.peerId, item.msg.name, item.msg.avatar);
      });
  }
}

export const peerService = new PeerService();
