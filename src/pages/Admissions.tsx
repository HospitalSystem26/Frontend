import React, { useEffect, useState } from 'react';
import { BedDouble, Plus, Search, Loader2, Check, AlertCircle, X, ShieldAlert } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { ADMISSIONS_API, PATIENT_API, DOCTOR_API, authFetch } from '../services/api';
import { BackendAdmission, BedDTO, BackendPatient, BackendDoctor, SpringPage } from '../types';

const statusColor: Record<string, string> = {
  ADMITTED: 'bg-blue-100 text-blue-700',
  DISCHARGED: 'bg-green-100 text-green-700',
  TRANSFERRED: 'bg-amber-100 text-amber-700',
};

const inputCls = 'w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 mb-1.5';
const primaryBtn = 'px-4 py-2.5 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
        <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
        <button type="button" onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const Admissions: React.FC = () => {
  const [admissions, setAdmissions] = useState<BackendAdmission[]>([]);
  const [beds, setBeds] = useState<BedDTO[]>([]);
  const [availableBeds, setAvailableBeds] = useState<BedDTO[]>([]);
  const [patients, setPatients] = useState<BackendPatient[]>([]);
  const [doctors, setDoctors] = useState<BackendDoctor[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modal states
  const [isAdmitModalOpen, setIsAdmitModalOpen] = useState(false);
  const [dischargeTarget, setDischargeTarget] = useState<BackendAdmission | null>(null);

  // Form states
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedBedId, setSelectedBedId] = useState('');
  const [reasonForAdmission, setReasonForAdmission] = useState('');
  const [expectedDischargeDate, setExpectedDischargeDate] = useState('');
  const [notes, setNotes] = useState('');
  const [dischargeNotes, setDischargeNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fetchAdmissions = async () => {
    try {
      const res: SpringPage<BackendAdmission> = await authFetch(`${ADMISSIONS_API}/admissions?page=${page}&size=10&sort=admissionDate,desc`);
      setAdmissions(res.content);
      setTotalPages(res.totalPages);
      setTotalElements(res.totalElements);
    } catch (err) {
      console.error('Error fetching admissions:', err);
      setError(true);
    }
  };

  const fetchBeds = async () => {
    try {
      const allBeds: BedDTO[] = await authFetch(`${ADMISSIONS_API}/beds`);
      setBeds(allBeds);
      const avail: BedDTO[] = await authFetch(`${ADMISSIONS_API}/beds/available`);
      setAvailableBeds(avail);
    } catch (err) {
      console.error('Error fetching beds:', err);
    }
  };

  const fetchMetadata = async () => {
    try {
      const patientsPage: SpringPage<BackendPatient> = await authFetch(`${PATIENT_API}/api/v1/patients?page=0&size=100`);
      setPatients(patientsPage.content);

      // Doctors endpoint might return a SpringPage or a direct array
      const doctorsRes = await authFetch(`${DOCTOR_API}/api/v1/doctors`);
      if (Array.isArray(doctorsRes)) {
        setDoctors(doctorsRes);
      } else if (doctorsRes && Array.isArray(doctorsRes.content)) {
        setDoctors(doctorsRes.content);
      } else if (doctorsRes && doctorsRes.data && Array.isArray(doctorsRes.data.content)) {
        setDoctors(doctorsRes.data.content);
      }
    } catch (err) {
      console.error('Error fetching metadata (patients/doctors):', err);
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError(false);
    await Promise.all([fetchAdmissions(), fetchBeds(), fetchMetadata()]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [page]);

  const handleAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || !selectedBedId) {
      setSubmitError('Please select a patient and a bed.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      await authFetch(`${ADMISSIONS_API}/admissions`, {
        method: 'POST',
        body: JSON.stringify({
          patientId: selectedPatientId,
          admittingDoctorId: selectedDoctorId || undefined,
          bedId: parseInt(selectedBedId),
          reasonForAdmission: reasonForAdmission || undefined,
          expectedDischargeDate: expectedDischargeDate || undefined,
          notes: notes || undefined,
        }),
      });

      // Clear state
      setSelectedPatientId('');
      setSelectedDoctorId('');
      setSelectedBedId('');
      setReasonForAdmission('');
      setExpectedDischargeDate('');
      setNotes('');
      setIsAdmitModalOpen(false);

      // Refresh
      await loadData();
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to admit patient');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDischarge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dischargeTarget) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      await authFetch(`${ADMISSIONS_API}/admissions/${dischargeTarget.id}/discharge`, {
        method: 'PUT',
        body: JSON.stringify({ notes: dischargeNotes }),
      });

      setDischargeNotes('');
      setDischargeTarget(null);

      // Refresh
      await loadData();
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to discharge patient');
    } finally {
      setSubmitting(false);
    }
  };

  // Helper mappings
  const patientMap = React.useMemo(() => {
    const map: Record<string, BackendPatient> = {};
    patients.forEach(p => { map[p.id] = p; });
    return map;
  }, [patients]);

  const doctorMap = React.useMemo(() => {
    const map: Record<string, BackendDoctor> = {};
    doctors.forEach(d => { map[d.id] = d; });
    return map;
  }, [doctors]);

  // Statistics derived from active beds
  const totalBedsCount = beds.length;
  const occupiedBedsCount = beds.filter(b => b.status === 'OCCUPIED').length;
  const availableBedsCount = beds.filter(b => b.status === 'AVAILABLE').length;

  const icuOccupied = beds.filter(b => b.ward === 'ICU' && b.status === 'OCCUPIED').length;
  const icuTotal = beds.filter(b => b.ward === 'ICU').length;

  const maternityOccupied = beds.filter(b => b.ward === 'Maternity' && b.status === 'OCCUPIED').length;
  const maternityTotal = beds.filter(b => b.ward === 'Maternity').length;

  const filteredAdmissions = admissions.filter(a => {
    const pat = patientMap[a.patientId];
    const patName = pat ? `${pat.firstName} ${pat.lastName}`.toLowerCase() : '';
    const doc = a.admittingDoctorId ? doctorMap[a.admittingDoctorId] : null;
    const docName = doc ? `${doc.firstName} ${doc.lastName}`.toLowerCase() : '';
    const query = search.toLowerCase();

    return (
      a.patientId.includes(query) ||
      patName.includes(query) ||
      docName.includes(query) ||
      (a.reasonForAdmission && a.reasonForAdmission.toLowerCase().includes(query)) ||
      a.bed.ward.toLowerCase().includes(query) ||
      a.bed.bedNumber.toLowerCase().includes(query)
    );
  });

  return (
    <MainLayout searchPlaceholder="Search admissions by patient, ward, doctor...">
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Patient Admissions</h1>
            <p className="text-sm text-gray-500 mt-1">Real-time inpatient ward assignments, occupancy, and discharge management.</p>
          </div>
          <button
            onClick={() => setIsAdmitModalOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-colors"
          >
            <Plus className="w-4 h-4" /> Admit Patient
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: <BedDouble className="w-6 h-6 text-blue-600" />, label: 'Currently Admitted', value: occupiedBedsCount, sub: `${totalBedsCount} total facility beds` },
            { icon: <BedDouble className="w-6 h-6 text-green-600" />, label: 'Available Beds', value: availableBedsCount, sub: 'Ready for intake' },
            { icon: <BedDouble className="w-6 h-6 text-purple-600" />, label: 'ICU Occupancy', value: `${icuOccupied}/${icuTotal}`, sub: 'Critical care units' },
            { icon: <BedDouble className="w-6 h-6 text-yellow-600" />, label: 'Maternity Occupancy', value: `${maternityOccupied}/${maternityTotal}`, sub: 'L&D ward status' },
          ].map(({ icon, label, value, sub }, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-sm transition-shadow">
              <div className="mb-3">{icon}</div>
              <p className="text-sm text-gray-500 mb-1">{label}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-400 mt-1">{sub}</p>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
            <h3 className="font-bold text-gray-900 text-lg">Active & Past Admissions</h3>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                placeholder="Filter admissions..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/20 transition-shadow"
              />
            </div>
          </div>

          {loading && (
            <div className="flex justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          )}

          {error && !loading && (
            <div className="py-16 flex flex-col items-center text-center max-w-sm mx-auto">
              <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-gray-900">Connection Failed</p>
              <p className="text-xs text-gray-500 mt-1">Make sure the admissions-service microservice is running and accessible on port 8089.</p>
            </div>
          )}

          {!loading && !error && filteredAdmissions.length === 0 && (
            <div className="py-16 text-center text-gray-500">No admissions found matching your search.</div>
          )}

          {!loading && !error && filteredAdmissions.length > 0 && (
            <>
              {/* Desktop / tablet table */}
              <div className="overflow-x-auto">
                <table className="w-full whitespace-nowrap">
                  <thead>
                    <tr className="border-b border-gray-100 text-left">
                      {['Patient', 'Bed / Ward', 'Reason', 'Doctor', 'Admission Date', 'Status', 'Actions'].map(h => (
                        <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase py-3 pr-4">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAdmissions.map(a => {
                      const patient = patientMap[a.patientId];
                      const doctor = a.admittingDoctorId ? doctorMap[a.admittingDoctorId] : null;

                      return (
                        <tr key={a.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                          <td className="py-4 pr-4">
                            <p className="text-sm font-semibold text-gray-900">
                              {patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown Patient'}
                            </p>
                            <p className="text-xs text-gray-400">ID: {a.patientId.substring(0, 8)}...</p>
                          </td>
                          <td className="py-4 pr-4">
                            <p className="text-sm font-medium text-gray-700">{a.bed.ward}</p>
                            <p className="text-xs text-gray-500">Bed {a.bed.bedNumber}</p>
                          </td>
                          <td className="py-4 pr-4 text-sm text-gray-600 max-w-xs truncate" title={a.reasonForAdmission || ''}>
                            {a.reasonForAdmission || 'General Admission'}
                          </td>
                          <td className="py-4 pr-4 text-sm text-gray-600">
                            {doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : '-'}
                          </td>
                          <td className="py-4 pr-4 text-sm text-gray-500">
                            {new Date(a.admissionDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td className="py-4 pr-4">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor[a.status]}`}>
                              {a.status}
                            </span>
                          </td>
                          <td className="py-4">
                            {a.status === 'ADMITTED' ? (
                              <button
                                onClick={() => setDischargeTarget(a)}
                                className="text-xs font-bold text-red-600 hover:text-red-800 hover:underline"
                              >
                                Discharge
                              </button>
                            ) : (
                              <span className="text-xs text-gray-400">
                                Discharged {a.actualDischargeDate && new Date(a.actualDischargeDate).toLocaleDateString()}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">Showing page {page + 1} of {totalPages} · {totalElements} admissions</p>
                <div className="flex items-center gap-2">
                  <button
                    disabled={page === 0}
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
                  >
                    Prev
                  </button>
                  <button
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage(p => p + 1)}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Admit Patient Modal */}
      {isAdmitModalOpen && (
        <Modal title="Admit New Patient" onClose={() => setIsAdmitModalOpen(false)}>
          <form onSubmit={handleAdmit} className="space-y-4">
            <div>
              <label className={labelCls}>Select Patient *</label>
              <select
                required
                className={inputCls}
                value={selectedPatientId}
                onChange={e => setSelectedPatientId(e.target.value)}
              >
                <option value="">Choose patient...</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.firstName} {p.lastName} (ID: {p.id.substring(0, 8)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Admitting Doctor</label>
              <select
                className={inputCls}
                value={selectedDoctorId}
                onChange={e => setSelectedDoctorId(e.target.value)}
              >
                <option value="">Choose doctor...</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>
                    Dr. {d.firstName} {d.lastName} ({d.specialty})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Select Bed *</label>
              <select
                required
                className={inputCls}
                value={selectedBedId}
                onChange={e => setSelectedBedId(e.target.value)}
              >
                <option value="">Choose available bed...</option>
                {availableBeds.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.ward} - Bed {b.bedNumber}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Reason for Admission *</label>
              <input
                required
                placeholder="Reason..."
                className={inputCls}
                value={reasonForAdmission}
                onChange={e => setReasonForAdmission(e.target.value)}
              />
            </div>

            <div>
              <label className={labelCls}>Expected Discharge Date (Optional)</label>
              <input
                type="datetime-local"
                className={inputCls}
                value={expectedDischargeDate}
                onChange={e => setExpectedDischargeDate(e.target.value)}
              />
            </div>

            <div>
              <label className={labelCls}>Admission Notes</label>
              <textarea
                placeholder="Add notes..."
                rows={3}
                className={inputCls}
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>

            {submitError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>{submitError}</p>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsAdmitModalOpen(false)}
                className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={primaryBtn}
              >
                {submitting ? 'Admitting...' : 'Confirm Admission'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Discharge Confirmation Modal */}
      {dischargeTarget && (
        <Modal title="Confirm Discharge" onClose={() => setDischargeTarget(null)}>
          <form onSubmit={handleDischarge} className="space-y-4">
            <p className="text-sm text-gray-600">
              You are about to discharge patient{' '}
              <strong>
                {patientMap[dischargeTarget.patientId]
                  ? `${patientMap[dischargeTarget.patientId].firstName} ${patientMap[dischargeTarget.patientId].lastName}`
                  : 'Unknown'}
              </strong>{' '}
              from bed <strong>{dischargeTarget.bed.bedNumber}</strong> ({dischargeTarget.bed.ward}).
            </p>

            <div>
              <label className={labelCls}>Discharge Summary / Notes (Optional)</label>
              <textarea
                placeholder="Add final recovery notes, prescriptions, or follow-ups..."
                rows={3}
                className={inputCls}
                value={dischargeNotes}
                onChange={e => setDischargeNotes(e.target.value)}
              />
            </div>

            {submitError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>{submitError}</p>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setDischargeTarget(null)}
                className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {submitting ? 'Discharging...' : 'Confirm Discharge'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </MainLayout>
  );
};

export default Admissions;