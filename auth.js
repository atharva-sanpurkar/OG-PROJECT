// auth.js - sessions, demo data, persistence (localStorage)
(function(){
  const DB_KEY = 'mb_db_v1';
  const SESSION_KEY = 'mb_session_v1';
  const ONE_DAY_MS = 24*60*60*1000;

  function nowIso(){ return new Date().toISOString(); }

  function getDB(){
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }
  function setDB(db){ localStorage.setItem(DB_KEY, JSON.stringify(db)); }

  function seedDemo(){
    if (getDB()) return;
    const db = {
      users: [
        { id:'u1', role:'student', email:'alex.chen@university.edu', password:'alex123', name:'Alex Chen', branch:'CSE', year:'1st Year', points:75, badges:[], tier:'Tier 1', attendanceRelaxation:0, exemptionsUsed:0, unlockedTools:['Free GitHub', 'Basic Arduino Kit (Borrowing)', 'Virtual Labs Access'], mentor:null, pods:[], approved:true },
        { id:'u2', role:'student', email:'sarah.johnson@university.edu', password:'sarah123', name:'Sarah Johnson', branch:'EEE', year:'2nd Year', points:180, badges:['Team Player'], tier:'Tier 2', attendanceRelaxation:25, exemptionsUsed:3, unlockedTools:['College-Subsidized IoT Kits', 'Temporary Colab Pro', 'GitHub Copilot', 'Coursera Courses', 'Makerspace Access'], mentor:{name:'Mike Rodriguez', contact:'mailto:mike@university.edu'}, pods:['Pod A'], approved:true },
        { id:'u3', role:'student', email:'mike.rodriguez@university.edu', password:'mike123', name:'Mike Rodriguez', branch:'IT', year:'3rd Year', points:320, badges:['Design Thinker'], tier:'Tier 3', attendanceRelaxation:50, exemptionsUsed:1, unlockedTools:['Colab Pro+', 'GitHub Copilot Enterprise', 'LinkedIn Learning', '3D Printer Access', 'Advanced IoT Sensors', 'Drone Access', 'Innovation Fund Eligibility'], mentor:null, pods:['Pod Leaders'], approved:true },
        { id:'admin', role:'admin', email:'admin', password:'admin123', name:'Admin User' }
      ],
      tasks: [
        { id:'t1', title:'Intro Quiz', points:20, milestone:false, description:'Complete basics quiz' },
        { id:'t2', title:'Prototype Task', points:50, milestone:true, description:'Build a low-fi prototype' }
      ],
      studentTasks: { u1:[{id:'t1', status:'pending'}], u2:[{id:'t1', status:'completed'},{id:'t2', status:'in_progress'}], u3:[{id:'t2', status:'pending'}] },
      resources: [
        { id:'r1', type:'video', title:'C Basics', url:'#' },
        { id:'r2', type:'article', title:'Problem Solving', url:'#' },
        { id:'r3', type:'tool', title:'Affinity Board', url:'#' }
      ],
      seminars: [
        { id:'e1', title:'Intro to IoT', date:'2025-10-05', tier:'Tier 1' },
        { id:'e2', title:'Rapid Prototyping', date:'2025-10-12', tier:'Tier 2' },
        { id:'e3', title:'Edge AI', date:'2025-10-20', tier:'Tier 3' }
      ],
      opportunities: [ { id:'op1', title:'Open Source Drive', tier:'Tier 3' } ],
      pods: [ { name:'Pod A', members:['u2','u1'] }, { name:'Pod Leaders', members:['u3'] } ],
      notifications: [
        { id:'n1', message:'Welcome to the Merit-Based Portal!', audience:'all' }
      ],
      events: {
        bookings: [], allocations: [], submissions: [], messages: [], rsvps: [], assessments: []
      }
    };
    setDB(db);
  }

  function saveSession(sess){ localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); }
  function getSession(){ try { return JSON.parse(localStorage.getItem(SESSION_KEY)||'null'); } catch { return null; } }
  function clearSession(){ localStorage.removeItem(SESSION_KEY); }

  function createSession(user){
    const sess = { uid:user.id, role:user.role, issuedAt: Date.now(), expiresAt: Date.now()+ONE_DAY_MS };
    saveSession(sess); return sess;
  }

  function getCurrentUser(){
    seedDemo();
    const sess = getSession();
    if (!sess) return null;
    if (Date.now() > (sess.expiresAt||0)) { clearSession(); return null; }
    const db = getDB();
    return db.users.find(u=>u.id===sess.uid) || null;
  }

  function loginStudent(email, password){
    seedDemo();
    const db = getDB();
    const user = db.users.find(u=>u.role==='student' && u.email===email && u.password===password);
    if (!user) throw new Error('Invalid credentials');
    createSession(user); return user;
  }
  function loginAdmin(username, password){
    seedDemo();
    const db = getDB();
    const user = db.users.find(u=>u.role==='admin' && u.email===username && u.password===password);
    if (!user) throw new Error('Invalid credentials');
    createSession(user); return user;
  }

  function logout(){ clearSession(); }

  function registerStudent({name,email,password,branch,year}){
    seedDemo();
    const db = getDB();
    if (db.users.some(u=>u.email===email)) throw new Error('Email already registered');
    const u = { id:'u'+Date.now(), role:'student', email, password, name, branch, year, points:0, badges:[], tier:'Tier 1', attendanceRelaxation:0, exemptionsUsed:0, unlockedTools:['Free GitHub', 'Basic Arduino Kit (Borrowing)', 'Virtual Labs Access'], mentor:null, pods:[], approved:true };
    db.users.push(u);
    db.studentTasks[u.id] = [ { id:'t1', status:'pending' } ];
    setDB(db);
    return u;
  }

  function awardToStudent(uid, {points=0, badge=''}){
    const db = getDB();
    const st = db.users.find(u=>u.id===uid);
    if (!st) return;
    st.points += points;
    if (badge) st.badges.push(badge);
    setDB(db);
  }

  function pushNotification(audience, message){
    const db = getDB();
    db.notifications.push({ id:'n'+Date.now(), message, audience });
    setDB(db);
  }

  function getTierCfg(t){ if (t==='Tier 1') return {min:0,next:300,nextTier:'Tier 2'}; if (t==='Tier 2') return {min:300,next:700,nextTier:'Tier 3'}; return {min:700,next:1000,nextTier:null}; }

  // expose
  window.MBAuth = { getDB, setDB, seedDemo, getCurrentUser, loginStudent, loginAdmin, logout, createSession, getSession, registerStudent, awardToStudent, pushNotification, getTierCfg };
})();
