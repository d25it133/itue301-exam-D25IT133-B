import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadPanelData = async () => {
      setLoading(true);
      setError('');
      try {
        const [docRes, apptRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/doctors`),
          fetch(`${API_URL}/api/v1/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const docData = await docRes.json();
        const apptData = await apptRes.json();

        if (!docRes.ok || !apptRes.ok) {
          throw new Error(apptData.message || docData.message || 'Failed to load panel');
        }

        if (active) {
          setDoctors(docData.doctors || []);
          setAppointments(apptData.appointments || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load doctor dashboard.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPanelData();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleToggleAvailability = async (doctor) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/v1/doctors/${doctor._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isAvailable: !doctor.isAvailable }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to update doctor availability.');
        return;
      }

      setDoctors((prev) =>
        prev.map((d) => (d._id === doctor._id ? data.doctor : d))
      );
    } catch {
      setError('Network error updating availability.');
    }
  };

  const handleAdvanceStatus = async (appt) => {
    const next = NEXT_STATUS[appt.status];
    if (!next) return;
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/v1/appointments/${appt._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: next }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to advance status.');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) => (item._id === appt._id ? data.appointment : item))
      );
    } catch {
      setError('Network error advancing appointment status.');
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            Manage specialist availability and progress patient appointments through clinic stages.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="state-box">
          <div className="spinner" />
          <p>Loading doctor queue and roster...</p>
        </div>
      ) : (
        <div className="doctor-sections">
          <div className="card">
            <h2 style={{ fontSize: '1.1rem', color: '#0f2942', marginBottom: '1rem' }}>
              Patient Visit Status Queue
            </h2>
            {appointments.length === 0 ? (
              <p style={{ color: '#64748b' }}>No appointments scheduled yet.</p>
            ) : (
              <div className="doctor-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Appt No</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date &amp; Slot</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appt) => {
                      const next = NEXT_STATUS[appt.status];
                      return (
                        <tr key={appt._id}>
                          <td>
                            <span className="appt-no">{appt.appointmentNo}</span>
                          </td>
                          <td>{appt.patientId?.name || 'Patient'}</td>
                          <td>{appt.doctorId?.name || 'Doctor'}</td>
                          <td>
                            {new Date(appt.date).toISOString().slice(0, 10)} · {appt.timeSlot}
                          </td>
                          <td>{appt.visitType}</td>
                          <td>
                            <strong>{appt.status}</strong>
                          </td>
                          <td>
                            {next ? (
                              <button
                                type="button"
                                className="btn btn-primary"
                                style={{ padding: '0.38rem 0.75rem', fontSize: '0.82rem' }}
                                onClick={() => handleAdvanceStatus(appt)}
                              >
                                Move to {next}
                              </button>
                            ) : (
                              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>
                                No further steps
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.1rem', color: '#0f2942', marginBottom: '1rem' }}>
              Clinic Doctors Availability (Cache-Invalidating)
            </h2>
            <div className="doctor-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Specialization</th>
                    <th>Fee</th>
                    <th>Status</th>
                    <th>Toggle</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => (
                    <tr key={doc._id}>
                      <td>
                        <strong>{doc.name}</strong>
                      </td>
                      <td>{doc.specialization}</td>
                      <td>₹{doc.consultationFee}</td>
                      <td>
                        <span
                          className="status-pill"
                          style={{
                            backgroundColor: doc.isAvailable ? '#dcfce7' : '#fee2e2',
                            color: doc.isAvailable ? '#15803d' : '#b91c1c',
                          }}
                        >
                          {doc.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '0.38rem 0.75rem', fontSize: '0.82rem' }}
                          onClick={() => handleToggleAvailability(doc)}
                        >
                          {doc.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
