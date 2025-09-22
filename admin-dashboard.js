// admin-dashboard.js - Admin controller
(function(){
  const $ = (id)=>document.getElementById(id);
  const toast=(m)=>{const t=$('toast'); if(!t)return; t.textContent=m; t.style.display='block'; setTimeout(()=>t.style.display='none',2000); };

  const me = MBAuth.getCurrentUser();
  if (!me || me.role !== 'admin') { window.location.href='login.html'; return; }

  // Refs
  const logoutBtn=$('logoutBtn');
  const studentList=$('studentList');
  const awardStudent=$('awardStudent');
  const awardPoints=$('awardPoints');
  const awardBadge=$('awardBadge');
  const awardBtn=$('awardBtn');
  const tierStudent=$('tierStudent');
  const tierLevel=$('tierLevel');
  const applyTierBtn=$('applyTierBtn');
  const psychometricUpload=$('psychometricUpload');
  const psychometricDeadline=$('psychometricDeadline');
  const schedulePsychometric=$('schedulePsychometric');
  const viewAssessments=$('viewAssessments');
  const assessmentList=$('assessmentList');
  const resStudent=$('resStudent');
  const resType=$('resType');
  const allocateResBtn=$('allocateResBtn');
  const allocationList=$('allocationList');
  const labBookingNote=$('labBookingNote');
  const approveLabBtn=$('approveLabBtn');
  const grantNote=$('grantNote');
  const approveGrantBtn=$('approveGrantBtn');
  const labGrantList=$('labGrantList');
  const mentorNameInput=$('mentorNameInput');
  const mentoree=$('mentoree');
  const assignMentorBtn=$('assignMentorBtn');
  const mentorshipList=$('mentorshipList');
  const seminarTitle=$('seminarTitle');
  const seminarDate=$('seminarDate');
  const seminarTier=$('seminarTier');
  const createSeminarBtn=$('createSeminarBtn');
  const seminarList=$('seminarList');
  const downloadBtn=$('downloadBtn');
  const notifyMsg=$('notifyMsg');
  const broadcastBtn=$('broadcastBtn');
  const notificationList=$('notificationList');
  const submissionReviewList=$('submissionReviewList');
  // KPIs and exports/filters
  const kpiStudents=$('kpiStudents');
  const kpiSubmissionsPending=$('kpiSubmissionsPending');
  const kpiSeminars=$('kpiSeminars');
  const exportStudentsBtn=$('exportStudentsBtn');
  const exportSubmissionsBtn=$('exportSubmissionsBtn');
  const exportSeminarsBtn=$('exportSeminarsBtn');
  const submissionSearch=$('submissionSearch');
  const submissionStatusFilter=$('submissionStatusFilter');

  function getDB(){ return MBAuth.getDB(); }
  function setDB(db){ MBAuth.setDB(db); window.dispatchEvent(new StorageEvent('storage', {key:'mb_db_v1'})); }

  function renderStudents(){
    const db=getDB();
    const students=db.users.filter(u=>u.role==='student');
    studentList.innerHTML='';
    awardStudent.innerHTML='';
    tierStudent.innerHTML='';
    resStudent.innerHTML='';
    mentoree.innerHTML='';

    students.forEach(st=>{
      const li=document.createElement('li');
      li.innerHTML = `<div><strong>${st.name}</strong><div class="muted">${st.email} • ${st.tier} • ${st.points} pts</div></div>`;
      studentList.appendChild(li);

      const opt1=new Option(st.name, st.id); awardStudent.add(opt1);
      const opt2=new Option(st.name, st.id); tierStudent.add(opt2);
      const opt3=new Option(st.name, st.id); resStudent.add(opt3);
      const opt4=new Option(st.name, st.id); mentoree.add(opt4);
    });
  }

  function renderKPIs(){
    const db=getDB();
    const students=db.users.filter(u=>u.role==='student').length;
    const pending=(db.events.submissions||[]).filter(s=>s.status!=='reviewed').length;
    const seminars=(db.seminars||[]).length;
    if (kpiStudents) kpiStudents.textContent = String(students);
    if (kpiSubmissionsPending) kpiSubmissionsPending.textContent = String(pending);
    if (kpiSeminars) kpiSeminars.textContent = String(seminars);
  }

  function award(){
    const uid = awardStudent.value;
    const pts = parseInt(awardPoints.value||'0',10) || 0;
    const badge = (awardBadge.value||'').trim();
    MBAuth.awardToStudent(uid,{points:pts,badge});
    MBAuth.pushNotification(uid, `Awarded ${pts} pts${badge?` • Badge: ${badge}`:''}.`);
    awardBadge.value=''; awardPoints.value='10';
    renderStudents(); renderNotifications(); toast('Awarded');
  }

  function applyTier(){
    const uid=tierStudent.value; const tier=tierLevel.value;
    const db=getDB();
    const st=db.users.find(u=>u.id===uid);
    if(!st) return;
    st.tier=tier; setDB(db);
    MBAuth.pushNotification(uid, `Congratulations! You have unlocked ${tier}!`);
    renderStudents(); renderNotifications(); toast('Tier updated');
  }

  function scheduleTest(){
    const db=getDB();
    const file=psychometricUpload.files[0]?.name||'';
    const deadline=psychometricDeadline.value||'';
    db.events.assessments.push({ id:'a'+Date.now(), title:'Psychometric Test', file, deadline });
    setDB(db); toast('Scheduled');
  }

  function listAssessments(){
    const db=getDB(); assessmentList.innerHTML='';
    (db.events.assessments||[]).forEach(a=>{ const li=document.createElement('li'); li.innerHTML=`<div><strong>${a.title}</strong><div class=\"muted\">Deadline: ${a.deadline||'-'}</div></div>`; assessmentList.appendChild(li); });
    if(!assessmentList.children.length){ const li=document.createElement('li'); li.innerHTML='<span class="muted">No assessments.</span>'; assessmentList.appendChild(li); }
  }

  function allocateResource(){
    const uid=resStudent.value; const resource=resType.value;
    const db=getDB();
    db.events.allocations.push({ id:'al'+Date.now(), sid:uid, resource, date:new Date().toISOString().slice(0,10) });
    const st=db.users.find(u=>u.id===uid); if(st){ st.unlockedTools = Array.from(new Set([...(st.unlockedTools||[]), resource])); }
    db.notifications.push({ id:'n'+Date.now(), audience:uid, message:`${resource} access unlocked.` });
    setDB(db); renderAllocations(); toast('Allocated');
  }

  function renderAllocations(){
    const db=getDB(); allocationList.innerHTML='';
    (db.events.allocations||[]).slice().reverse().forEach(a=>{
      const st=(db.users.find(u=>u.id===a.sid)||{}).name||a.sid;
      const li=document.createElement('li'); li.innerHTML=`<div><strong>${st}</strong><div class=\"muted\">${a.resource}</div></div><div class=\"muted\">${a.date}</div>`; allocationList.appendChild(li);
    });
  }

  function approveLab(){
    const note=(labBookingNote.value||'').trim(); if(!note) return;
    const uid=(note.split(',')[0]||'').trim(); const db=getDB();
    db.events.bookings.push({ id:'bk'+Date.now(), sid:uid, note, type:'lab', approved:true, date:new Date().toISOString().slice(0,10) });
    db.notifications.push({ id:'n'+Date.now(), audience:uid, message:`Lab booking approved: ${note}` });
    setDB(db); renderLabGrants(); labBookingNote.value=''; toast('Lab approved');
  }

  function approveGrant(){
    const note=(grantNote.value||'').trim(); if(!note) return;
    const uid=(note.split(',')[0]||'').trim(); const db=getDB();
    db.events.bookings.push({ id:'gr'+Date.now(), sid:uid, note, type:'grant', approved:true, date:new Date().toISOString().slice(0,10) });
    db.notifications.push({ id:'n'+Date.now(), audience:uid, message:`Grant approved: ${note}` });
    setDB(db); renderLabGrants(); grantNote.value=''; toast('Grant approved');
  }

  function renderLabGrants(){
    const db=getDB(); labGrantList.innerHTML='';
    (db.events.bookings||[]).slice().reverse().forEach(b=>{ const li=document.createElement('li'); li.innerHTML=`<div><strong>${b.type.toUpperCase()}</strong><div class=\"muted\">${b.note}</div></div><div class=\"muted\">${b.date||''}</div>`; labGrantList.appendChild(li); });
  }

  function assignMentor(){
    const uid=mentoree.value; const name=(mentorNameInput.value||'').trim(); if(!uid||!name){ toast('Provide mentor name'); return; }
    const db=getDB();
    const st=db.users.find(u=>u.id===uid); if(!st) return;
    st.mentor = { name, contact: 'mailto:mentor@example.com' };
    db.events.messages.push({ id:'m'+Date.now(), sid:uid, from:'Admin', type:'mentor', text:`Mentor assigned: ${name}`, date:new Date().toISOString().slice(0,10) });
    db.notifications.push({ id:'n'+Date.now(), audience:uid, message:`New mentor assigned: ${name}` });
    setDB(db); renderMentorships(); mentorNameInput.value=''; toast('Mentor assigned');
  }

  function renderMentorships(){
    const db=getDB(); mentorshipList.innerHTML='';
    db.users.filter(u=>u.role==='student' && u.mentor).forEach(u=>{
      const li=document.createElement('li'); li.innerHTML=`<div><strong>${u.name}</strong><div class=\"muted\">${u.mentor.name}</div></div>`; mentorshipList.appendChild(li);
    });
  }

  function createSeminar(){
    const title=(seminarTitle.value||'').trim(); const date=seminarDate.value||''; const tier=seminarTier.value;
    if(!title||!date){ toast('Provide title and date'); return; }
    const db=getDB(); db.seminars.push({ id:'e'+Date.now(), title, date, tier }); setDB(db);
    renderSeminars(); seminarTitle.value=''; seminarDate.value=''; toast('Seminar created');
  }

  function renderSeminars(){
    const db=getDB(); seminarList.innerHTML='';
    (db.seminars||[]).slice().reverse().forEach(e=>{ const li=document.createElement('li'); li.innerHTML=`<div><strong>${e.title}</strong><div class=\"muted\">${e.tier} • ${e.date}</div></div>`; seminarList.appendChild(li); });
  }

  function downloadReport(){
    const blob = new Blob([JSON.stringify(getDB(), null, 2)], {type:'application/json'});
    const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='mb-report.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),800);
  }

  function broadcast(){
    const msg=(notifyMsg.value||'').trim(); if(!msg) return; MBAuth.pushNotification('all', msg); notifyMsg.value=''; renderNotifications(); toast('Broadcast sent');
  }

  function renderNotifications(){
    const db=getDB(); notificationList.innerHTML='';
    (db.notifications||[]).slice().reverse().forEach(n=>{ const li=document.createElement('li'); li.innerHTML=`<div><strong>${(n.audience+'').toUpperCase()}</strong><div class=\"muted\">${n.message}</div></div>`; notificationList.appendChild(li); });
  }

  function renderSubmissionReview(){
    submissionReviewList.innerHTML='';
    const db=getDB();
    let list=(db.events.submissions||[]);
    const q=(submissionSearch?.value||'').toLowerCase();
    const status=submissionStatusFilter?.value||'all';
    if (status!=='all') list=list.filter(s=> status==='pending' ? s.status!=='reviewed' : s.status==='reviewed');
    if (q) list=list.filter(s=>{
      const u=db.users.find(u=>u.id===s.sid) || {name:s.sid};
      return (u.name.toLowerCase().includes(q) || (s.notes||'').toLowerCase().includes(q));
    });
    if(!list.length){ const li=document.createElement('li'); li.innerHTML='<span class="muted">No submissions.</span>'; submissionReviewList.appendChild(li); return; }
    list.forEach(s=>{
      const st=(db.users.find(u=>u.id===s.sid)||{name:s.sid});
      const li=document.createElement('li');
      const left=document.createElement('div'); left.innerHTML=`<strong>${st.name}</strong><div class=\"muted\">${s.notes||''}</div>`;
      const right=document.createElement('div'); right.style.display='flex'; right.style.gap='.4rem';
      const open=document.createElement('a'); open.className='btn outline'; open.textContent='Open'; open.href=s.link; open.target='_blank';
      const pts=document.createElement('input'); pts.type='number'; pts.placeholder='Points'; pts.style.width='90px';
      const badge=document.createElement('input'); badge.type='text'; badge.placeholder='Badge'; badge.style.width='140px';
      const fb=document.createElement('input'); fb.type='text'; fb.placeholder='Feedback'; fb.style.width='180px';
      const approve=document.createElement('button'); approve.className='btn success'; approve.textContent='Approve';
      approve.addEventListener('click',()=>{
        const givePts=parseInt(pts.value||'0',10)||0; const giveBadge=(badge.value||'').trim(); const note=(fb.value||'').trim();
        if (givePts>0) MBAuth.awardToStudent(s.sid,{points:givePts});
        if (giveBadge) MBAuth.awardToStudent(s.sid,{badge:giveBadge});
        const db2=getDB(); const rec=db2.events.submissions.find(x=>x.id===s.id); if (rec) rec.status='reviewed';
        db2.notifications.push({ id:'n'+Date.now(), audience:s.sid, message:`Submission approved${givePts?` (+${givePts} pts)`:''}${giveBadge?` • Badge: ${giveBadge}`:''}.` });
        if (note) db2.events.messages.push({ id:'m'+Date.now(), sid:s.sid, from:'Admin', type:'admin', text:note, date:new Date().toISOString().slice(0,10) });
        setDB(db2); renderSubmissionReview(); renderStudents(); toast('Approved');
      });
      const reject=document.createElement('button'); reject.className='btn'; reject.textContent='Reject';
      reject.addEventListener('click',()=>{
        const note=(fb.value||'Submission needs improvement.').trim();
        const db2=getDB(); const rec=db2.events.submissions.find(x=>x.id===s.id); if (rec) rec.status='reviewed';
        db2.notifications.push({ id:'n'+Date.now(), audience:s.sid, message:`Submission reviewed: ${note}` });
        db2.events.messages.push({ id:'m'+Date.now(), sid:s.sid, from:'Admin', type:'admin', text:note, date:new Date().toISOString().slice(0,10) });
        setDB(db2); renderSubmissionReview(); toast('Rejected');
      });
      right.appendChild(open); right.appendChild(pts); right.appendChild(badge); right.appendChild(fb); right.appendChild(approve); right.appendChild(reject);
      li.appendChild(left); li.appendChild(right); submissionReviewList.appendChild(li);
    });
  }

  function boot(){
    renderStudents();
    renderKPIs();
    renderAllocations();
    renderLabGrants();
    renderMentorships();
    renderSeminars();
    renderNotifications();
    renderSubmissionReview();

    logoutBtn.addEventListener('click', ()=>{ MBAuth.logout(); window.location.href='login.html'; });
    awardBtn.addEventListener('click', award);
    applyTierBtn.addEventListener('click', applyTier);
    schedulePsychometric.addEventListener('click', scheduleTest);
    viewAssessments.addEventListener('click', listAssessments);
    allocateResBtn.addEventListener('click', allocateResource);
    approveLabBtn.addEventListener('click', approveLab);
    approveGrantBtn.addEventListener('click', approveGrant);
    assignMentorBtn.addEventListener('click', assignMentor);
    createSeminarBtn.addEventListener('click', createSeminar);
    downloadBtn.addEventListener('click', downloadReport);
    broadcastBtn.addEventListener('click', broadcast);

    if (exportStudentsBtn) exportStudentsBtn.addEventListener('click', ()=>{
      const db=getDB();
      const rows=[["id","name","email","tier","points","badges"]];
      db.users.filter(u=>u.role==='student').forEach(u=>{
        rows.push([u.id, u.name, u.email, u.tier, u.points, (u.badges||[]).join('|')]);
      });
      exportCSV('students.csv', rows);
    });

    if (exportSubmissionsBtn) exportSubmissionsBtn.addEventListener('click', ()=>{
      const db=getDB();
      const rows=[["id","student","sid","status","date","notes","link"]];
      (db.events.submissions||[]).forEach(s=>{
        const st=(db.users.find(u=>u.id===s.sid)||{name:s.sid});
        rows.push([s.id, st.name, s.sid, s.status, s.date||'', (s.notes||'').replace(/\n/g,' '), s.link||'']);
      });
      exportCSV('submissions.csv', rows);
    });

    if (exportSeminarsBtn) exportSeminarsBtn.addEventListener('click', ()=>{
      const db=getDB();
      const rows=[["id","title","date","tier"]];
      (db.seminars||[]).forEach(e=> rows.push([e.id, e.title, e.date||'', e.tier]));
      exportCSV('seminars.csv', rows);
    });

    if (submissionSearch) submissionSearch.addEventListener('input', renderSubmissionReview);
    if (submissionStatusFilter) submissionStatusFilter.addEventListener('change', renderSubmissionReview);

    window.addEventListener('storage', (e)=>{ if (e.key==='mb_db_v1') { renderStudents(); renderKPIs(); renderAllocations(); renderLabGrants(); renderMentorships(); renderSeminars(); renderNotifications(); renderSubmissionReview(); } });
  }

  boot();
})();
