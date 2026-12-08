const STATUS_COLOR_MAP = {
  booked: { bg: '#dbeafe', text: '#1d4ed8', label: 'Booked' },
  'checked-in': { bg: '#ccfbf1', text: '#0f766e', label: 'Checked-In' },
  'in-consultation': { bg: '#ffedd5', text: '#c2410c', label: 'In Consultation' },
  completed: { bg: '#dcfce7', text: '#15803d', label: 'Completed' },
  cancelled: { bg: '#f1f5f9', text: '#475569', label: 'Cancelled' },
};

const formatDateDDMMYYYY = (rawDate) => {
  if (!rawDate) return '—';
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const statusStyle = STATUS_COLOR_MAP[status] || {
    bg: '#f1f5f9',
    text: '#334155',
    label: status,
  };

  return (
    <article className="appointment-card">
      <div className="appt-top">
        <span className="appt-no">{appointmentNo}</span>
        <div className="badges-row">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: statusStyle.bg, color: statusStyle.text }}
          >
            {statusStyle.label}
          </span>
        </div>
      </div>

      <div className="appt-doctor">{doctorName}</div>

      <div className="appt-details">
        <div>
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div>
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>
        <div>
          <span className="detail-label">Visit Type</span>
          <span className="detail-value">
            {visitType === 'video' ? 'Video Consultation' : 'In-Person Visit'}
          </span>
        </div>
        <div>
          <span className="detail-label">Status</span>
          <span className="detail-value">{status}</span>
        </div>
      </div>

      <div className="appt-footer">
        <span className="appt-fee">₹{fee}</span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
