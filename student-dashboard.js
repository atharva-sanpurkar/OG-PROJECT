// student-dashboard.js - Student dashboard controller
(function(){
  const $ = (id)=>document.getElementById(id);
  const toast=(m)=>{const t=$('toast');if(!t)return; t.textContent=m; t.style.display='block'; setTimeout(()=>t.style.display='none',2000)};

  // Session guard
  const me = MBAuth.getCurrentUser();
  if (!me || me.role !== 'student') { window.location.href='login.html'; return; }

  // UI refs
  const sessionInfo=$('sessionInfo');
  const logoutBtn=$('logoutBtn');
  const notifList=$('notifList');
  const stName=$('stName');
  const stEmail=$('stEmail');
  const stTier=$('stTier');
  const stPoints=$('stPoints');
  const stRelax=$('stRelax');
  const stBadges=$('stBadges');
  const stTools=$('stTools');
  const progressText=$('progressText');
  const progressBar=$('progressBar');
  const pointsChartEl=$('pointsChart');
  const mentorName=$('mentorName');
  const mentorContact=$('mentorContact');
  const taskList=$('taskList');
  const resourceList=$('resourceList');
  const guidanceList=$('guidanceList');
  const seminarList=$('seminarList');
  const podsList=$('podsList');
  const oppList=$('oppList');
  const bookingList=$('bookingList');
  const submissionList=$('submissionList');
  const messageList=$('messageList');
  const rsvpList=$('rsvpList');
  const submitProjectBtn=$('submitProjectBtn');
  const projectLink=$('projectLink');
  const projectNotes=$('projectNotes');
  const exportBookingsBtn=$('exportBookingsBtn');
  const rsvpNextBtn=$('rsvpNextBtn');
  const quickSubmitBtn=$('quickSubmitBtn');
  const viewMentorBtn=$('viewMentorBtn');
  const leaderboardList=$('leaderboardList');
  const startPsychometricBtn=$('startPsychometricBtn');
  const tierBenefits=$('tierBenefits');

  function getDB(){ return MBAuth.getDB(); }
  function setDB(db){ MBAuth.setDB(db); }

  function renderSession(){
    const sess = MBAuth.getSession();
    if (!sess) return;
    const left = Math.max(0, Math.floor((sess.expiresAt - Date.now())/3600000));
    sessionInfo.textContent = `Session: ${me.email} • ${left}h left`;
  }

  function renderLeaderboard(){
    leaderboardList.innerHTML='';
    const db=getDB();
    const top = db.users.filter(u=>u.role==='student').sort((a,b)=>b.points-a.points).slice(0,5);
    top.forEach((u,i)=>{
      const li=document.createElement('li');
      li.innerHTML = `<div><strong>#${i+1} ${u.name}</strong><div class=\"muted\">${u.tier} • ${u.points} pts</div></div>`;
      leaderboardList.appendChild(li);
    });
    if (!leaderboardList.children.length){ const li=document.createElement('li'); li.innerHTML='<span class="muted">No data.</span>'; leaderboardList.appendChild(li); }
  }

  function renderTierBenefits(){
    const tierData = {
      'Tier 1': {
        title: 'Entry-Level (Tier 1 – Beginner Access)',
        description: 'For all students who express interest in building projects',
        benefits: [
          'Access to free/open-source software (basic coding tools, GitHub free, free Colab)',
          'Beginner-friendly workshops & tutorials (conducted by seniors/faculty)',
          'Access to virtual labs or small starter kits (like basic Arduino boards, sensors) on a borrowing system'
        ],
        purpose: 'To remove the first barrier and give every motivated student a chance to start experimenting',
        evaluation: 'Students who show consistency (attend workshops, submit small prototypes) can progress to Tier 2',
        requirements: 'Complete psychometric test and show interest in building projects'
      },
      'Tier 2': {
        title: 'Intermediate-Level (Tier 2 – Motivated Builders)',
        description: 'For students who show active participation and some tangible output',
        benefits: [
          'Access to college-subsidized IoT/electronics kits for a fixed duration',
          'Mentorship support (faculty + senior student groups)',
          'Access to select premium tools/licenses (e.g., temporary Colab Pro, GitHub Copilot, or Coursera/Udemy courses)',
          'Reserved space in the makerspace/lab for working on projects'
        ],
        purpose: 'To nurture the serious learners who are willing to invest time in building meaningful projects',
        evaluation: 'Students submit progress reports or showcase prototypes → this filters motivated ones further into Tier 3',
        requirements: 'Mini projects, hackathon participation, idea submission, consistent workshop attendance'
      },
      'Tier 3': {
        title: 'Advanced-Level (Tier 3 – High-Potential Innovators)',
        description: 'For students who complete projects in Tier 2 and show strong initiative',
        benefits: [
          'Full access to premium subscriptions (Colab Pro+, GitHub Copilot Enterprise, LinkedIn Learning, etc.)',
          'Priority access to expensive hardware/resources (3D printers, advanced IoT sensors, drones)',
          'Dedicated mentorship (faculty + external industry mentors)',
          'Eligibility for funding/sponsorship (college innovation fund, incubation center)'
        ],
        purpose: 'To incubate innovators who can create impactful, real-world solutions',
        evaluation: 'Create flagship projects that bring visibility to the university',
        requirements: 'Complete Tier 2 projects, publish code, present projects, win hackathons, or demonstrate real problem-solving'
      }
    };

    const currentTierData = tierData[me.tier];
    if (!currentTierData) return;

    tierBenefits.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <h3 style="color: var(--tier); margin: 0 0 0.5rem 0;">${currentTierData.title}</h3>
        <p style="margin: 0 0 1rem 0; font-style: italic;">${currentTierData.description}</p>
        
        <div style="margin-bottom: 1rem;">
          <h4 style="margin: 0 0 0.5rem 0;">What You Get:</h4>
          <ul style="margin: 0; padding-left: 1.2rem;">
            ${currentTierData.benefits.map(benefit => `<li style="margin-bottom: 0.3rem;">${benefit}</li>`).join('')}
          </ul>
        </div>
        
        <div style="margin-bottom: 1rem;">
          <h4 style="margin: 0 0 0.5rem 0;">Purpose:</h4>
          <p style="margin: 0;">${currentTierData.purpose}</p>
        </div>
        
        <div style="margin-bottom: 1rem;">
          <h4 style="margin: 0 0 0.5rem 0;">Requirements:</h4>
          <p style="margin: 0;">${currentTierData.requirements}</p>
        </div>
        
        <div>
          <h4 style="margin: 0 0 0.5rem 0;">Evaluation/Next Steps:</h4>
          <p style="margin: 0;">${currentTierData.evaluation}</p>
        </div>
      </div>
      
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-top: 1.5rem;">
        ${Object.entries(tierData).map(([tier, data]) => `
          <div style="padding: 1rem; border: 2px solid ${me.tier === tier ? 'var(--tier)' : 'var(--border)'}; border-radius: 0.6rem; background: ${me.tier === tier ? 'rgba(var(--tier-rgb, 79, 156, 255), 0.1)' : 'var(--elev)'};">
            <h4 style="margin: 0 0 0.5rem 0; color: ${me.tier === tier ? 'var(--tier)' : 'var(--text)'};">${tier}</h4>
            <p style="font-size: 0.9rem; margin: 0; color: var(--muted);">${data.description}</p>
            ${me.tier === tier ? '<div style="margin-top: 0.5rem; font-weight: 600; color: var(--tier);">Current Tier</div>' : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderProfile(){
    stName.textContent = me.name;
    stEmail.textContent = me.email;
    stTier.textContent = me.tier;
    stPoints.textContent = me.points;
    stRelax.textContent = (me.attendanceRelaxation||0) + '%';
    stBadges.innerHTML = '';
    (me.badges||[]).forEach(b=>{
      const tag=document.createElement('span'); tag.className='badge'; tag.textContent=b; stBadges.appendChild(tag);
    });
    stTools.innerHTML='';
    (me.unlockedTools||[]).forEach(t=>{ const el=document.createElement('span'); el.className='badge'; el.textContent=t; stTools.appendChild(el); });
    // mentor
    mentorName.textContent = (me.mentor && me.mentor.name) || '-';
    mentorContact.textContent = (me.mentor && me.mentor.contact) || '';

    // tier progress
    const cfg = MBAuth.getTierCfg(me.tier);
    let pct=100, label='Max tier achieved';
    if (cfg.nextTier){
      const clamped = Math.max(0, Math.min(cfg.next - cfg.min, me.points - cfg.min));
      pct = Math.round((clamped/(cfg.next - cfg.min))*100);
      label = `${me.points - cfg.min} / ${cfg.next - cfg.min} pts to ${cfg.nextTier}`;
    }
    progressText.textContent = label;
    progressBar.style.width = pct+'%';

    // Chart: show last 6 milestones of points growth (simulated from current)
    if (window.Chart && pointsChartEl) {
      const base = Math.max(0, me.points - 100);
      const data = [base, base + Math.floor((me.points-base)*0.3), base + Math.floor((me.points-base)*0.55), base + Math.floor((me.points-base)*0.7), base + Math.floor((me.points-base)*0.85), me.points];
      if (window.__pointsChart) { window.__pointsChart.data.datasets[0].data = data; window.__pointsChart.update(); }
      else {
        window.__pointsChart = new Chart(pointsChartEl.getContext('2d'), {
          type: 'line',
          data: { labels: ['T-5','T-4','T-3','T-2','T-1','Now'], datasets: [{ label:'Points', data, borderColor:'#4f9cff', backgroundColor:'rgba(79,156,255,.2)', tension:.3, fill:true }] },
          options: { plugins:{legend:{display:false}}, scales:{ x:{ ticks:{ color:'#98a2b3' } }, y:{ ticks:{ color:'#98a2b3' } } } }
        });
      }
    }

    // Apply tier accent classes on document
    document.body.classList.remove('tier-1','tier-2','tier-3');
    if (me.tier==='Tier 1') document.body.classList.add('tier-1');
    else if (me.tier==='Tier 2') document.body.classList.add('tier-2');
    else document.body.classList.add('tier-3');
  }

  function runPsychometricTest(){
    const db=getDB();
    
    // Comprehensive psychometric test with maths, reasoning, and personality questions
    const questions = [
      // Math Questions
      { type: 'math', question: 'What is 15% of 240?', answer: 36, options: ['30', '36', '42', '48'] },
      { type: 'math', question: 'If x + 7 = 15, what is x?', answer: 8, options: ['6', '7', '8', '9'] },
      { type: 'math', question: 'What is the next number in the sequence: 2, 6, 18, 54, ?', answer: 162, options: ['108', '144', '162', '216'] },
      
      // Reasoning Questions
      { type: 'reasoning', question: 'All roses are flowers. Some flowers fade quickly. Therefore:', answer: 'Some roses may fade quickly', options: ['All roses fade quickly', 'No roses fade quickly', 'Some roses may fade quickly', 'All flowers are roses'] },
      { type: 'reasoning', question: 'If it rains, the ground gets wet. The ground is wet. What can we conclude?', answer: 'It may have rained', options: ['It definitely rained', 'It did not rain', 'It may have rained', 'The ground is always wet'] },
      { type: 'reasoning', question: 'Which word does not belong: Python, Java, HTML, C++', answer: 'HTML', options: ['Python', 'Java', 'HTML', 'C++'] },
      
      // Work Preference Questions
      { type: 'personality', question: 'Rate your preference for working in teams (1-5)', answer: null, options: ['1', '2', '3', '4', '5'] },
      { type: 'personality', question: 'Rate your preference for structured planning (1-5)', answer: null, options: ['1', '2', '3', '4', '5'] },
      { type: 'personality', question: 'Rate your ability to focus on complex problems (1-5)', answer: null, options: ['1', '2', '3', '4', '5'] },
      { type: 'personality', question: 'Rate your interest in learning new technologies (1-5)', answer: null, options: ['1', '2', '3', '4', '5'] }
    ];
    
    let totalScore = 0;
    let mathScore = 0;
    let reasoningScore = 0;
    let personalityScore = 0;
    
    // Create a modal-like interface for better UX
    const testModal = document.createElement('div');
    testModal.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
      background: rgba(0,0,0,0.8); display: flex; align-items: center; 
      justify-content: center; z-index: 1000;
    `;
    
    const testContent = document.createElement('div');
    testContent.style.cssText = `
      background: white; padding: 2rem; border-radius: 12px; 
      max-width: 600px; width: 90%; max-height: 80vh; overflow-y: auto;
    `;
    
    let currentQuestion = 0;
    
    function showQuestion() {
      if (currentQuestion >= questions.length) {
        // Calculate final scores
        const mathQuestions = questions.filter(q => q.type === 'math').length;
        const reasoningQuestions = questions.filter(q => q.type === 'reasoning').length;
        const personalityQuestions = questions.filter(q => q.type === 'personality').length;
        
        // Calculate bonus based on performance
        let bonus = 0;
        const mathPercentage = mathScore / mathQuestions;
        const reasoningPercentage = reasoningScore / reasoningQuestions;
        const personalityAverage = personalityScore / personalityQuestions;
        
        // Tier-based scoring
        const overallPerformance = (mathPercentage + reasoningPercentage) / 2;
        if (overallPerformance >= 0.8 && personalityAverage >= 4) bonus = 60;
        else if (overallPerformance >= 0.6 && personalityAverage >= 3.5) bonus = 40;
        else if (overallPerformance >= 0.4 && personalityAverage >= 3) bonus = 25;
        else bonus = 15;
        
        const st = db.users.find(u=>u.id===me.id);
        if (st) { st.points += bonus; }
        
        db.notifications.push({ 
          id:'n'+Date.now(), 
          audience:me.id, 
          message:`Psychometric test complete! Math: ${Math.round(mathPercentage*100)}%, Reasoning: ${Math.round(reasoningPercentage*100)}%, +${bonus} pts awarded.` 
        });
        
        MBAuth.setDB(db);
        Object.assign(me, st);
        renderProfile(); renderNotifications(); 
        
        document.body.removeChild(testModal);
        toast('Psychometric test completed successfully!');
        return;
      }
      
      const q = questions[currentQuestion];
      testContent.innerHTML = `
        <h3>Question ${currentQuestion + 1} of ${questions.length}</h3>
        <p><strong>${q.type.toUpperCase()}:</strong> ${q.question}</p>
        <div style="margin: 1rem 0;">
          ${q.options.map((option, idx) => `
            <label style="display: block; margin: 0.5rem 0; cursor: pointer;">
              <input type="radio" name="answer" value="${option}" style="margin-right: 0.5rem;">
              ${option}
            </label>
          `).join('')}
        </div>
        <div style="display: flex; gap: 1rem; margin-top: 2rem;">
          <button id="prevBtn" class="btn outline" ${currentQuestion === 0 ? 'disabled' : ''}>Previous</button>
          <button id="nextBtn" class="btn primary">Next</button>
        </div>
        <div style="margin-top: 1rem; text-align: center;">
          <button id="cancelBtn" class="btn outline">Cancel Test</button>
        </div>
      `;
      
      // Add event listeners
      const nextBtn = testContent.querySelector('#nextBtn');
      const prevBtn = testContent.querySelector('#prevBtn');
      const cancelBtn = testContent.querySelector('#cancelBtn');
      
      nextBtn.addEventListener('click', () => {
        const selected = testContent.querySelector('input[name="answer"]:checked');
        if (!selected) {
          alert('Please select an answer before proceeding.');
          return;
        }
        
        const answer = selected.value;
        const q = questions[currentQuestion];
        
        // Score the answer
        if (q.type === 'math' || q.type === 'reasoning') {
          if (answer == q.answer) {
            if (q.type === 'math') mathScore++;
            else reasoningScore++;
          }
        } else if (q.type === 'personality') {
          personalityScore += parseInt(answer);
        }
        
        currentQuestion++;
        showQuestion();
      });
      
      prevBtn.addEventListener('click', () => {
        if (currentQuestion > 0) {
          currentQuestion--;
          showQuestion();
        }
      });
      
      cancelBtn.addEventListener('click', () => {
        document.body.removeChild(testModal);
      });
    }
    
    testModal.appendChild(testContent);
    document.body.appendChild(testModal);
    showQuestion();
  }

  function renderProfile(){
    stName.textContent = me.name;
    stEmail.textContent = me.email;
    stTier.textContent = me.tier;
    stPoints.textContent = me.points;
    stRelax.textContent = (me.attendanceRelaxation||0) + '%';
    stBadges.innerHTML = '';
    (me.badges||[]).forEach(b=>{
      const tag=document.createElement('span'); tag.className='badge'; tag.textContent=b; stBadges.appendChild(tag);
    });
    stTools.innerHTML='';
    (me.unlockedTools||[]).forEach(t=>{ const el=document.createElement('span'); el.className='badge'; el.textContent=t; stTools.appendChild(el); });
    // mentor
    mentorName.textContent = (me.mentor && me.mentor.name) || '-';
    mentorContact.textContent = (me.mentor && me.mentor.contact) || '';

    // tier progress
    const cfg = MBAuth.getTierCfg(me.tier);
    let pct=100, label='Max tier achieved';
    if (cfg.nextTier){
      const clamped = Math.max(0, Math.min(cfg.next - cfg.min, me.points - cfg.min));
      pct = Math.round((clamped/(cfg.next - cfg.min))*100);
      label = `${me.points - cfg.min} / ${cfg.next - cfg.min} pts to ${cfg.nextTier}`;
    }
    progressText.textContent = label;
    progressBar.style.width = pct+'%';

    // Chart: show last 6 milestones of points growth (simulated from current)
    if (window.Chart && pointsChartEl) {
      const base = Math.max(0, me.points - 100);
      const data = [base, base + Math.floor((me.points-base)*0.3), base + Math.floor((me.points-base)*0.55), base + Math.floor((me.points-base)*0.7), base + Math.floor((me.points-base)*0.85), me.points];
      if (window.__pointsChart) { window.__pointsChart.data.datasets[0].data = data; window.__pointsChart.update(); }
      else {
        window.__pointsChart = new Chart(pointsChartEl.getContext('2d'), {
          type: 'line',
          data: { labels: ['T-5','T-4','T-3','T-2','T-1','Now'], datasets: [{ label:'Points', data, borderColor:'#4f9cff', backgroundColor:'rgba(79,156,255,.2)', tension:.3, fill:true }] },
          options: { plugins:{legend:{display:false}}, scales:{ x:{ ticks:{ color:'#98a2b3' } }, y:{ ticks:{ color:'#98a2b3' } } } }
        });
      }
    }

    // Apply tier accent classes on document
    document.body.classList.remove('tier-1','tier-2','tier-3');
    if (me.tier==='Tier 1') document.body.classList.add('tier-1');
    else if (me.tier==='Tier 2') document.body.classList.add('tier-2');
    else document.body.classList.add('tier-3');
  }

  function renderNotifications(){
    notifList.innerHTML = '';
    const db = getDB();
    (db.notifications||[]).filter(n=> n.audience==='all' || n.audience===me.tier || n.audience===me.id)
      .forEach(n=>{ const li=document.createElement('li'); li.innerHTML = `<div><strong>Notice</strong><div class="muted">${n.message}</div></div>`; notifList.appendChild(li); });
    if (!notifList.children.length){ const li=document.createElement('li'); li.innerHTML='<span class="muted">No notifications.</span>'; notifList.appendChild(li); }
  }

  function renderTasks(){
    taskList.innerHTML='';
    const db=getDB();
    const my = (db.studentTasks||{})[me.id]||[];
    const map = new Map(db.tasks.map(t=>[t.id,t]));
    my.forEach(st=>{
      const t = map.get(st.id) || {title:st.id, points:0, milestone:false};
      const li=document.createElement('li');
      li.innerHTML = `<div><strong>${t.title}</strong><div class="muted">${t.points} pts • ${t.milestone?'Milestone':'Task'}</div></div><div class="badge">${st.status.replace('_',' ')}</div>`;
      taskList.appendChild(li);
    });
  }

  function renderResources(){
    resourceList.innerHTML='';
    const db=getDB();
    (db.resources||[]).forEach(r=>{
      const li=document.createElement('li');
      li.innerHTML = `<div><strong>${r.title}</strong><div class="muted">${r.type}</div></div><a class="btn outline" href="${r.url}" target="_blank" rel="noopener">Open</a>`;
      resourceList.appendChild(li);
    });
  }

  function renderGuidance(){
    guidanceList.innerHTML='';
    if (me.tier==='Tier 1') {
      [['Intro to Coding (YouTube)','video'], ['Basics of IoT (MOOC)','course'], ['Beginner Workshops','workshop'], ['Arduino Basics','tutorial']]
        .forEach(([t,typ])=>{ const li=document.createElement('li'); li.innerHTML=`<div><strong>${t}</strong><div class="muted">${typ}</div></div>`; guidanceList.appendChild(li); });
    } else if (me.tier==='Tier 2') {
      [['Full-Stack CRUD App','project'], ['Weekly Hackathon','event'], ['IoT Kit Projects','hardware'], ['Mentorship Sessions','mentoring']]
        .forEach(([t,typ])=>{ const li=document.createElement('li'); li.innerHTML=`<div><strong>${t}</strong><div class="muted">${typ}</div></div>`; guidanceList.appendChild(li); });
    } else {
      [['Open Source Contribution','research'], ['AI/ML Advanced Track','course']]
        .forEach(([t,typ])=>{ const li=document.createElement('li'); li.innerHTML=`<div><strong>${t}</strong><div class="muted">${typ}</div></div>`; guidanceList.appendChild(li); });
    }
    // scheduled assessments
    const db=getDB();
    (db.events.assessments||[]).forEach(a=>{
      const li=document.createElement('li');
      const btn=document.createElement('button'); btn.className='btn'; btn.textContent='Start';
      btn.addEventListener('click',()=>{
        db.events.submissions.push({ id:'s'+Date.now(), sid:me.id, link:'#assessment', notes:`${a.title} submitted`, date:new Date().toISOString().slice(0,10), status:'submitted' });
        db.notifications.push({ id:'n'+Date.now(), audience:me.id, message:`${a.title} submitted for review.` });
        setDB(db); renderSubmissions(); renderNotifications(); toast('Assessment submitted');
      });
      li.innerHTML = `<div><strong>${a.title}</strong><div class="muted">Deadline: ${a.deadline||'-'}</div></div>`;
      li.appendChild(btn);
      guidanceList.appendChild(li);
    });
  }

  function renderSeminars(){
    seminarList.innerHTML='';
    const db=getDB();
    (db.seminars||[]).filter(e=>e.tier===me.tier).forEach(e=>{
      const li=document.createElement('li');
      const btn=document.createElement('button'); btn.className='btn'; btn.textContent='RSVP';
      btn.addEventListener('click',()=>{
        db.events.rsvps.push({ id:'r'+Date.now(), sid:me.id, eventId:e.id, title:e.title, date:e.date });
        db.notifications.push({ id:'n'+Date.now(), audience:me.id, message:`RSVP confirmed: ${e.title}` });
        setDB(db); renderRSVPs(); renderNotifications();
      });
      li.innerHTML = `<div><strong>${e.title}</strong><div class="muted">${e.date}</div></div>`;
      li.appendChild(btn);
      seminarList.appendChild(li);
    });
  }

  function renderPods(){
    podsList.innerHTML='';
    const db=getDB();
    const myPods = me.pods||[];
    if (!myPods.length){ const li=document.createElement('li'); li.innerHTML='<span class="muted">No pods yet.</span>'; podsList.appendChild(li); return; }
    myPods.forEach(name=>{
      const pod=(db.pods||[]).find(p=>p.name===name);
      const members=(pod?pod.members:[]).map(id=> (db.users.find(u=>u.id===id)||{}).name || id ).join(', ');
      const li=document.createElement('li'); li.innerHTML=`<div><strong>${name}</strong><div class="muted">Members: ${members}</div></div>`; podsList.appendChild(li);
    });
  }

  function renderOpportunities(){
    oppList.innerHTML='';
    const db=getDB();
    if (me.tier!=='Tier 3'){ const li=document.createElement('li'); li.innerHTML='<span class="muted">Opportunities unlock at Tier 3.</span>'; oppList.appendChild(li); return; }
    (db.opportunities||[]).forEach(o=>{ const li=document.createElement('li'); li.innerHTML = `<div><strong>${o.title}</strong></div>`; oppList.appendChild(li); });
  }

  function renderBookings(){
    bookingList.innerHTML='';
    const db=getDB();
    const list=[
      ...db.events.bookings.filter(b=>b.sid===me.id),
      ...db.events.allocations.filter(a=>a.sid===me.id).map(a=>({note:`Allocated: ${a.resource}`, date:a.date, type:'allocation'}))
    ];
    if(!list.length){ const li=document.createElement('li'); li.innerHTML='<span class="muted">No bookings or approvals.</span>'; bookingList.appendChild(li); return; }
    list.forEach(b=>{
      const li=document.createElement('li');
      const left=document.createElement('div');
      const right=document.createElement('div');
      left.innerHTML = `<strong>${(b.type||'info').toUpperCase()}</strong><div class=\"muted\">${b.note||''}</div>`;
      right.innerHTML = `<div class=\"muted\">${b.date||''}</div>`;
      // QR code for lab bookings
      if ((b.type||'').toLowerCase()==='lab') {
        const data = encodeURIComponent(`Booking:${b.note}|Date:${b.date}`);
        const img = document.createElement('img');
        img.src = `https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=${data}`;
        img.alt='QR'; img.style.borderRadius='.3rem'; img.style.border='1px solid var(--border)'; img.style.marginLeft='.5rem';
        right.appendChild(img);
      }
      li.appendChild(left); li.appendChild(right); bookingList.appendChild(li);
    });
  }

  function renderSubmissions(){
    submissionList.innerHTML='';
    const db=getDB();
    const list=db.events.submissions.filter(s=>s.sid===me.id);
    if(!list.length){ const li=document.createElement('li'); li.innerHTML='<span class="muted">No submissions.</span>'; submissionList.appendChild(li); return; }
    list.forEach(s=>{ const li=document.createElement('li'); li.innerHTML=`<div><strong>${s.status.toUpperCase()}</strong><div class=\"muted\">${s.notes||''}</div></div><a class=\"btn outline\" href=\"${s.link}\" target=\"_blank\">Open</a>`; submissionList.appendChild(li); });
  }

  function renderMessages(){
    messageList.innerHTML='';
    const db=getDB();
    const list=db.events.messages.filter(m=>m.sid===me.id);
    if(!list.length){ const li=document.createElement('li'); li.innerHTML='<span class="muted">No messages.</span>'; messageList.appendChild(li); return; }
    list.forEach(m=>{ const li=document.createElement('li'); li.innerHTML=`<div><strong>${m.from}</strong><div class=\"muted\">${m.text}</div></div><div class=\"muted\">${m.date||''}</div>`; messageList.appendChild(li); });
  }

  function renderRSVPs(){
    rsvpList.innerHTML='';
    const db=getDB();
    const list=db.events.rsvps.filter(r=>r.sid===me.id);
    if(!list.length){ const li=document.createElement('li'); li.innerHTML='<span class="muted">No RSVPs.</span>'; rsvpList.appendChild(li); return; }
    list.forEach(r=>{ const li=document.createElement('li'); li.innerHTML=`<div><strong>${r.title}</strong><div class=\"muted\">${r.date||''}</div></div>`; rsvpList.appendChild(li); });
  }

  function submitProject(){
    const link=(projectLink.value||'').trim();
    const notes=(projectNotes.value||'').trim();
    if(!link){ toast('Provide a project link'); return; }
    const db=getDB();
    db.events.submissions.push({ id:'s'+Date.now(), sid:me.id, link, notes, date:new Date().toISOString().slice(0,10), status:'submitted' });
    db.notifications.push({ id:'n'+Date.now(), audience:me.id, message:'Submission received!' });
    setDB(db); projectLink.value=''; projectNotes.value=''; renderSubmissions(); renderNotifications(); toast('Submitted!');
  }

  function boot(){
    renderSession();
    renderProfile();
    renderTierBenefits();
    renderNotifications();
    renderTasks();
    renderResources();
    renderGuidance();
    renderSeminars();
    renderPods();
    renderOpportunities();
    renderBookings();
    renderSubmissions();
    renderMessages();
    renderRSVPs();
    renderLeaderboard();

    logoutBtn.addEventListener('click', ()=>{ MBAuth.logout(); window.location.href='login.html'; });
    submitProjectBtn.addEventListener('click', submitProject);
    startPsychometricBtn.addEventListener('click', runPsychometricTest);
    if (exportBookingsBtn) exportBookingsBtn.addEventListener('click', ()=>{
      const db=getDB();
      const rows=[["type","note","date"]];
      const list=[
        ...db.events.bookings.filter(b=>b.sid===me.id),
        ...db.events.allocations.filter(a=>a.sid===me.id).map(a=>({type:'allocation', note:`Allocated: ${a.resource}`, date:a.date}))
      ];
      list.forEach(b=>rows.push([b.type||'info', (b.note||'').replace(/\n/g,' '), b.date||'']));
      const csv = rows.map(r=> r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
      const blob=new Blob([csv],{type:'text/csv'}); const url=URL.createObjectURL(blob);
      const a=document.createElement('a'); a.href=url; a.download='bookings.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),800);
    });

    window.addEventListener('storage', (e)=>{
      if (e.key==='mb_db_v1') { // update views if DB changed in another tab
        Object.assign(me, MBAuth.getDB().users.find(u=>u.id===me.id)||{});
        renderProfile(); renderTierBenefits(); renderNotifications(); renderTasks(); renderResources(); renderGuidance(); renderSeminars(); renderPods(); renderOpportunities(); renderBookings(); renderSubmissions(); renderMessages(); renderRSVPs(); renderLeaderboard();
      }
    });
  }

  boot();
})();
