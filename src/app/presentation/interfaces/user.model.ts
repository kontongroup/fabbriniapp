export interface User {
    id: string;
    fullName: string;
    email: string;
    phoneNumber?: string;
    userType: 'Patient' | 'Doctor' | 'Admin';
    dateOfBirth?: Date | null;
    address?: string;
    profilePicture?: string;
    crm?: string;
    cpf?: string;

    // Doctor-specific properties
    licenseNumber?: string;
    specialtyId?: number;
    specialty?: Specialty;

    // Patient-specific properties
    bloodType?: string;
    allergies?: string;
    medicalHistory?: string;
}

export interface Specialty {
    id: number;
    name: string;
    description?: string;
}
// user-type.enum.ts
export enum UserType {
    Admin = 'Admin',
    Doctor = 'Doctor',
    Patient = 'Patient'
}
export interface DoctorFormValue {
  fullName: string;
  email: string;
  phoneNumber?: string;
  dateOfBirth?: Date | string;
  address?: string;
  profilePicture?: string;
  licenseNumber?: string;
  specialtyId?: number;
  bloodType?: string;
  allergies?: string;
  medicalHistory?: string;
  crm?: string;
  cpf?: string;
  userType?: UserType;
}