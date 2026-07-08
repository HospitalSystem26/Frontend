import React, { useState } from 'react';
import { Star, Clock, MapPin, LayoutGrid, List, ChevronDown, Check, SearchX } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/common/StatusBadge';
import { mockDoctors } from '../data/mockData';

const doctorImages = [
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80',
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&q=80',
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&q=80',
];

const specialtyOptions = ['All Specialties', 'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics'];
const availabilityOptions = ['Availability', 'Available', 'Off Duty', 'Busy'];

// Small custom-styled dropdown — replaces native <select> so the open menu
// can actually be themed instead of falling back to OS-native styling.
const CustomDropdown: React.FC<{
  value: string;
  options: string[];
  onChange: (value: string) => void;
}> = ({ value, options, onChange }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-[#6FFBBE]/20 hover:border-gray-300 transition-all w-full sm:w-auto min-w-[150px]"
      >
        {value}
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1.5 w-full min-w-[160px] bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-20">
            {options.map(opt => (
              <button
                key={opt}
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-sm text-left transition-colors ${
                  value === opt ? 'text-[#010211] font-semibold bg-[#6FFBBE]/10' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {opt}
                {value === opt && <Check className="w-4 h-4 text-[#010211]" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const Doctors: React.FC = () => {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [specialty, setSpecialty] = useState('All Specialties');
  const [availability, setAvailability] = useState('Availability');

  const filteredDoctors = mockDoctors.filter(doctor => {
    const matchesSpecialty = specialty === 'All Specialties' || doctor.specialty === specialty;
    const matchesAvailability = availability === 'Availability' || doctor.status === availability;
    return matchesSpecialty && matchesAvailability;
  });

  return (
    <MainLayout searchPlaceholder="Search doctors...">
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Doctors Directory</h1>
            <p className="text-sm text-gray-500 mt-1">Manage and schedule appointments with our medical specialists.</p>
          </div>
          <div className="flex gap-3 sm:gap-4">
            <div className="flex-1 sm:flex-none bg-white border border-gray-100 rounded-xl px-4 sm:px-5 py-3 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Doctors</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">142</p>
            </div>
            <div className="flex-1 sm:flex-none bg-white border border-gray-100 rounded-xl px-4 sm:px-5 py-3 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">On-Duty Now</p>
              <div className="flex items-center justify-center gap-2">
                <p className="text-xl sm:text-2xl font-bold text-gray-900">38</p>
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0"></span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <CustomDropdown value={specialty} options={specialtyOptions} onChange={setSpecialty} />
            <CustomDropdown value={availability} options={availabilityOptions} onChange={setAvailability} />
          </div>
          <div className="flex gap-1 self-end sm:self-auto">
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded-lg transition-all ${view === 'grid' ? 'bg-gray-100 text-gray-900' : 'text-gray-400 hover:bg-gray-50'}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-gray-100 text-gray-900' : 'text-gray-400 hover:bg-gray-50'}`}
              aria-label="List view"
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Results count */}
        <p className="text-sm text-gray-500 mb-4">
          Showing <span className="font-semibold text-gray-700">{filteredDoctors.length}</span> of {mockDoctors.length} doctors
        </p>

        {/* Empty state */}
        {filteredDoctors.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center justify-center text-center px-6">
            <SearchX className="w-10 h-10 text-gray-300 mb-3" />
            <p className="font-semibold text-gray-700">No doctors match these filters</p>
            <p className="text-sm text-gray-400 mt-1">Try a different specialty or availability.</p>
          </div>
        )}

        {/* Doctor Cards — Grid view */}
        {filteredDoctors.length > 0 && view === 'grid' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredDoctors.map((doctor, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-all">
                {/* Image */}
                <div className="relative h-52 bg-gray-100 overflow-hidden">
                  <img
                    src={doctorImages[i % doctorImages.length]}
                    alt={doctor.name}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute top-3 right-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      doctor.status === 'Available' ? 'bg-green-500/90 text-white' : 'bg-gray-600/80 text-white'
                    }`}>
                      {doctor.status === 'Available' ? '● Available' : 'Off Duty'}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <h3 className={`font-bold text-lg mb-0.5 ${doctor.status === 'Off Duty' ? 'text-gray-500' : 'text-gray-900'}`}>
                    {doctor.name}
                  </h3>
                  <p className={`text-sm font-medium mb-3 ${doctor.status === 'Off Duty' ? 'text-gray-400' : 'text-teal-600'}`}>
                    {doctor.specialty}
                  </p>

                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock className="w-3.5 h-3.5" />
                      {doctor.experience}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <MapPin className="w-3.5 h-3.5" />
                      {doctor.location}
                    </div>
                    {doctor.rating && (
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        {doctor.rating} ({doctor.reviews} reviews)
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all">
                      View Profile
                    </button>
                    {doctor.status === 'Available' ? (
                      <button className="flex-1 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all">
                        Schedule
                      </button>
                    ) : (
                      <button disabled className="flex-1 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-semibold cursor-not-allowed">
                        Unavailable
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Doctor Cards — List view */}
        {filteredDoctors.length > 0 && view === 'list' && (
          <div className="space-y-3">
            {filteredDoctors.map((doctor, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-md transition-all">
                <div className="relative w-full sm:w-20 h-32 sm:h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  <img
                    src={doctorImages[i % doctorImages.length]}
                    alt={doctor.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className={`font-bold text-base ${doctor.status === 'Off Duty' ? 'text-gray-500' : 'text-gray-900'}`}>
                      {doctor.name}
                    </h3>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      doctor.status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {doctor.status === 'Available' ? '● Available' : 'Off Duty'}
                    </span>
                  </div>
                  <p className={`text-sm font-medium mb-1.5 ${doctor.status === 'Off Duty' ? 'text-gray-400' : 'text-teal-600'}`}>
                    {doctor.specialty}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{doctor.experience}</span>
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{doctor.location}</span>
                    {doctor.rating && (
                      <span className="flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        {doctor.rating} ({doctor.reviews} reviews)
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 sm:w-auto w-full flex-shrink-0">
                  <button className="flex-1 sm:flex-none sm:px-5 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all">
                    View Profile
                  </button>
                  {doctor.status === 'Available' ? (
                    <button className="flex-1 sm:flex-none sm:px-5 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all">
                      Schedule
                    </button>
                  ) : (
                    <button disabled className="flex-1 sm:flex-none sm:px-5 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-semibold cursor-not-allowed">
                      Unavailable
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Doctors;