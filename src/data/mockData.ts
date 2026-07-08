import { Patient, Doctor, Appointment, Invoice, LabRequest, LabResult, Medicine } from '../types';

export const mockPatients: Patient[] = [
  { id: '1', name: 'Eleanor Vance', age: 68, gender: 'Female', patientId: '#PA-7721', department: 'Cardiology', primaryPhysician: 'Dr. Alan Turing', status: 'Stable' },
  { id: '2', name: 'Marcus Chen', age: 24, gender: 'Male', patientId: '#PA-9014', department: 'Emergency', primaryPhysician: 'Dr. Sarah Connor', status: 'Critical' },
  { id: '3', name: 'Angela Rayner', age: 45, gender: 'Female', patientId: '#PA-4429', department: 'Neurology', primaryPhysician: 'Dr. Victor Fries', status: 'Observing' },
  { id: '4', name: 'Sophie Bennett', age: 8, gender: 'Female', patientId: '#PA-1102', department: 'Pediatrics', primaryPhysician: 'Dr. Pamela Isley', status: 'Discharged' },
];

export const mockDoctors: Doctor[] = [
  { id: '1', name: 'Dr. Sarah Jenkins', specialty: 'Senior Cardiologist', experience: '15 Years Experience', location: 'East Wing, Room 402', rating: 4.9, reviews: 124, status: 'Available' },
  { id: '2', name: 'Dr. Michael Chen', specialty: 'Neurologist', experience: '10 Years Experience', location: 'West Wing, Room 210', status: 'Available' },
  { id: '3', name: 'Dr. Emily Thorne', specialty: 'Pediatrician', experience: '8 Years Experience', location: 'South Wing, Room 105', status: 'Off Duty' },
];

export const mockAppointments: Appointment[] = [
  { id: '1', time: '09:00 AM', duration: '30 mins', patientName: 'Eleanor Roosevelt', patientId: 'P-98234', patientPhone: '(555) 123-4567', patientInitials: 'ER', doctor: 'Dr. Sarah Jenkins', department: 'Cardiology', room: 'Room 102', type: 'Follow-up', status: 'Confirmed' },
  { id: '2', time: '09:45 AM', duration: '15 mins', patientName: 'Marcus Chen', patientId: 'P-44512', patientPhone: '(555) 987-6543', patientInitials: 'MC', doctor: 'Dr. Robert Chen', department: 'Neurology', room: 'Room 205', type: 'Consultation', status: 'Pending' },
  { id: '3', time: '10:30 AM', duration: '45 mins', patientName: 'Alice Walker', patientId: 'P-33201', patientPhone: '(555) 333-2222', patientInitials: 'AW', doctor: 'Dr. Sarah Jenkins', department: 'Cardiology', room: 'Room 102', type: 'Stress Test', status: 'Cancelled' },
  { id: '4', time: '11:15 AM', duration: '30 mins', patientName: 'John Doe', patientId: 'P-11209', patientPhone: '(555) 777-8888', patientInitials: 'JD', doctor: 'Dr. Emily Stone', department: 'Orthopedics', room: 'Room 304', type: 'New Patient', status: 'Confirmed' },
];

export const mockDoctorSchedule = [
  { time: '09:00 AM', patientName: 'Robert Patterson', type: 'Post-op follow-up', room: 'Room 302', status: 'Checked In' as const },
  { time: '10:30 AM', patientName: 'Elena Rodriguez', type: 'Cardiology Consultation', room: 'Room 104', status: 'Waiting' as const },
  { time: '11:45 AM', patientName: 'James Wilson', type: 'Urgent: Internal Bleeding Screening', room: '', status: 'Priority' as const },
];

export const mockInvoices: Invoice[] = [
  { id: '#INV-2023-001', patientName: 'Eleanor Pena', date: 'Oct 24, 2023', amount: 1250.00, status: 'Paid' },
  { id: '#INV-2023-002', patientName: 'Wade Warren', date: 'Oct 23, 2023', amount: 450.00, status: 'Pending' },
  { id: '#INV-2023-003', patientName: 'Brooklyn Simmons', date: 'Oct 15, 2023', amount: 3200.00, status: 'Overdue' },
  { id: '#INV-2023-004', patientName: 'Cameron Williamson', date: 'Oct 22, 2023', amount: 150.00, status: 'Paid' },
];

export const mockFinancialInvoices: Invoice[] = [
  { id: 'INV-2024-0891', patientName: 'Robert O. Henderson', patientInitials: 'RJ', department: 'Surgery Dept', date: 'Oct 24, 2023', amount: 12450.00, status: 'Paid' },
  { id: 'INV-2024-0892', patientName: 'Maria Lopez', patientInitials: 'ML', department: 'Cardiology', date: 'Oct 25, 2023', amount: 3200.00, status: 'Pending' },
  { id: 'INV-2024-0893', patientName: 'David Kim', patientInitials: 'DK', department: 'Laboratory', date: 'Oct 20, 2023', amount: 850.00, status: 'Overdue' },
  { id: 'INV-2024-0894', patientName: 'Alice Stone', patientInitials: 'AS', department: 'Emergency', date: 'Oct 26, 2023', amount: 4120.50, status: 'Paid' },
];

export const mockLabRequests: LabRequest[] = [
  { patientName: 'John Doe', patientId: '#MRN-8921', testType: 'Complete Blood Count (CBC)', priority: 'STAT', requestedBy: 'Dr. Sarah Jenkins' },
  { patientName: 'Alice Smith', patientId: '#MRN-4451', testType: 'Lipid Panel', priority: 'Routine', requestedBy: 'Dr. Michael Chen' },
  { patientName: 'Robert Johnson', patientId: '#MRN-1120', testType: 'Comprehensive Metabolic Panel', priority: 'Urgent', requestedBy: 'Dr. Emily White' },
];

export const mockLabResults: LabResult[] = [
  { testName: 'Troponin I', severity: 'CRITICAL HIGH', value: '2.4', unit: 'ng/mL', patientName: 'Maria Garcia', patientId: '#MRN-7732', orderedBy: 'ER' },
  { testName: 'Urinalysis, Routine', severity: 'NORMAL', value: 'Normal', unit: '', patientName: 'David Lee', patientId: '#MRN-9011', orderedBy: 'Primary Care', completedTime: '10 mins ago' },
];

export const mockMedicines: Medicine[] = [
  { name: 'Amoxicillin 500mg', ref: 'AB-29384', category: 'Antibiotics', quantity: 1240, expiryDate: 'Oct 12, 2025', status: 'In Stock' },
  { name: 'Lisinopril 10mg', ref: 'CD-10293', category: 'Hypertension', quantity: 42, expiryDate: 'Jan 05, 2026', status: 'Low Stock' },
  { name: 'Metformin 850mg', ref: 'EF-55621', category: 'Antidiabetic', quantity: 850, expiryDate: 'Aug 22, 2024', status: 'Expiring Soon' },
  { name: 'Atorvastatin 20mg', ref: 'GH-77123', category: 'Cholesterol', quantity: 2100, expiryDate: 'Dec 30, 2025', status: 'In Stock' },
  { name: 'Ibuprofen 400mg', ref: 'IJ-88902', category: 'Analgesic', quantity: 0, expiryDate: 'Nov 14, 2024', status: 'Out of Stock' },
];

export const recentActivity = [
  { icon: 'bed', title: 'New Admission: John Doe', desc: 'Admitted to Cardiology, Ward 4B', time: '2 mins ago', color: 'blue' },
  { icon: 'calendar', title: 'Appointment Checked-in', desc: 'Sarah Williams (Pediatrics) with Dr. Miller', time: '15 mins ago', color: 'green' },
  { icon: 'alert', title: 'Emergency Case Reported', desc: 'Trauma arrival in ER, Team Alpha alerted', time: '24 mins ago', color: 'red' },
  { icon: 'billing', title: 'Invoice Paid: #INV-492', desc: 'Payment of $1,240 received for Laboratory services', time: '1 hour ago', color: 'yellow' },
  { icon: 'lab', title: 'Lab Report Ready', desc: 'Bloodwork analysis for Patient ID: 9942 is ready', time: '2 hours ago', color: 'blue' },
];
