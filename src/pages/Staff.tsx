import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCog, Plus, Mail, Loader2, Search, Filter, Shield, ToggleLeft, ToggleRight } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { AUTH_API, authFetch } from '../services/api';
import { UserRole } from '../types';

interface StaffMember {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  enabled: boolean;
  createdAt?: string;
}

const statusColor: Record<string, string> = {
  'Active': 'bg-green-100 text-green-700',
  'Inactive': 'bg-red-100 text-red-700',
};

const formatRole = (role: string) => {
  if (!role) return '';
  return role.replace(/^ROLE_/, '').split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
};

const Staff: React.FC = () => {
  const navigate = useNavigate();
  const { role: currentUserRole } = useAuth();
  const isAdmin = currentUserRole === 'admin';

  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchStaff = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await authFetch(`${AUTH_API}/auth/users`);
      setStaffList(data);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleToggleStatus = async (member: StaffMember) => {
    if (!isAdmin) return;
    setTogglingId(member.id);
    try {
      const updated: StaffMember = await authFetch(`${AUTH_API}/auth/users/${member.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled: !member.enabled }),
      });
      setStaffList(prev => prev.map(s => s.id === updated.id ? updated : s));
    } catch (err) {
      console.error('Failed to toggle status:', err);
    } finally {
      setTogglingId(null);
    }
  };

  const filteredStaff = staffList.filter(s => {
    const matchesSearch = s.username.toLowerCase().includes(search.toLowerCase()) ||
                          s.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || s.role === roleFilter || `ROLE_${s.role}` === roleFilter;
    return matchesSearch && matchesRole;
  });

  const activeStaffCount = staffList.filter(s => s.enabled).length;

  return (
    <MainLayout searchPlaceholder="Search staff members...">
      <div className="p-6 max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Staff & Account Directory</h1>
            <p className="text-sm text-gray-500 mt-1">Manage user accounts, system roles, and active statuses.</p>
          </div>
          {isAdmin && (
            <button 
              onClick={() => navigate('/staff/new')}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" /> Add Staff Member
            </button>
          )}
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Users', value: loading ? '-' : staffList.length.toString(), color: 'text-gray-900' },
            { label: 'Active Accounts', value: loading ? '-' : activeStaffCount.toString(), color: 'text-green-600' },
            { label: 'Inactive / Disabled', value: loading ? '-' : (staffList.length - activeStaffCount).toString(), color: 'text-red-600' },
            { label: 'System Roles', value: '6', color: 'text-blue-600' },
          ].map(({ label, value, color }, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
              <UserCog className="w-5 h-5 text-gray-400 mb-2" />
              <p className="text-sm text-gray-500">{label}</p>
              <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Directory Card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          
          {/* Controls */}
          <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                placeholder="Filter by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/20 transition-all"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-gray-400 shrink-0" />
              <select
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none text-gray-600 focus:ring-2 focus:ring-[#6FFBBE]/20"
              >
                <option value="ALL">All Roles</option>
                <option value="ADMIN">ADMIN</option>
                <option value="DOCTOR">DOCTOR</option>
                <option value="NURSE">NURSE</option>
                <option value="RECEPTIONIST">RECEPTIONIST</option>
                <option value="LAB_TECHNICIAN">LAB TECHNICIAN</option>
                <option value="PATIENT">PATIENT</option>
              </select>
            </div>
          </div>

          {loading && (
            <div className="flex justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          )}

          {error && !loading && (
            <div className="py-16 flex flex-col items-center text-center">
              <Shield className="w-10 h-10 text-red-400 mb-3" />
              <p className="text-sm font-semibold text-gray-900">Failed to load users.</p>
              <p className="text-xs text-gray-400 mt-1 max-w-sm">
                Make sure authentication-service is running and you are logged in as an ADMIN.
              </p>
              <button onClick={fetchStaff} className="mt-4 px-4 py-2 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">
                Retry
              </button>
            </div>
          )}

          {!loading && !error && filteredStaff.length === 0 && (
            <div className="py-16 text-center text-gray-500 text-sm">
              No users matching your filters.
            </div>
          )}

          {!loading && !error && filteredStaff.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-sm text-left">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Registered</th>
                    {isAdmin && <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Account Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredStaff.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-900 text-[#6FFBBE] font-bold flex items-center justify-center text-sm shrink-0">
                            {s.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{s.username}</p>
                            <p className="text-xs text-gray-400 font-mono">{s.id.substring(0, 8)}...</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-gray-400" />
                          {s.email}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                          {formatRole(s.role)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${s.enabled ? statusColor['Active'] : statusColor['Inactive']}`}>
                          {s.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500">
                        {s.createdAt ? new Date(s.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </td>
                      {isAdmin && (
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleToggleStatus(s)}
                            disabled={togglingId === s.id}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                              s.enabled
                                ? 'text-red-600 hover:bg-red-50 border border-red-200'
                                : 'text-green-700 hover:bg-green-50 border border-green-200'
                            }`}
                          >
                            {togglingId === s.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : s.enabled ? (
                              <>
                                <ToggleLeft className="w-4 h-4 text-red-500" /> Disable
                              </>
                            ) : (
                              <>
                                <ToggleRight className="w-4 h-4 text-green-600" /> Enable
                              </>
                            )}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Staff;