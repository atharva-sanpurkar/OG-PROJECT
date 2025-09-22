// home.js - registration + psychometric test
(function(){
  const $ = (id)=>document.getElementById(id);
  const toast = (msg)=>{ const t=$('toast'); t.textContent=msg; t.style.display='block'; setTimeout(()=>t.style.display='none',2000); };

  const nameEl=$('regName');
  const emailEl=$('regEmail');
  const pwdEl=$('regPassword');
  const branchEl=$('regBranch');
  const yearEl=$('regYear');
  const startBtn=$('startTestBtn');

  const testSec=$('testSection');
  const qText=$('questionText');
  const progressText=$('testProgressText');
  const progressBar=$('testProgressBar');

  let questions=[]; let idx=0; let score=0; let newUser=null;

  function buildQuestions(){
    // 10 lightweight MCQs, score increments on A/B/C/D randomly for demo
    questions = Array.from({length:10}).map((_,i)=>({
      text:`Q${i+1}. Choose the best option for problem #${i+1}.`,
      key:['A','B','C','D'][i%4]
    }));
  }

  function showQuestion(){
    const q=questions[idx];
    qText.textContent=q.text;
    progressText.textContent=`Question ${idx+1} / ${questions.length}`;
    const pct=Math.round(((idx)/questions.length)*100);
    progressBar.style.width=pct+'%';
  }

  function handleAnswer(opt){
    if (opt===questions[idx].key) score+=10; // 10 pts per correct for demo
    idx++;
    if (idx<questions.length){ showQuestion(); }
    else finishTest();
  }

  function finishTest(){
    progressBar.style.width='100%';
    // simple tiering by score
    const tier = score>=300? 'Tier 3' : score>=150? 'Tier 2' : 'Tier 1';
    // award starter points equal to score/10
    const points = Math.min(300, Math.floor(score/10));
    // update user in DB
    const db = MBAuth.getDB();
    const u = db.users.find(u=>u.id===newUser.id);
    if (u){ u.points += points; u.tier = tier; }
    MBAuth.setDB(db);
    MBAuth.pushNotification(newUser.id, `Psychometric complete! Tier set to ${tier}. (+${points} pts)`);
    
    // Add tier-specific welcome message
    let tierMessage = '';
    if (tier === 'Tier 1') {
      tierMessage = 'Welcome to Entry-Level! You have access to free tools, basic workshops, and Arduino kits on a borrowing system.';
    } else if (tier === 'Tier 2') {
      tierMessage = 'Welcome to Intermediate-Level! You now have access to college-subsidized IoT kits, mentorship support, and premium tools.';
    } else {
      tierMessage = 'Welcome to Advanced-Level! You have full access to premium subscriptions, advanced hardware, and funding opportunities.';
    }
    MBAuth.pushNotification(newUser.id, tierMessage);
    toast('Registration complete! You can now login.');
    setTimeout(()=>{ window.location.href='login.html'; }, 1200);
  }

  function startTestFlow(){
    const name=(nameEl.value||'').trim();
    const email=(emailEl.value||'').trim();
    const pwd=(pwdEl.value||'').trim();
    const branch=(branchEl.value||'').trim();
    const year=(yearEl.value||'').trim();
    if(!name||!email||!pwd){ toast('Fill name, email, password'); return; }
    try{ newUser = MBAuth.registerStudent({name,email,password:pwd,branch,year}); }
    catch(e){ toast(e.message||'Registration failed'); return; }
    // Start test
    buildQuestions(); idx=0; score=0;
    testSec.style.display='block';
    showQuestion();
  }

  // Bind
  startBtn.addEventListener('click', startTestFlow);
  document.querySelectorAll('[data-opt]')
    .forEach(btn=>btn.addEventListener('click', ()=> handleAnswer(btn.getAttribute('data-opt')) ));

  // seed data on load
  MBAuth.seedDemo();
})();
