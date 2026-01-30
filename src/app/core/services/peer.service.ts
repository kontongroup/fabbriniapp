import { Injectable } from '@angular/core';
import type { DataConnection, MediaConnection, Peer } from 'peerjs';
import { default as PeerJS } from 'peerjs';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PeerService {
  private peer!: Peer;
  private dataConn: DataConnection | null = null;
  private mediaConn: MediaConnection | null = null;
  private peerId$ = new BehaviorSubject<string>('');
  private messages$ = new BehaviorSubject<{ sender: string, text: string }[]>([]);
  private remoteStream$ = new BehaviorSubject<MediaStream | null>(null);

  constructor() {}

  initialize(roomId: string): void {
    this.peer = new PeerJS(`room-${roomId}-${this.generateId()}`);

    this.peer.on('open', (id: string) => {
      this.peerId$.next(id);
    });

    this.peer.on('error', (err: Error) => {
      console.error('Peer error:', err);
    });

    this.peer.on('connection', (conn: DataConnection) => {
      this.dataConn = conn;
      this.setupDataConnection();
    });

    this.peer.on('call', (call: MediaConnection) => {
      this.mediaConn = call;
    });
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  get peerId(): Observable<string> {
    return this.peerId$.asObservable();
  }

  get messages(): Observable<{ sender: string, text: string }[]> {
    return this.messages$.asObservable();
  }

  get remoteStream(): Observable<MediaStream | null> {
    return this.remoteStream$;
  }

  connectToPeer(peerId: string): void {
    this.dataConn = this.peer.connect(peerId);
    this.setupDataConnection();
  }

  private setupDataConnection(): void {
    if (!this.dataConn) return;

    this.dataConn.on('data', (data: { sender: string, text: string }) => {
      this.messages$.next([...this.messages$.value, data]);
    });
  }

  async startVideoCall(peerId: string): Promise<void> {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    this.mediaConn = this.peer.call(peerId, stream);
    this.setupMediaConnection();
  }

  async answerVideoCall(): Promise<void> {
    if (!this.mediaConn) return;
    
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    this.mediaConn.answer(stream);
    this.setupMediaConnection();
  }

  private setupMediaConnection(): void {
    if (!this.mediaConn) return;

    this.mediaConn.on('stream', (stream: MediaStream) => {
      this.remoteStream$.next(stream);
    });

    this.mediaConn.on('close', () => {
      this.remoteStream$.next(null);
    });
  }

  sendMessage(text: string): void {
    if (this.dataConn?.open) {
      const message = {
        sender: this.peerId$.value,
        text: text
      };
      this.dataConn.send(message);
      this.messages$.next([...this.messages$.value, message]);
    }
  }

  disconnect(): void {
    this.dataConn?.close();
    this.mediaConn?.close();
    this.peer?.destroy();
  }
}