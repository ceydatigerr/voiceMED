import { ExtendedPatient, ScheduleEvent, Appointment } from '../types';

export const generateMockPatients = (): ExtendedPatient[] => {
  return [
    {
      id: '1',
      name: 'Sarah Johnson',
      age: 34,
      status: 'Stable',
      lastVisit: '10 March 2024',
      dob: '15 May 1990',
      gender: 'Female',
      bloodType: 'A+',
      medications: [
        { id: 'm1', name: 'Amoxicillin', dosage: '500mg', frequency: 'Every 8 hours', startDate: '10 January 2024', endDate: '20 January 2024', active: false },
        { id: 'm2', name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', startDate: '01 February 2024', active: true },
      ],
      stats: [
        { label: 'Heart Rate', value: '72', unit: 'bpm', date: 'Today, 9:00 AM', status: 'Normal' },
        { label: 'Heart Rate', value: '75', unit: 'bpm', date: 'Yesterday, 4:00 PM', status: 'Normal' },
        { label: 'Heart Rate', value: '82', unit: 'bpm', date: '08 March 2024, 9:00 AM', status: 'Warning' },
        
        { label: 'Blood Pressure', value: '120/80', unit: 'mmHg', date: 'Today, 9:00 AM', status: 'Normal' },
        { label: 'Blood Pressure', value: '125/82', unit: 'mmHg', date: 'Yesterday', status: 'Normal' },
        
        { label: 'Oxygen Level', value: '98', unit: '%', date: 'Today, 9:00 AM', status: 'Normal' },
      ],
      diagnoses: [
        { id: 'd1', condition: 'Hypertension', date: '15 November 2023', notes: 'Patient reported frequent headaches.', doctor: 'Dr. Ceyda' },
        { id: 'd2', condition: 'Acute Bronchitis', date: '10 January 2024', notes: 'Prescribed antibiotics.', doctor: 'Dr. Ceyda' },
        { id: 'n1', condition: 'Clinical Note', date: '10 March 2024', notes: 'Patient is responding well to treatment. Scheduled follow-up in 2 weeks.', doctor: 'Dr. Ceyda' }
      ]
    },
    {
      id: '2',
      name: 'Michael Chen',
      age: 45,
      status: 'Critical',
      lastVisit: '14 March 2024',
      dob: '22 August 1979',
      gender: 'Male',
      bloodType: 'O-',
      medications: [
        { id: 'm3', name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', startDate: '01 December 2023', active: true }
      ],
      stats: [
        { label: 'Blood Sugar', value: '180', unit: 'mg/dL', date: 'Today, 8:00 AM', status: 'Critical' },
        { label: 'Blood Sugar', value: '165', unit: 'mg/dL', date: 'Yesterday, 8:00 AM', status: 'Warning' },
        { label: 'Blood Sugar', value: '150', unit: 'mg/dL', date: '12 March 2024, 8:00 AM', status: 'Warning' },
      ],
      diagnoses: [
        { id: 'd3', condition: 'Type 2 Diabetes', date: '20 May 2023', notes: 'Dietary restrictions advised.', doctor: 'Dr. Smith' }
      ]
    }
  ];
};

export const cities = ['Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya', 'Adana', 'Gaziantep', 'Konya', 'Mersin'];

export const hospitalsByCity: Record<string, string[]> = {
  'Istanbul': ['Acıbadem Maslak', 'American Hospital', 'Florence Nightingale', 'Memorial Şişli'],
  'Ankara': ['Hacettepe University Hospital', 'Ankara City Hospital', 'Medicana International'],
  'Izmir': ['Ege University Hospital', 'Kent Hospital', 'Medical Park Izmir'],
  'default': ['City State Hospital', 'Private Medical Center']
};

export const specialties = ['General Practice', 'Cardiology', 'Dermatology', 'Neurology', 'Orthopedics', 'Pediatrics'];

export const doctorsBySpecialty: Record<string, {name: string, rating: number}[]> = {
  'Cardiology': [{name: 'Dr. Mehmet Yılmaz', rating: 4.9}, {name: 'Dr. Ayşe Kaya', rating: 4.7}],
  'Dermatology': [{name: 'Dr. Canan Demir', rating: 4.8}, {name: 'Dr. Ahmet Çelik', rating: 4.5}],
  'default': [{name: 'Dr. Burak Öz', rating: 4.8}, {name: 'Dr. Elif Arslan', rating: 4.9}]
};

export const availableSlots = ['09:00', '10:00', '11:30', '14:00', '15:30', '16:15'];

export const pastAppointments: Appointment[] = [];

export const generateMockSchedule = (): ScheduleEvent[] => {
  return [
    { id: 's1', title: 'Morning Staff Meeting', type: 'Meeting', startTime: '08:30 AM', endTime: '09:00 AM', location: 'Conference Room B', status: 'Completed', day: 'Mon', date: 15 },
    { id: 's2', title: 'Appendectomy', type: 'Surgery', startTime: '09:30 AM', endTime: '11:30 AM', patientName: 'Robert Fox', location: 'OR 3', status: 'In Progress', day: 'Mon', date: 15 },
    { id: 's3', title: 'Consultation', type: 'Appointment', startTime: '12:00 PM', endTime: '12:30 PM', patientName: 'Sarah Johnson', location: 'Room 204', status: 'Upcoming', day: 'Mon', date: 15 },
    { id: 's4', title: 'Lunch Break', type: 'Break', startTime: '12:30 PM', endTime: '01:30 PM', status: 'Upcoming', day: 'Mon', date: 15 },
    { id: 's5', title: 'Department Review', type: 'Meeting', startTime: '02:00 PM', endTime: '03:00 PM', location: 'Office', status: 'Upcoming', day: 'Mon', date: 15 },
    { id: 's6', title: 'Heart Surgery', type: 'Surgery', startTime: '10:00 AM', endTime: '02:00 PM', patientName: 'Jane Doe', location: 'OR 1', status: 'Upcoming', day: 'Tue', date: 16 },
    { id: 's7', title: 'Checkup', type: 'Appointment', startTime: '09:00 AM', endTime: '09:30 AM', patientName: 'Mike Ross', location: 'Room 205', status: 'Upcoming', day: 'Wed', date: 17 },
    { id: 's8', title: 'Board Meeting', type: 'Meeting', startTime: '01:00 PM', endTime: '03:00 PM', location: 'Boardroom', status: 'Upcoming', day: 'Fri', date: 19 },
  ];
};
