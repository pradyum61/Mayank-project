/* app.js - shared layout, helpers and all module pages */
(function () {
  const P = document.body.dataset.page;
  if (P === 'login') return;
  // Demo auth guard (NOT real security)
  if (!localStorage.getItem('nv_auth') && !sessionStorage.getItem('nv_auth')) { location.href = 'login.html'; return; }

  const D = DB.data;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid = p => p + Date.now().toString(36).slice(-5).toUpperCase();
  const today = () => new Date().toISOString().slice(0, 10);
  const inr = n => '₹' + Number(n).toLocaleString('en-IN');
  const log = t => { D.activities.unshift({t, d: new Date().toLocaleString()}); D.activities = D.activities.slice(0, 20); DB.save(); };
  const NV = {D, $, esc};
  document.documentElement.dataset.theme = localStorage.getItem('nv_theme') || 'light';

  /* ---------- Layout ---------- */
  const NAV = [['index.html','dashboard','fa-gauge','Dashboard'],['students.html','students','fa-user-graduate','Students'],
    ['faculty.html','faculty','fa-chalkboard-user','Faculty'],['attendance.html','attendance','fa-calendar-check','Attendance'],
    ['courses.html','courses','fa-book-open','Courses & Depts'],['examinations.html','examinations','fa-file-pen','Examinations'],
    ['fees.html','fees','fa-indian-rupee-sign','Fees'],['notices.html','notices','fa-bullhorn','Notices']];
  const TITLES = Object.fromEntries(NAV.map(n => [n[1], n[3]]));
  $('#app').innerHTML = `<aside id="side"><div class="logo"><span>NV</span> Neelkanth<br>Vidyapeeth</div>
    <nav>${NAV.map(n => `<a href="${n[0]}" class="${n[1] === P ? 'on' : ''}"><i class="fa ${n[2]}"></i>${n[3]}</a>`).join('')}</nav>
    <button class="btn ghost reset" id="reset"><i class="fa fa-rotate-left"></i> Reset demo data</button></aside>
    <div class="main"><header><button class="icon-btn" id="burger"><i class="fa fa-bars"></i></button><h1>${TITLES[P]}</h1><span class="sp"></span>
    <button class="icon-btn" id="theme"><i class="fa fa-moon"></i></button>
    <div class="dd"><button class="avatar" id="av">AD</button><div class="menu" id="menu"><b>Admin</b><small>admin@neelkanth.demo</small><a href="#" id="logout"><i class="fa fa-right-from-bracket"></i> Logout</a></div></div></header>
    <main id="content"></main><footer>© Neelkanth Vidyapeeth – College Minor Project (demo software, not official)</footer></div><div id="toast"></div>`;
  $('#burger').onclick = () => $('#side').classList.toggle('open');
  $('#theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; localStorage.setItem('nv_theme', t); };
  $('#av').onclick = e => { e.stopPropagation(); $('#menu').classList.toggle('show'); };
  document.addEventListener('click', () => $('#menu').classList.remove('show'));
  $('#logout').onclick = e => { e.preventDefault(); localStorage.removeItem('nv_auth'); sessionStorage.removeItem('nv_auth'); location.href = 'login.html'; };
  $('#reset').onclick = () => confirm('Reset all data to the original demo data?') && DB.reset();

  /* ---------- Helpers ---------- */
  function toast(m) { const t = $('#toast'); t.textContent = m; t.className = 'show'; setTimeout(() => t.className = '', 2500); }
  function modal(html, onSubmit) {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<form class="box">${html}</form>`; document.body.appendChild(m);
    const close = () => m.remove();
    m.onclick = e => { if (e.target === m || e.target.dataset.x !== undefined) close(); };
    m.querySelector('form').onsubmit = e => { e.preventDefault(); if (onSubmit) { onSubmit(Object.fromEntries(new FormData(e.target))); } close(); };
    return m;
  }
  function field(f, v) {
    const val = v[f.k] ?? '';
    const inp = f.t === 'select' ? `<select name="${f.k}">${f.o.map(o => `<option ${o == val ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : f.t === 'textarea' ? `<textarea name="${f.k}" required>${esc(val)}</textarea>`
      : `<input name="${f.k}" type="${f.t || 'text'}" value="${esc(val)}" ${f.a || ''} required>`;
    return `<label>${f.l}${inp}</label>`;
  }
  function formModal(title, fields, vals, cb) {
    modal(`<h3>${title}</h3>${fields.map(f => field(f, vals)).join('')}<div class="row"><button type="button" class="btn ghost" data-x>Cancel</button><button class="btn">Save</button></div>`, cb);
  }
  function info(title, rows) {
    modal(`<h3>${title}</h3><dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><div class="row"><button type="button" class="btn" data-x>Close</button></div>`);
  }
  const badge = (t, c) => `<span class="badge ${c}">${esc(t)}</span>`;
  const names = () => D.students.map(s => s.name);
  const tbl = (head, rows) => `<div class="tw"><table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.join('') || `<tr><td colspan="${head.length}" class="muted">No records found.</td></tr>`}</table></div>`;
  const acts = id => `<td class="acts-td"><button class="icon-btn" data-a="view" data-id="${id}" title="View"><i class="fa fa-eye"></i></button><button class="icon-btn" data-a="edit" data-id="${id}" title="Edit"><i class="fa fa-pen"></i></button><button class="icon-btn red" data-a="del" data-id="${id}" title="Delete"><i class="fa fa-trash"></i></button></td>`;
  const grade = p => p >= 90 ? 'A+' : p >= 80 ? 'A' : p >= 70 ? 'B+' : p >= 60 ? 'B' : p >= 50 ? 'C' : p >= 40 ? 'D' : 'F';
  const COURSES = () => D.courses.map(c => c.name);

  /* Generic list page with search, filter, add, edit, view, delete */
  function crud(o) {
    const c = $('#content');
    c.innerHTML = `<div class="card"><div class="bar"><input id="q" placeholder="Search ${o.label}s..." class="search">
      ${o.fk ? `<select id="f"><option>All</option>${o.fo().map(x => `<option>${esc(x)}</option>`).join('')}</select>` : ''}
      <button class="btn" id="add"><i class="fa fa-plus"></i> Add ${o.label}</button></div><div id="tbl"></div></div>`;
    const draw = () => {
      const q = $('#q').value.toLowerCase(), f = o.fk ? $('#f').value : 'All';
      const rows = D[o.key].filter(r => Object.values(r).join(' ').toLowerCase().includes(q) && (f === 'All' || r[o.fk] === f));
      $('#tbl').innerHTML = tbl([...o.cols.map(x => x[1]), 'Actions'], rows.map(r => `<tr>${o.cols.map(x => `<td>${x[2] ? x[2](r) : esc(r[x[0]])}</td>`).join('')}${acts(r.id)}</tr>`));
    };
    $('#q').oninput = draw; if (o.fk) $('#f').onchange = draw;
    $('#add').onclick = () => formModal('Add ' + o.label, o.fields(), o.defaults || {}, v => {
      const rec = {id: uid(o.prefix), ...v, ...(o.extra ? o.extra() : {})}; D[o.key].unshift(rec); log(`Added ${o.label}: ${rec.name}`); DB.save(); draw(); toast(o.label + ' added'); });
    $('#tbl').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const r = D[o.key].find(x => x.id === b.dataset.id); if (!r) return;
      if (b.dataset.a === 'view') info(o.label + ' Details', Object.entries(r).map(([k, v]) => [k.toUpperCase(), v]));
      if (b.dataset.a === 'edit') formModal('Edit ' + o.label, o.fields(), r, v => { Object.assign(r, v); log(`Edited ${o.label}: ${r.name}`); DB.save(); draw(); toast('Updated'); });
      if (b.dataset.a === 'del' && confirm(`Delete ${r.name}? This cannot be undone.`)) { D[o.key] = D[o.key].filter(x => x !== r); log(`Deleted ${o.label}: ${r.name}`); DB.save(); draw(); toast('Deleted'); }
    };
    draw();
  }

  /* ---------- Pages ---------- */
  window.PAGES = window.PAGES || {};
  const stColor = s => s === 'Active' ? 'green' : 'grey';
  PAGES.students = () => crud({key:'students', label:'Student', prefix:'S', fk:'course', fo:COURSES,
    cols:[['id','ID'],['name','Name'],['course','Course'],['sem','Sem'],['email','Email'],['status','Status',r => badge(r.status, stColor(r.status))]],
    fields:() => [{k:'name',l:'Full Name'},{k:'course',l:'Course',t:'select',o:COURSES()},{k:'sem',l:'Semester',t:'select',o:['1','2','3','4','5','6']},{k:'email',l:'Email',t:'email'},{k:'phone',l:'Phone',a:'pattern="[0-9]{10}" title="10 digits"'},{k:'status',l:'Status',t:'select',o:['Active','Inactive']}],
    extra:() => ({joined: today()})});

  PAGES.faculty = () => crud({key:'faculty', label:'Faculty', prefix:'F', fk:'dept', fo:() => [...new Set(D.courses.map(c => c.dept))],
    cols:[['id','ID'],['name','Name'],['dept','Department'],['subject','Subject'],['exp','Experience'],['email','Email']],
    fields:() => [{k:'name',l:'Name'},{k:'dept',l:'Department',t:'select',o:[...new Set(D.courses.map(c => c.dept))]},{k:'subject',l:'Subject'},{k:'exp',l:'Experience'},{k:'email',l:'Email',t:'email'},{k:'phone',l:'Phone'}]});

  PAGES.attendance = () => {
    const c = $('#content');
    c.innerHTML = `<div class="card"><div class="bar"><label class="inl">Date <input type="date" id="d" value="${today()}"></label><span class="sp"></span><button class="btn ghost" id="allp">Mark all present</button></div><div id="tbl"></div></div>`;
    const pct = id => { const ds = Object.values(D.attendance).filter(x => x[id]); return ds.length ? Math.round(ds.filter(x => x[id] === 'P').length / ds.length * 100) : 0; };
    const draw = () => {
      const day = D.attendance[$('#d').value] || {};
      $('#tbl').innerHTML = tbl(['ID','Student','Course','Status (this date)','Mark','Overall %'], D.students.map(s => `<tr><td>${s.id}</td><td>${esc(s.name)}</td><td>${s.course}</td>
        <td>${day[s.id] ? badge(day[s.id] === 'P' ? 'Present' : 'Absent', day[s.id] === 'P' ? 'green' : 'red') : badge('Not marked', 'grey')}</td>
        <td><button class="btn sm" data-s="${s.id}" data-v="P">P</button> <button class="btn sm ghost" data-s="${s.id}" data-v="A">A</button></td>
        <td><div class="bar-bg"><div style="width:${pct(s.id)}%"></div></div>${pct(s.id)}%</td></tr>`));
    };
    const set = (id, v) => { const d = $('#d').value; (D.attendance[d] = D.attendance[d] || {})[id] = v; };
    $('#d').onchange = draw;
    $('#allp').onclick = () => { D.students.forEach(s => set(s.id, 'P')); log('Marked all present for ' + $('#d').value); DB.save(); draw(); toast('All marked present'); };
    $('#tbl').onclick = e => { const b = e.target.closest('button'); if (!b) return; set(b.dataset.s, b.dataset.v); DB.save(); draw(); };
    draw();
  };

  PAGES.courses = () => {
    $('#content').innerHTML = `<div class="grid cards">${D.courses.map(x => `<div class="card"><div class="ico b"><i class="fa fa-graduation-cap"></i></div><h3>${esc(x.name)}</h3><p class="muted">${esc(x.full)}</p>
      <p><b>Department:</b> ${esc(x.dept)}</p><p><b>Duration:</b> ${esc(x.duration)}</p><p><b>Students:</b> ${D.students.filter(s => s.course === x.name).length}</p>
      <p><b>Subjects:</b> ${x.subjects.split(',').map(s => badge(s.trim(), 'blue')).join(' ')}</p></div>`).join('')}</div>`;
  };

  PAGES.examinations = () => {
    const c = $('#content');
    c.innerHTML = `<div class="card"><div class="bar"><input id="q" class="search" placeholder="Search results..."><button class="btn" id="add"><i class="fa fa-plus"></i> Add Result</button></div><div id="tbl"></div></div>`;
    const draw = () => { const q = $('#q').value.toLowerCase();
      $('#tbl').innerHTML = tbl(['Student','Subject','Marks','Grade','Result',''], D.exams.filter(r => (r.student + r.subject).toLowerCase().includes(q)).map(r => { const p = r.marks / r.max * 100;
        return `<tr><td>${esc(r.student)}</td><td>${esc(r.subject)}</td><td>${r.marks}/${r.max}</td><td><b>${grade(p)}</b></td><td>${badge(p >= 40 ? 'Pass' : 'Fail', p >= 40 ? 'green' : 'red')}</td><td><button class="icon-btn red" data-id="${r.id}"><i class="fa fa-trash"></i></button></td></tr>`; })); };
    $('#q').oninput = draw;
    $('#add').onclick = () => formModal('Add Exam Result', [{k:'student',l:'Student',t:'select',o:names()},{k:'subject',l:'Subject'},{k:'marks',l:'Marks Obtained',t:'number',a:'min="0"'},{k:'max',l:'Maximum Marks',t:'number',a:'min="1"'}], {max:100}, v => {
      v.marks = +v.marks; v.max = +v.max; if (v.marks > v.max) return toast('Marks cannot exceed maximum'); D.exams.unshift({id: uid('E'), ...v}); log(`Result added for ${v.student}`); DB.save(); draw(); toast('Result added'); });
    $('#tbl').onclick = e => { const b = e.target.closest('button'); if (b && confirm('Delete this result?')) { D.exams = D.exams.filter(x => x.id !== b.dataset.id); DB.save(); draw(); } };
    draw();
  };

  PAGES.fees = () => {
    const c = $('#content');
    const stat = r => r.paid >= r.total ? 'Paid' : r.paid > 0 ? 'Partial' : 'Pending';
    c.innerHTML = `<div class="grid two"><div class="card stat"><div class="ico b"><i class="fa fa-wallet"></i></div><div><small>Total Collected</small><h3 id="tc"></h3></div></div><div class="card stat"><div class="ico v"><i class="fa fa-hourglass-half"></i></div><div><small>Total Pending</small><h3 id="tp"></h3></div></div></div>
      <div class="card"><div class="bar"><input id="q" class="search" placeholder="Search fee records..."><select id="f"><option>All</option><option>Paid</option><option>Partial</option><option>Pending</option></select></div><div id="tbl"></div></div>`;
    const draw = () => { const q = $('#q').value.toLowerCase(), f = $('#f').value;
      $('#tc').textContent = inr(D.fees.reduce((s, x) => s + x.paid, 0)); $('#tp').textContent = inr(D.fees.reduce((s, x) => s + x.total - x.paid, 0));
      $('#tbl').innerHTML = tbl(['Student','Total','Paid','Due','Status','Actions'], D.fees.filter(r => r.student.toLowerCase().includes(q) && (f === 'All' || stat(r) === f)).map(r => `<tr><td>${esc(r.student)}</td><td>${inr(r.total)}</td><td>${inr(r.paid)}</td><td>${inr(r.total - r.paid)}</td>
        <td>${badge(stat(r), stat(r) === 'Paid' ? 'green' : stat(r) === 'Partial' ? 'blue' : 'red')}</td><td class="acts-td"><button class="btn sm" data-a="pay" data-id="${r.id}">Pay</button> <button class="btn sm ghost" data-a="hist" data-id="${r.id}">History</button></td></tr>`)); };
    $('#q').oninput = draw; $('#f').onchange = draw;
    $('#tbl').onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = D.fees.find(x => x.id === b.dataset.id);
      if (b.dataset.a === 'hist') info('Payment History – ' + r.student, r.history.length ? r.history.map(h => [h.d, inr(h.a)]) : [['—', 'No payments yet']]);
      else if (r.total - r.paid <= 0) toast('Fees already fully paid');
      else formModal('Record Payment – ' + r.student, [{k:'a',l:'Amount (max ' + inr(r.total - r.paid) + ')',t:'number',a:`min="1" max="${r.total - r.paid}"`}], {}, v => { r.paid += +v.a; r.history.push({d: today(), a: +v.a}); log(`Fee ₹${v.a} received from ${r.student}`); DB.save(); draw(); toast('Payment recorded'); }); };
    draw();
  };

  PAGES.notices = () => {
    const c = $('#content'); const col = {Exam:'red', Holiday:'green', Event:'blue', General:'grey'};
    c.innerHTML = `<div class="bar"><span class="sp"></span><button class="btn" id="add"><i class="fa fa-plus"></i> New Notice</button></div><div id="list" class="grid cards"></div>`;
    const draw = () => { $('#list').innerHTML = [...D.notices].sort((a, b) => b.date.localeCompare(a.date)).map(n => `<div class="card">${badge(n.type, col[n.type])}<h3>${esc(n.title)}</h3><p>${esc(n.text)}</p><small class="muted">${n.date}</small>
      <button class="icon-btn red del" data-id="${n.id}"><i class="fa fa-trash"></i></button></div>`).join('') || '<p class="muted">No notices.</p>'; };
    $('#add').onclick = () => formModal('New Notice', [{k:'title',l:'Title'},{k:'type',l:'Type',t:'select',o:['General','Exam','Holiday','Event']},{k:'date',l:'Date',t:'date'},{k:'text',l:'Message',t:'textarea'}], {date: today()}, v => { D.notices.unshift({id: uid('N'), ...v}); log('Notice published: ' + v.title); DB.save(); draw(); toast('Notice published'); });
    $('#list').onclick = e => { const b = e.target.closest('.del'); if (b && confirm('Delete this notice?')) { D.notices = D.notices.filter(n => n.id !== b.dataset.id); DB.save(); draw(); toast('Notice deleted'); } };
    draw();
  };

  Object.assign(NV, {toast});
  PAGES[P](NV);
})();
