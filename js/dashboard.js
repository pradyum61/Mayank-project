/* dashboard.js - dashboard page (stats, Chart.js charts, recent tables) */
window.PAGES = window.PAGES || {};
PAGES.dashboard = function (NV) {
  const D = NV.D, att = D.attendance;
  const dates = Object.keys(att).sort(), last = att[dates[dates.length - 1]] || {};
  const vals = Object.values(last), pres = vals.filter(v => v === 'P').length;
  const attPct = vals.length ? Math.round(pres / vals.length * 100) : 0;
  const pending = D.fees.reduce((s, f) => s + f.total - f.paid, 0);
  const stats = [
    ['Total Students', D.students.length, 'fa-user-graduate', 'b'], ['Total Teachers', D.faculty.length, 'fa-chalkboard-user', 'v'],
    ['Total Courses', D.courses.length, 'fa-book-open', 'b'], ['Departments', new Set(D.courses.map(c => c.dept)).size, 'fa-building-columns', 'v'],
    ["Today's Attendance", attPct + '%', 'fa-calendar-check', 'b'], ['Pending Fees', '₹' + pending.toLocaleString('en-IN'), 'fa-indian-rupee-sign', 'v'],
    ['Recent Admissions', D.students.filter(s => s.joined >= '2025-08-01').length, 'fa-user-plus', 'b']];
  const recent = [...D.students].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 5);
  const c = NV.$('#content');
  c.innerHTML = `<div class="hero"><h2>Welcome to Neelkanth Vidyapeeth</h2><p>Here is what is happening on campus today.</p></div>
  <div class="grid stats">${stats.map(s => `<div class="card stat"><div class="ico ${s[3]}"><i class="fa ${s[2]}"></i></div><div><small>${s[0]}</small><h3>${NV.esc(s[1])}</h3></div></div>`).join('')}</div>
  <div class="grid charts"><div class="card"><h4>Student Enrollment by Year</h4><canvas id="c1"></canvas></div>
  <div class="card"><h4>Attendance Overview</h4><canvas id="c2"></canvas></div>
  <div class="card"><h4>Department-wise Students</h4><canvas id="c3"></canvas></div></div>
  <div class="grid two"><div class="card"><h4>Recent Student Registrations</h4><div class="tw"><table><tr><th>Name</th><th>Course</th><th>Joined</th></tr>
  ${recent.map(s => `<tr><td>${NV.esc(s.name)}</td><td>${s.course}</td><td>${s.joined}</td></tr>`).join('')}</table></div></div>
  <div class="card"><h4>Recent Activities</h4><ul class="acts">${D.activities.slice(0, 7).map(a => `<li><i class="fa fa-circle-dot"></i><div>${NV.esc(a.t)}<small>${a.d}</small></div></li>`).join('')}</ul></div></div>`;
  if (typeof Chart === 'undefined') return;
  const years = {}; D.students.forEach(s => { const y = s.joined.slice(0, 4); years[y] = (years[y] || 0) + 1; });
  new Chart(NV.$('#c1'), {type: 'bar', data: {labels: Object.keys(years), datasets: [{label: 'Students', data: Object.values(years), backgroundColor: '#2563eb', borderRadius: 8}]}, options: {plugins: {legend: {display: false}}}});
  new Chart(NV.$('#c2'), {type: 'doughnut', data: {labels: ['Present', 'Absent'], datasets: [{data: [pres, vals.length - pres], backgroundColor: ['#7c3aed', '#e2e8f0']}]}});
  const dept = {}; D.students.forEach(s => dept[s.course] = (dept[s.course] || 0) + 1);
  new Chart(NV.$('#c3'), {type: 'pie', data: {labels: Object.keys(dept), datasets: [{data: Object.values(dept), backgroundColor: ['#1e3a8a', '#2563eb', '#7c3aed', '#38bdf8']}]}});
};
