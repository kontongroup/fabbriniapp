import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Peer, { DataConnection, MediaConnection } from 'peerjs';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { EditorModule } from "primeng/editor";
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { MessagesModule } from 'primeng/messages';
import { SidebarModule } from 'primeng/sidebar';
import { TagModule } from "primeng/tag";
import { ToastModule } from "primeng/toast";
import { ToolbarModule } from "primeng/toolbar";
import { AppointmentService } from 'src/app/core/services/appointment.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { AppointmentStatus } from 'src/app/presentation/interfaces/appointment.model';
import { UserType } from 'src/app/presentation/interfaces/user.model';

@Component({
  selector: 'app-video-chat',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    CardModule,
    MessagesModule,
    ToastModule,
    ToolbarModule,
    TagModule,
    FormsModule,
    InputTextareaModule,
    SidebarModule,
    EditorModule,
  ],
  providers: [MessageService],
  templateUrl: './video-chat.component.html',
  styleUrls: ['./video-chat.component.scss']
})
export class VideoChatComponent implements OnInit, OnDestroy {
  @ViewChild('localVideo', { static: true }) localVideo!: ElementRef<HTMLVideoElement>;
  @ViewChild('remoteVideo', { static: true }) remoteVideo!: ElementRef<HTMLVideoElement>;

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private getUserRole = inject(AuthService).getUserRole();
  private authService = inject(AuthService);
  private appoimentsService = inject(AppointmentService);

  roomId!: string;
  peer?: Peer;
  call?: MediaConnection;
  conn?: DataConnection;
  localStream?: MediaStream;
  remoteStream?: MediaStream;

  isHost = false;
  status = 'Inicializando…';

  messages: { from: string; text: string }[] = [];
  newMessage = '';
  notes = '';
  chatVisible = false;
  isAudioEnabled = true;
  isVideoEnabled = true;
  isUserDoctor = this.getUserRole === UserType.Doctor.toString();
  isUserAdmin = this.getUserRole === UserType.Admin.toString();

  // 🔑 temporizador
  remainingTime: number = 0; // em segundos
  private timerInterval?: any;
  private warnedFiveMinutes = false;

  async ngOnInit(): Promise<void> {
    this.roomId = this.route.snapshot.paramMap.get('appointmentId') || 'demo-room';
    await this.getAppointment();
  }

  async getAppointment() {
    this.appoimentsService.getAppointment(this.roomId).subscribe({
      next: async (app) => {
        if (app.patientId !== this.authService.getUserId() && app.doctorId !== this.authService.getUserId() && this.getUserRole !== UserType.Admin.toString()) {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Consulta não encontrada.' });
          this.hangUpNoComplete();
          setTimeout(() => {
            this.router.navigate(['appointments']);
          }, 500);
          return;
        }
        if (app.status === AppointmentStatus.Completed) {
          this.messageService.add({ severity: 'warn', summary: 'Atenção', detail: 'Esta consulta já foi concluída.' });
          this.hangUpNoComplete();
          setTimeout(() => {
            this.router.navigate(['appointments']);
          }, 500);
          return;
        }

        this.notes = app.notes || '';

        if (app.appointmentDateTime && app.durationMinutes) {
          const start = new Date(app.appointmentDateTime).getTime();
          const end = start + app.durationMinutes * 60 * 1000;
          const now = Date.now();

          // 🔑 Defina a tolerância (ex: 10 minutos antes do horário marcado)
          const toleranceBefore = 10 * 60 * 1000; // 10 minutos em ms

          if (now < start - toleranceBefore) {
            this.messageService.add({
              severity: 'warn',
              summary: 'Muito cedo',
              detail: 'Você só pode ingressar até 10 minutos antes do horário da consulta.'
            });
            this.hangUpNoComplete();
            setTimeout(() => {
              this.router.navigate(['appointments']);
            }, 1000);
            return;
          }

          if (now > end) {
            this.messageService.add({
              severity: 'error',
              summary: 'Expirada',
              detail: 'O horário da consulta já passou.'
            });
            this.hangUp();
            setTimeout(() => {
              this.router.navigate(['appointments']);
            }, 500);
            return;
          }

          // Se passou na validação, inicia o temporizador
          this.remainingTime = Math.max(0, Math.floor((end - now) / 1000));
          this.startTimer();
        }
        await this.start();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Consulta não encontrada.' });
        setTimeout(() => {
          this.router.navigate(['appointments']);
        }, 500);;
      }
    });
  }

  private startTimer() {
    this.timerInterval = setInterval(() => {
      if (this.remainingTime > 0) {
        this.remainingTime--;

        // Aviso quando faltar 5 minutos
        if (this.remainingTime === 300 && !this.warnedFiveMinutes) {
          this.warnedFiveMinutes = true;
          this.messageService.add({
            severity: 'warn',
            summary: 'Aviso',
            detail: 'Faltam 5 minutos para o fim da consulta.'
          });
        }
      } else {
        clearInterval(this.timerInterval);
        this.messageService.add({
          severity: 'info',
          summary: 'Consulta encerrada',
          detail: 'O tempo da chamada terminou.'
        });
        this.hangUpNoComplete();
      }
    }, 1000);
  }

  saveNotes() {
    this.appoimentsService.updateAppointment(this.roomId, {
      notes: this.notes
    }).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Notas salvas' });
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Erro ao sincronizar notas com o servidor' });
      }
    });
  }

  async start() {
    try {
      await this.setupLocalMedia();
      await this.tryCreatePeerWithId(this.roomId);
      this.isHost = true;
      this.status = `Hospedando sala "${this.roomId}"`;
      this.messageService.add({ severity: 'success', summary: 'Host', detail: 'Aguardando conexão...' });
      this.handleIncomingCalls();
      this.handleIncomingConnections();
    } catch (err: any) {
      if (err?.type === 'unavailable-id') {
        this.status = `Conectando na sala "${this.roomId}"…`;
        await this.createPeerWithRandomId();
        this.isHost = false;
        await this.callHost();
        this.connectToHost();
      } else {
        this.status = 'Erro ao iniciar';
        this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao iniciar Peer' });
      }
    }
  }

  async setupLocalMedia() {
    this.localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    Object.assign(this.localVideo.nativeElement, { srcObject: this.localStream, muted: true, playsInline: true });
    await this.localVideo.nativeElement.play().catch(() => { });
  }

  tryCreatePeerWithId(id: string) {
    return new Promise<void>((resolve, reject) => {
      this.peer = new Peer(id);
      this.peer.on('open', () => resolve());
      this.peer.on('error', (e) => reject(e));
    });
  }

  createPeerWithRandomId() {
    return new Promise<void>((resolve, reject) => {
      this.peer = new Peer();
      this.peer.on('open', () => resolve());
      this.peer.on('error', (e) => reject(e));
    });
  }

  handleIncomingCalls() {
    this.peer?.on('call', (call) => {
      call.answer(this.localStream!);
      this.attachCallHandlers(call);
    });
  }

  handleIncomingConnections() {
    this.peer?.on('connection', (conn) => {
      this.conn = conn;
      this.setupConnEvents();
    });
  }

  connectToHost() {
    this.conn = this.peer?.connect(this.roomId);
    if (this.conn) {
      this.setupConnEvents();
    }
  }

  setupConnEvents() {
    this.conn?.on('data', (data) => {
      this.messages.push({ from: 'Remoto', text: data as string });
    });
  }

  async callHost() {
    const call = this.peer?.call(this.roomId, this.localStream!);
    if (call) this.attachCallHandlers(call);
  }

  attachCallHandlers(call: MediaConnection) {
    call.on('stream', (remote) => {
      this.remoteStream = remote;
      Object.assign(this.remoteVideo.nativeElement, { srcObject: remote, playsInline: true });
      this.remoteVideo.nativeElement.play().catch(() => { });
    });
    call.on('close', () => this.remoteVideo.nativeElement.srcObject = null);
  }

  sendMessage() {
    if (this.newMessage.trim() && this.conn?.open) {
      this.conn.send(this.newMessage);
      this.messages.push({ from: 'Você', text: this.newMessage });
      this.newMessage = '';
    }
  }

  toggleAudio() {
    const track = this.localStream?.getAudioTracks()[0];
    if (track) track.enabled = !track.enabled;
    this.isAudioEnabled = track?.enabled ?? false;
  }

  toggleVideo() {
    const track = this.localStream?.getVideoTracks()[0];
    if (track) track.enabled = !track.enabled;
    this.isVideoEnabled = track?.enabled ?? false;
  }

  hangUp() {
    this.call?.close();
    this.conn?.close();
    this.call = undefined;
    this.conn = undefined;
    this.messageService.add({ severity: 'info', summary: 'Chamada encerrada', detail: 'Você saiu da sala' });
    this.appoimentsService.updateAppointment(this.roomId, { status: AppointmentStatus.Completed }).subscribe();
    this.router.navigate(['appointments']);
  }
  hangUpNoComplete() {
    this.call?.close();
    this.conn?.close();
    this.call = undefined;
    this.conn = undefined;
  }

  copyRoomLink() {
    navigator.clipboard?.writeText(`${location.origin}/room/${this.roomId}`);
    this.messageService.add({ severity: 'info', summary: 'Link copiado' });
  }

  ngOnDestroy(): void {
    this.hangUpNoComplete();
    this.peer?.destroy();
    this.localStream?.getTracks().forEach(t => t.stop());
  }
}