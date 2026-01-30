export interface Appointment {
    createdBy: string;
    id: string;
    title: string;
    appointmentDateTime: string;
    durationMinutes: number;
    status: AppointmentStatus;
    doctorId: string;
    patientId: string;
    doctor?: {
        id: string;
        fullName: string;
    };
    patient?: {
        id: string;
        fullName: string;
    };
    doctorName: string;
    patientName: string;
    notes?: string;
}
// appointment-status.enum.ts
export enum AppointmentStatus {
  Scheduled = 'Scheduled',
  Confirmed = 'Confirmed',
  InProgress = 'InProgress',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
  NoShow = 'NoShow'
}

// Mapa de tradução para português
export function translateAppointmentStatus(status: number): string {
  switch (status) {
    case 0: // Scheduled
      return 'Agendado';
    case 1: // Confirmed
      return 'Confirmado';
    case 2: // InProgress
      return 'Em andamento';
    case 3: // Completed
      return 'Concluído';
    case 4: // Cancelled
      return 'Cancelado';
    case 5: // NoShow
      return 'Não compareceu';
    default:
      return 'Desconhecido';
  }
}
