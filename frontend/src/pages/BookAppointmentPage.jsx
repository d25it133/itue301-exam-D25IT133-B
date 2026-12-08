import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const getTodayDateString = () => {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedAppointment, setBookedAppointment] = useState(null);

  useEffect(() => {
    let active = true;
    const loadDoctors = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/doctors`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load doctors');
        }
        if (active) {
          const list = data.doctors || [];
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load doctors list.');
        }
      } finally {
        if (active) {
          setDoctorsLoading(false);
        }
      }
    };

    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derived during render from selected doctor and visitType (not stored in separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedAppointment(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not book appointment.');
        return;
      }

      setBookedAppointment(data.appointment);
    } catch {
      setError('Network error while booking appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book an Appointment</h1>
          <p className="page-subtitle">
            Select a specialist, choose an available morning slot, and confirm your visit type.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-secondary">
          View My Appointments
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {bookedAppointment && (
        <div className="alert alert-success">
          Appointment confirmed! Your Appointment No is{' '}
          <strong>{bookedAppointment.appointmentNo}</strong> (Fee: ₹{bookedAppointment.fee}).{' '}
          <Link to="/my-appointments" style={{ textDecoration: 'underline', fontWeight: 600 }}>
            View in My Appointments
          </Link>
        </div>
      )}

      <div className="booking-grid">
        <div className="card">
          {doctorsLoading ? (
            <div className="state-box">
              <div className="spinner" />
              <p>Loading available clinic specialists...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="form-stack">
              <div className="form-group">
                <label className="form-label" htmlFor="doctor">
                  Select Doctor
                </label>
                <select
                  id="doctor"
                  className="form-control"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
                >
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                      {!doc.isAvailable ? ' [Unavailable]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="date">
                  Appointment Date
                </label>
                <input
                  id="date"
                  type="date"
                  className="form-control"
                  min={getTodayDateString()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="timeSlot">
                  Time Slot
                </label>
                <select
                  id="timeSlot"
                  className="form-control"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <span className="form-label">Visit Type</span>
                <div className="visit-type-group">
                  <button
                    type="button"
                    className={`visit-option${visitType === 'in-person' ? ' selected' : ''}`}
                    onClick={() => setVisitType('in-person')}
                  >
                    <strong>In-Person Visit</strong>
                    <span style={{ fontSize: '0.8rem', color: '#475569' }}>
                      Standard clinic consultation
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`visit-option${visitType === 'video' ? ' selected' : ''}`}
                    onClick={() => setVisitType('video')}
                  >
                    <strong>Video Consultation</strong>
                    <span style={{ fontSize: '0.8rem', color: '#0f766e' }}>
                      20% fee discount applied
                    </span>
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <span style={{ fontWeight: 600, color: '#0f2942' }}>
                  Payable fee: ₹{payableFee}
                </span>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting || !doctorId}
                >
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="fee-summary-card">
          <div className="fee-summary-label">Consultation Summary</div>
          <div className="fee-summary-amount">Payable fee: ₹{payableFee}</div>
          <p style={{ fontSize: '0.86rem', color: '#cbd5e1' }}>
            {visitType === 'video'
              ? 'Video visits are billed at 80% of the specialist consultation fee.'
              : 'In-person clinic visits are billed at the full specialist consultation fee.'}
          </p>

          {selectedDoctor && (
            <div className="fee-meta">
              <div className="fee-meta-row">
                <span>Specialist</span>
                <strong>{selectedDoctor.name}</strong>
              </div>
              <div className="fee-meta-row">
                <span>Department</span>
                <strong>{selectedDoctor.specialization}</strong>
              </div>
              <div className="fee-meta-row">
                <span>Availability</span>
                <strong style={{ color: selectedDoctor.isAvailable ? '#5eead4' : '#fca5a5' }}>
                  {selectedDoctor.isAvailable ? 'Available' : 'Unavailable'}
                </strong>
              </div>
              <div className="fee-meta-row">
                <span>Base Fee</span>
                <strong>₹{selectedDoctor.consultationFee}</strong>
              </div>
              <div className="fee-meta-row">
                <span>Selected Slot</span>
                <strong>
                  {date} at {timeSlot}
                </strong>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
