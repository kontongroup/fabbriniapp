export interface Specialty {
  id: number;
  name: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SpecialtyFormValue {
  name: string;
  description?: string;
}