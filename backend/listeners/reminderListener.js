const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async (payload) => {
  const { appointmentNo, doctorName, date, timeSlot } = payload || {};
  try {
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | appointmentNo=${appointmentNo} | doctor=${doctorName} | date=${new Date(date).toISOString().slice(0, 10)} | slot=${timeSlot}`
    );
    await delay(2000);
    console.log(
      `[REMINDER] done  | ${new Date().toISOString()} | appointmentNo=${appointmentNo} | SMS reminder sent`
    );
  } catch (err) {
    console.error(
      `[REMINDER] error | ${new Date().toISOString()} | appointmentNo=${appointmentNo} | ${err.message}`
    );
  }
});
