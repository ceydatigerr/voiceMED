export type Theme = 'light' | 'dark';

export enum AuthModalType {
  NONE = 'NONE',
  LOGIN = 'LOGIN',
  SIGNUP = 'SIGNUP'
}

export interface SymptomForm {
  description: string;
  severity: string;
  duration: string;
}

export interface RxForm {
  medication: string;
  dosage: string;
  pharmacy: string;
}

export interface BookingData {
  city: string;
  hospital: string;
  specialty: string;
  doctor: string;
  date: string;
  time: string;
}

export enum UserRole {
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR'
}

export interface Vitals {
  heartRate: number;
  bloodPressure: string;
  bodyTemperature: number;
  oxygenSaturation: number;
}

export interface Appointment {
  id: string;
  doctorName: string;
  patientName: string;
  specialty: string;
  city: string;
  hospital: string;
  date: string;
  time: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  status: 'Stable' | 'Critical' | 'Recovering';
  lastVisit: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  active: boolean;
}

export interface PatientStat {
  label: string;
  value: string;
  unit: string;
  date: string;
  status: 'Normal' | 'Warning' | 'Critical';
}

export interface Diagnosis {
  id: string;
  condition: string;
  date: string;
  notes: string;
  doctor: string;
}

export interface ExtendedPatient extends Patient {
  medications: Medication[];
  stats: PatientStat[];
  diagnoses: Diagnosis[];
  dob: string;
  gender: string;
  bloodType: string;
}

export type EventType = 'Consultation' | 'Procedure' | 'Follow-up' | 'Appointment' | 'Surgery' | 'Meeting' | 'Break' | 'Personal';

export type ScheduleViewType = 'daily' | 'weekly' | 'monthly';

export interface ScheduleEvent {
  id: string;
  title: string;
  type: EventType;
  startTime: string;
  endTime: string;
  patientName?: string;
  location?: string;
  status: 'Upcoming' | 'In Progress' | 'Completed';
  day?: string; 
  date?: number; 
  assignedDoctor?: string; 
}

export interface VitalsData {
  heartRate: number | string | null;
  bloodPressure: string | null;
  bodyTemperature: number | string | null;
  oxygenSaturation: number | string | null;
  weight: number | string | null;
  height: number | string | null;
  age: number | string | null;
  bloodSugar: number | string | null;
  gender: string | null;
}

export type VitalsKey = keyof VitalsData;

export type BookingStep = 'location' | 'hospital' | 'specialty' | 'doctor' | 'schedule' | 'confirmation';
export type MetricType = 'oxygen' | 'weight' | 'height';
export type AppointmentTab = 'upcoming' | 'past';
export type VitalStatus = 'Normal' | 'Warning' | 'Critical' | 'Stable' | 'No Data' | '';

export interface VitalLog {
  value: string | number | null;
  date: string;
  time: string;
  status: VitalStatus;
}

export interface CardConfig {
  key: VitalsKey;
  label: string;
  icon: any;
  value: string | number;
  unit: string;
  status: VitalStatus;
  color: string;
  message?: string;
  advice?: string;
}