import React from 'react';
import { ChevronLeft, Search, MapPin, Building, ChevronDown, Stethoscope, Calendar, Check } from 'lucide-react';
import { ModalWrapper } from '../ModalWrapper';
import { Theme, BookingStep, BookingData } from '../../../types';
import { cities, hospitalsByCity, specialties, doctorsBySpecialty, availableSlots } from '../../../utils/mockData';

interface AppointmentWizardModalProps {
  isOpen: boolean;
  isDark: boolean;
  theme: Theme;
  bookingStep: BookingStep;
  bookingData: BookingData;
  locationSearch: string;
  hospitalSearch: string;
  setBookingData: (data: BookingData) => void;
  setBookingStep: (step: BookingStep) => void;
  setLocationSearch: (val: string) => void;
  setHospitalSearch: (val: string) => void;
  onBack: () => void;
  onBook: () => void;
  onReset: () => void;
  onClose: () => void;
}

export const AppointmentWizardModal: React.FC<AppointmentWizardModalProps> = ({
  isOpen, isDark, theme, bookingStep, bookingData, locationSearch, hospitalSearch,
  setBookingData, setBookingStep, setLocationSearch, setHospitalSearch,
  onBack, onBook, onReset, onClose
}) => {
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputClass = `w-full p-3 rounded-xl border outline-none focus:ring-2 focus:ring-blue-500 transition-all ${isDark ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`;

  const renderTitle = () => {
    if (bookingStep === 'location' || bookingStep === 'confirmation') return "Book Appointment";
    return (
      <div className="flex items-center gap-2">
        <button onClick={onBack} className={`p-1 -ml-2 rounded hover:bg-gray-500/20 ${subTextColor} transition-colors`}>
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span>Back</span>
      </div>
    );
  };

  const renderStepHeader = (title: string, subtitle: string) => (
    <div className="mb-6">
      <h3 className={`text-xl font-bold ${titleColor}`}>{title}</h3>
      <p className={`text-sm ${subTextColor}`}>{subtitle}</p>
    </div>
  );

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title={renderTitle()} theme={theme} maxWidth="max-w-lg">
      <div className="min-h-[400px] flex flex-col">
        {bookingStep === 'location' && (
          <>
            {renderStepHeader('Select City', 'Search for your city in Türkiye')}
            <div className="relative mb-4">
              <Search className={`absolute left-3 top-3 w-5 h-5 ${subTextColor}`} />
              <input type="text" placeholder="Search city..." value={locationSearch} onChange={(e) => setLocationSearch(e.target.value)} className={`pl-10 ${inputClass}`} autoFocus />
            </div>
            <div className="space-y-3 mt-2">
              {cities.filter(city => city.toLowerCase().includes(locationSearch.toLowerCase())).map(city => (
                <button key={city} onClick={() => { setBookingData({...bookingData, city}); setBookingStep('hospital'); }} className={`w-full p-4 rounded-xl border flex items-center justify-between group transition-all ${isDark ? 'bg-gray-900 border-gray-700 hover:border-gray-500' : 'bg-gray-50 border-gray-200 hover:border-blue-500'}`}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><MapPin className="w-5 h-5" /></div>
                    <span className={`font-semibold ${titleColor}`}>{city}</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 -rotate-90 ${subTextColor}`} />
                </button>
              ))}
            </div>
          </>
        )}

        {/* --- OTHER STEPS REMAIN IDENTICAL TO YOUR PREVIOUS CODE --- */}
        {bookingStep === 'hospital' && (
          <>
            {renderStepHeader('Select Hospital', `Showing hospitals in ${bookingData.city}`)}
            <div className="relative mb-4">
              <Search className={`absolute left-3 top-3 w-5 h-5 ${subTextColor}`} />
              <input type="text" placeholder="Search hospital..." value={hospitalSearch} onChange={(e) => setHospitalSearch(e.target.value)} className={`pl-10 ${inputClass}`} />
            </div>
            <div className="space-y-3">
              {(hospitalsByCity[bookingData.city] || hospitalsByCity['default']).filter(h => h.toLowerCase().includes(hospitalSearch.toLowerCase())).map(hospital => (
                <button key={hospital} onClick={() => { setBookingData({...bookingData, hospital}); setBookingStep('specialty'); }} className={`w-full p-4 rounded-xl border flex items-center justify-between group transition-all ${isDark ? 'bg-gray-900 border-gray-700 hover:border-gray-500' : 'bg-gray-50 border-gray-200 hover:border-blue-500'}`}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><Building className="w-5 h-5" /></div>
                    <span className={`font-semibold ${titleColor}`}>{hospital}</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 -rotate-90 ${subTextColor}`} />
                </button>
              ))}
            </div>
          </>
        )}

        {bookingStep === 'specialty' && (
          <>
            {renderStepHeader('Select Specialty', 'What department do you need?')}
            <div className="grid grid-cols-2 gap-3">
              {specialties.map(specialty => (
                <button key={specialty} onClick={() => { setBookingData({...bookingData, specialty}); setBookingStep('doctor'); }} className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${isDark ? 'bg-gray-900 border-gray-700 hover:border-gray-500' : 'bg-gray-50 border-gray-200 hover:border-blue-500'}`}>
                  <Stethoscope className="w-6 h-6 text-blue-500" />
                  <span className={`font-medium text-center ${titleColor}`}>{specialty}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {bookingStep === 'doctor' && (
          <>
            {renderStepHeader('Choose Doctor', `Available Specialists`)}
            <div className="space-y-3">
              {(doctorsBySpecialty[bookingData.specialty] || doctorsBySpecialty['default']).map((doc, idx) => (
                <button key={idx} onClick={() => { setBookingData({...bookingData, doctor: doc.name}); setBookingStep('schedule'); }} className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all ${isDark ? 'bg-gray-900 border-gray-700 hover:border-gray-500' : 'bg-gray-50 border-gray-200 hover:border-blue-500'}`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>
                      {doc.name.split(' ')[1][0]}
                    </div>
                    <div className="text-left">
                      <h4 className={`font-bold ${titleColor}`}>{doc.name}</h4>
                      <div className="flex items-center gap-1 text-sm text-yellow-500">
                        <span>★</span><span>{doc.rating}</span>
                      </div>
                    </div>
                  </div>
                  <span className="px-4 py-2 bg-blue-600/10 text-blue-500 rounded-lg text-sm font-semibold transition-colors hover:bg-blue-600 hover:text-white">Select</span>
                </button>
              ))}
            </div>
          </>
        )}

        {bookingStep === 'schedule' && (
          <>
            {renderStepHeader('Select Time', `Booking with ${bookingData.doctor}`)}
            <div className="space-y-6">
               <div>
                  <label className={`block text-sm mb-2 font-medium ${subTextColor}`}>Select Date</label>
                  <input type="date" onChange={(e) => { setBookingData({...bookingData, date: e.target.value, time: ''}); }} className={inputClass} />
               </div>
               <div>
                  <label className={`block text-sm mb-2 font-medium ${subTextColor}`}>Available Slots</label>
                  {!bookingData.date ? (
                    <div className={`p-6 rounded-xl border border-dashed text-center flex flex-col items-center justify-center ${isDark ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-gray-50'}`}>
                      <Calendar className={`w-8 h-8 mb-2 text-gray-500`} />
                      <p className={`text-sm ${subTextColor}`}>Select a date to view slots</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {availableSlots.map(slot => (
                        <button key={slot} onClick={() => setBookingData({...bookingData, time: slot})} className={`py-2 rounded-lg border text-sm transition-all ${bookingData.time === slot ? 'bg-blue-600 border-blue-600 text-white' : isDark ? 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-800' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
               </div>
            </div>
            <div className="mt-auto pt-6">
               <button 
                onClick={onBook} 
                disabled={!bookingData.date || !bookingData.time} 
                className={`w-full py-3 rounded-xl font-bold transition-all ${(!bookingData.date || !bookingData.time) ? 'bg-gray-700 text-gray-500 cursor-not-allowed opacity-50' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}
               >
                 Confirm Appointment
               </button>
            </div>
          </>
        )}

        {bookingStep === 'confirmation' && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 my-auto">
             <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-4">
               <Check className="w-10 h-10" />
             </div>
             <h3 className={`text-2xl font-bold ${titleColor}`}>Booked!</h3>
             <p className={subTextColor}>Your appointment is confirmed.</p>
             <button onClick={onReset} className="w-full py-3 mt-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-colors">
               Done
             </button>
          </div>
        )}
      </div>
    </ModalWrapper>
  );
};