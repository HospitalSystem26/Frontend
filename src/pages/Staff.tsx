import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCog, Plus, Mail, Phone } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';

const staff = [
  { name: 'Dr. Sarah Jenkins', role: 'Senior Cardiologist', department: 'Cardiology', email: 'sarah.jenkins@hospital.org', phone: '(555) 100-2001', status: 'On Duty' },
  { name: 'Dr. Michael Chen', role: 'Neurologist', department: 'Neurology', email: 'michael.chen@hospital.org', phone: '(555) 100-2002', status: 'On Duty' },
  { name: 'Nurse Emily Brown', role: 'Head Nurse', department: 'General Ward', email: 'emily.brown@hospital.org', phone: '(555) 100-2003', status: 'Off Duty' },
  { name: 'Dr. Robert Adams', role: 'Emergency Physician', department: 'Emergency', email: 'robert.adams@hospital.org', phone: '(555) 100-2004', status: 'On Call' },
  { name: 'Admin Patricia Hill', role: 'Operations Manager', department: 'Administration', email: 'patricia.hill@hospital.org', phone: '(555) 100-2005', status: 'On Duty' },
];

const statusColor: Record<string, string> = {
  'On Duty': 'bg-green-100 text-green-700',
  'Off Duty': 'bg-gray-100 text-gray-500',
  'On Call': 'bg-blue-100 text-blue-700',
};

const Staff: React.FC = () => {
  const navigate = useNavigate();

  return (
    <MainLayout searchPlaceholder="Search staff members...">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Staff Management</h1>
            <p className="text-sm text-gray-500 mt-1">Manage hospital staff, roles, and schedules.</p>
          </div>
          <button 
            onClick={() => navigate('/staff/new')}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e] transition-all"
          >
            <Plus className="w-4 h-4" /> Add Staff
          </button>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Staff', value: '256' },
            { label: 'On Duty Now', value: '142' },
            { label: 'Off Duty', value: '98' },
            { label: 'On Leave', value: '16' },
          ].map(({ label, value }, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
              <UserCog className="w-6 h-6 text-gray-400 mb-3" />
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-bold text-gray-900 mb-4">Staff Directory</h3>
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Name & Role', 'Department', 'Contact', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase py-3 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {staff.map((s, i) => (
                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-bold text-blue-700">{s.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{s.name}</p>
                        <p className="text-xs text-gray-400">{s.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-sm text-gray-600">{s.department}</td>
                  <td className="py-4 pr-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="flex items-center gap-1.5 text-xs text-gray-500"><Mail className="w-3 h-3" />{s.email}</span>
                      <span className="flex items-center gap-1.5 text-xs text-gray-500"><Phone className="w-3 h-3" />{s.phone}</span>
                    </div>
                  </td>
                  <td className="py-4 pr-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor[s.status]}`}>{s.status}</span>
                  </td>
                  <td className="py-4">
                    <button className="text-xs font-semibold text-[#010211] hover:underline mr-3">Edit</button>
                    <button className="text-xs font-semibold text-gray-500 hover:underline">Schedule</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </MainLayout>
  );
};

export default Staff;