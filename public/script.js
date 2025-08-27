
async function fetchAttendance() {
  const res = await fetch('/api/attendance');
  const data = await res.json();
  const tbody = document.getElementById('records');
  tbody.innerHTML = '';
  data.forEach(record => {
    const row = `<tr><td>${record.name}</td><td>${record.date}</td><td>${record.status}</td></tr>`;
    tbody.innerHTML += row;
  });
}

document.getElementById('attendance-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const date = document.getElementById('date').value;
  const status = document.getElementById('status').value;

  await fetch('/api/attendance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, date, status })
  });

  document.getElementById('attendance-form').reset();
  fetchAttendance();
});

fetchAttendance();
