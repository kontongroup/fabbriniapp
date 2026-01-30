export interface Patient {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  userType: 'Patient';
  dateOfBirth?: Date | string;
  address?: string;
  profilePicture?: string;
  bloodType?: string;
  cpf?: string;
  allergies?: string;
  medicalHistory?: string;
  emergencyContact?: string;
  insuranceNumber?: string;
}

export interface PatientFormValue {
  fullName: string;
  cpf: string;
  email: string;
  phoneNumber?: string;
  dateOfBirth?: Date | string;
  address?: string;
  profilePicture?: string;
  bloodType?: string;
  allergies?: string;
  medicalHistory?: string;
  emergencyContact?: string;
  insuranceNumber?: string;
}