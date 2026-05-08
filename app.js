// ===== GATE 2027 Tracker — Glassmorphism Dashboard Logic =====
const TARGET_DATE = new Date('2026-12-31T23:59:59+05:30');
const STORAGE_KEY = 'gate2027_tracker';

// ===== SUBJECTS DATA =====
const SUBJECTS = [
  { id:'linear-algebra', name:'Linear Algebra', paper:'CS+DA' },
  { id:'probability', name:'Probability & Statistics', paper:'CS+DA' },
  { id:'calculus', name:'Calculus & Optimization', paper:'CS+DA' },
  { id:'programming', name:'Programming (C/Python)', paper:'CS+DA' },
  { id:'dsa', name:'Data Structures & Algorithms', paper:'CS+DA' },
  { id:'dbms', name:'DBMS & Warehousing', paper:'CS+DA' },
  { id:'aptitude', name:'General Aptitude', paper:'CS+DA' },
  { id:'discrete-math', name:'Discrete Mathematics', paper:'CS' },
  { id:'digital-logic', name:'Digital Logic', paper:'CS' },
  { id:'coa', name:'Computer Organization', paper:'CS' },
  { id:'toc', name:'Theory of Computation', paper:'CS' },
  { id:'compiler', name:'Compiler Design', paper:'CS' },
  { id:'os', name:'Operating Systems', paper:'CS' },
  { id:'cn', name:'Computer Networks', paper:'CS' },
  { id:'ml', name:'Machine Learning', paper:'DA' },
  { id:'ai', name:'Artificial Intelligence', paper:'DA' },
  { id:'warehousing', name:'Data Warehousing', paper:'DA' },
];

const RESOURCES = [
  { section:'Linear Algebra', items: [
    { name:'3Blue1Brown — Essence of Linear Algebra', desc:'Visual intuition for vectors, matrices, eigenvalues', url:'https://youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab', badge:'Start Here' },
    { name:'MIT OCW — Gilbert Strang (Linear Algebra)', desc:'Full MIT course, gold standard for LA', url:'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/' },
    { name:'GATE Overflow — LA PYQs', desc:'Previous year questions with solutions', url:'https://gateoverflow.in/tag/linear-algebra', badge:'Essential' }
  ]},
  { section:'Probability & Statistics', items: [
    { name:'MIT OCW — Prob & Stats (18.05)', desc:'Excellent course for Probability and Statistics', url:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2014/' },
    { name:'GATE Overflow — Prob & Stats PYQs', desc:'Previous year questions with solutions', url:'https://gateoverflow.in/tag/probability', badge:'Essential' }
  ]},
  { section:'Calculus & Optimization', items: [
    { name:'NPTEL — Calculus', desc:'Prof. Harish Krishnaswamy (IITM)', url:'https://nptel.ac.in/' },
    { name:'GATE Overflow — Calculus PYQs', desc:'Previous year questions with solutions', url:'https://gateoverflow.in/tag/calculus', badge:'Essential' }
  ]},
  { section:'Programming (C/Python)', items: [
    { name:'Jenny\'s Lectures', desc:'Great playlist for basic to advanced C programming', url:'https://www.youtube.com/playlist?list=PLBlnK6fEyqRggZZgYpPMUxdY1CYkZtARR' },
    { name:'GATE Overflow — C Programming PYQs', desc:'Previous year questions', url:'https://gateoverflow.in/tag/c-programming', badge:'Essential' }
  ]},
  { section:'Data Structures & Algorithms', items: [
    { name:'Abdul Bari', desc:'Best DSA explanations and Algorithm analysis', url:'https://youtube.com/@abdul_bari', badge:'Must Watch' },
    { name:'NPTEL — Prof. Naveen Garg (DSA)', desc:'IIT Delhi · Gold standard DSA course', url:'https://nptel.ac.in/courses/106102064' },
    { name:'GATE Overflow — DSA PYQs', desc:'Previous year questions', url:'https://gateoverflow.in/tag/data-structures', badge:'Essential' }
  ]},
  { section:'DBMS & Warehousing', items: [
    { name:'Knowledge Gate (Sanchit Jain)', desc:'Excellent resource for DBMS', url:'https://www.youtube.com/@KnowledgeGate', badge:'Popular' },
    { name:'GATE Overflow — DBMS PYQs', desc:'Topic-wise PYQs for DBMS', url:'https://gateoverflow.in/tag/database-management-systems', badge:'Essential' }
  ]},
  { section:'General Aptitude', items: [
    { name:'Saurabh Thakur (Aptitude)', desc:'Popular and highly effective aptitude lectures for GATE', url:'https://www.youtube.com/@SaurabhThakur' },
    { name:'GATE Overflow', desc:'Aptitude PYQs + solutions', url:'https://gateoverflow.in/tag/general-aptitude', badge:'Essential' }
  ]},
  { section:'Discrete Mathematics', items: [
    { name:'NPTEL — Discrete Mathematics', desc:'Prof. Kamala Krithivasan (IITM) / Prof. Sudarshan Iyengar (IITR)', url:'https://nptel.ac.in/' },
    { name:'GATE Overflow — Discrete Math PYQs', desc:'Previous year questions with solutions', url:'https://gateoverflow.in/tag/discrete-mathematics', badge:'Essential' }
  ]},
  { section:'Digital Logic', items: [
    { name:'Neso Academy', desc:'High quality short videos on Digital Logic', url:'https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm' },
    { name:'GATE Overflow — Digital Logic PYQs', desc:'Topic-wise PYQs', url:'https://gateoverflow.in/tag/digital-logic', badge:'Essential' }
  ]},
  { section:'Computer Organization', items: [
    { name:'Amit Khurana', desc:'Deep dive lectures for COA', url:'https://www.youtube.com/@AmitKhurana' },
    { name:'GATE Overflow — COA PYQs', desc:'Topic-wise PYQs', url:'https://gateoverflow.in/tag/computer-organization', badge:'Essential' }
  ]},
  { section:'Theory of Computation', items: [
    { name:'Knowledge Gate (Sanchit Jain)', desc:'Excellent resource for TOC', url:'https://www.youtube.com/@KnowledgeGate', badge:'Popular' },
    { name:'GATE Overflow — TOC PYQs', desc:'Topic-wise PYQs', url:'https://gateoverflow.in/tag/theory-of-computation', badge:'Essential' }
  ]},
  { section:'Compiler Design', items: [
    { name:'Amit Khurana', desc:'Deep dive lectures for Compiler Design', url:'https://www.youtube.com/@AmitKhurana' },
    { name:'GATE Overflow — Compiler Design PYQs', desc:'Topic-wise PYQs', url:'https://gateoverflow.in/tag/compiler-design', badge:'Essential' }
  ]},
  { section:'Operating Systems', items: [
    { name:'NPTEL — Operating Systems', desc:'Prof. Sorav Bansal (IIT Delhi)', url:'https://nptel.ac.in/' },
    { name:'GATE Overflow — OS PYQs', desc:'Topic-wise PYQs', url:'https://gateoverflow.in/tag/operating-systems', badge:'Essential' }
  ]},
  { section:'Computer Networks', items: [
    { name:'Neso Academy', desc:'High quality short videos on CN', url:'https://www.youtube.com/@nesoacademy' },
    { name:'GATE Overflow — CN PYQs', desc:'Topic-wise PYQs', url:'https://gateoverflow.in/tag/computer-networks', badge:'Essential' }
  ]},
  { section:'Machine Learning', items: [
    { name:'StatQuest with Josh Starmer', desc:'Machine Learning and Statistics explained clearly', url:'https://www.youtube.com/@statquest', badge:'Start Here' },
    { name:'Andrew Ng — Machine Learning', desc:'Stanford/Coursera - The absolute best starting point for ML', url:'https://www.youtube.com/playlist?list=PLLssT5z_DsK-h9vYZkQkYNWcItqhlRJLN', badge:'Gold Standard' }
  ]},
  { section:'Artificial Intelligence', items: [
    { name:'CS50\'s Intro to AI with Python', desc:'Harvard\'s excellent introduction to AI algorithms', url:'https://www.youtube.com/watch?v=5NgNicANyqM' },
    { name:'Krish Naik — ML/AI Playlists', desc:'Practical approaches to AI topics', url:'https://www.youtube.com/@krishnaik06' }
  ]},
  { section:'Mock Tests & Practice', items: [
    { name:'PracticePaper.in', desc:'Free full-length mock tests', url:'https://practicepaper.in' },
    { name:'GeeksforGeeks — GATE CS', desc:'Subject-wise notes and practice questions', url:'https://www.geeksforgeeks.org/gate-cs-notes-gq/' }
  ]}
];

// Map each schedule week to its subject(s)
const WEEK_SUBJECT_MAP = {
  'p1w1':'linear-algebra', 'p1w2':'linear-algebra',
  'p1w3':'probability', 'p1w4':'probability',
  'p1w5':'programming', 'p1w6':'calculus',
  'p1w7':'dsa', 'p1w8':'dsa',
  'p2w1':'discrete-math', 'p2w2':'discrete-math',
  'p2w3':'digital-logic', 'p2w4':'toc',
  'p2w5':'toc', 'p2w6':'compiler',
  'p2w7':'os', 'p2w8':'cn',
};
const WEEK_MULTI_MAP = {
  'p2w8': ['cn','coa'],
  'p3w1': ['dbms','warehousing'],
  'p3w2': ['ml'], 'p3w3': ['ml'],
  'p3w4': ['ai'],
};

// ===== STATE & AUTH =====
let state = { checks: {}, logs: [], streak: 0, lastStudyDate: null, startTime: Date.now(), notes: [], mockScores: [], flags: {}, customTopics: {}, customResources: [] };
let currentUser = null;

function loadLocalState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || state; } catch { return state; }
}

function saveState(s) { 
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); 
    if (typeof db !== 'undefined' && db !== null && currentUser) {
        db.collection('users').doc(currentUser.uid).set(s).catch(e => console.log("Firebase sync failed:", e));
    }
}

async function syncFromFirebase() {
    if (typeof db !== 'undefined' && db !== null && currentUser) {
        try {
            const doc = await db.collection('users').doc(currentUser.uid).get();
            if (doc.exists) {
                state = { ...state, ...doc.data() };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
                console.log("State synced from Firebase");
                return true;
            }
        } catch(e) { console.log("Firebase read failed:", e); }
    }
    return false;
}

// Ensure arrays/objects exist
function sanitizeState() {
    state = { ...state, ...loadLocalState() };
    if (!state.checks) state.checks = {};
    if (!state.logs) state.logs = [];
    if (!state.notes) state.notes = [];
    if (!state.mockScores) state.mockScores = [];
    if (!state.flags) state.flags = {};
    if (!state.streak) state.streak = 0;
    if (!state.lastStudyDate) state.lastStudyDate = null;
    if (!state.startTime) state.startTime = Date.now();
    if (!state.customTopics) state.customTopics = {};
    if (!state.customResources) state.customResources = [];
}

// Auth Handlers
if (typeof firebase !== 'undefined' && firebase.auth) {
    const auth = firebase.auth();
    const provider = new firebase.auth.GoogleAuthProvider();

    document.getElementById('googleSignInBtn').addEventListener('click', () => {
        auth.signInWithPopup(provider).catch(e => alert(e.message));
    });
    
    document.getElementById('emailSignInBtn').addEventListener('click', () => {
        const email = document.getElementById('authEmail').value;
        const pass = document.getElementById('authPassword').value;
        if(email && pass) auth.signInWithEmailAndPassword(email, pass).catch(e => alert(e.message));
    });

    document.getElementById('emailSignUpBtn').addEventListener('click', () => {
        const email = document.getElementById('authEmail').value;
        const pass = document.getElementById('authPassword').value;
        if(email && pass) auth.createUserWithEmailAndPassword(email, pass).catch(e => alert(e.message));
    });
    
    document.getElementById('logoutBtn').addEventListener('click', () => {
        auth.signOut();
    });

    auth.onAuthStateChanged(async (user) => {
        if (user) {
            currentUser = user;
            document.getElementById('authOverlay').style.display = 'none';
            document.getElementById('mainApp').style.display = 'block';
            sanitizeState();
            await initApp();
        } else {
            currentUser = null;
            document.getElementById('authOverlay').style.display = 'flex';
            document.getElementById('mainApp').style.display = 'none';
        }
    });
} else {
    // No firebase auth, fallback to local
    document.getElementById('authOverlay').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';
    sanitizeState();
    initApp();
}

// ===== THEME =====
const themeToggleBtn = document.getElementById('themeToggleBtn');
let currentTheme = localStorage.getItem('gate2027_theme') || 'dark';
document.documentElement.dataset.theme = currentTheme;
updateThemeIcon();

themeToggleBtn.addEventListener('click', () => {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = currentTheme;
  localStorage.setItem('gate2027_theme', currentTheme);
  updateThemeIcon();
  renderCharts(); // Re-render charts for color changes
});

function updateThemeIcon() {
    themeToggleBtn.innerHTML = currentTheme === 'light' ? '<i data-lucide="moon"></i>' : '<i data-lucide="sun"></i>';
    lucide.createIcons();
}

// ===== COUNTDOWN =====
const daysRing = document.getElementById('daysRing');
let radius = 24, circumference = 150.8;
if (daysRing) {
    radius = daysRing.r.baseVal.value;
    circumference = radius * 2 * Math.PI;
}

function updateCountdown() {
  const now = new Date();
  const diff = TARGET_DATE - now;
  
  if (diff <= 0) {
      document.getElementById('days-left').textContent = '0';
      document.getElementById('hours-left').textContent = '00:00:00';
      if (daysRing) daysRing.style.strokeDashoffset = 0;
      return;
  }
  
  const totalDaysTarget = 365 * 1.5;
  
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  
  document.getElementById('days-left').textContent = d;
  document.getElementById('hours-left').textContent = 
      `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      
  if (daysRing) {
      const percentElapsed = Math.min(1, Math.max(0, 1 - (d / totalDaysTarget)));
      const offset = circumference - percentElapsed * circumference;
      daysRing.style.strokeDashoffset = offset;
  }
}

// ===== TABS SLIDING INDICATOR =====
const tabs = document.querySelectorAll('.tab');
const tabIndicator = document.querySelector('.tab-indicator');

function updateTabIndicator(activeTab) {
    if (!activeTab || !tabIndicator) return;
    tabIndicator.style.width = `${activeTab.offsetWidth}px`;
    tabIndicator.style.transform = `translateX(${activeTab.offsetLeft - 8}px)`; // -8 for padding
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
    
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    updateTabIndicator(tab);
    
    // Re-trigger animations if charts exist
    if (tab.dataset.tab === 'daily' || tab.dataset.tab === 'subjects') {
        setTimeout(renderCharts, 100);
    }
  });
});

window.addEventListener('resize', () => {
    updateTabIndicator(document.querySelector('.tab.active'));
});

// ===== INTERSECTION OBSERVER (Scroll Animations) =====
const observerOptions = { root: null, rootMargin: '0px', threshold: 0.1 };
const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// ===== ANIMATE NUMBERS =====
function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = progress * (end - start) + start;
        obj.innerHTML = current % 1 === 0 ? Math.floor(current) : current.toFixed(1);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            // Append % if it's the overall progress
            if (obj.id === 'overallProgress') obj.innerHTML = end + '%';
        }
    };
    window.requestAnimationFrame(step);
}

// ===== CONFETTI CANVAS =====
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
let particles = [];

function createParticles(x, y) {
    const colors = ['#a78bfa', '#2dd4bf', '#fbbf24', '#60a5fa', '#f87171'];
    for (let i = 0; i < 20; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 1) * 10 - 2,
            size: Math.random() * 6 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 1,
            decay: Math.random() * 0.02 + 0.02
        });
    }
    animateConfetti();
}

function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;
    particles.forEach(p => {
        if (p.life > 0) {
            active = true;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.2; // gravity
            p.life -= p.decay;
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
        }
    });
    ctx.globalAlpha = 1;
    if (active) requestAnimationFrame(animateConfetti);
    else particles = [];
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// ===== SCHEDULE =====
function renderSchedule(phaseNum) {
  const phase = SCHEDULE.find(p => p.phase === phaseNum);
  const container = document.getElementById('schedule-content');
  if (!phase) { container.innerHTML = '<div class="empty-state"><i data-lucide="clipboard-list" class="empty-icon"></i>No data</div>'; return; }
  
  container.innerHTML = phase.weeks.map((w, idx) => {
    const customTopics = (state.customTopics && state.customTopics[w.id]) || [];
    const allTopics = [...w.topics, ...customTopics];
    const total = allTopics.length;
    const done = allTopics.filter((_, i) => state.checks[w.id + '_' + i]).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    
    return `<div class="week-card glass-card" id="week-${w.id}" style="transition-delay: ${idx * 50}ms">
      <div class="week-header">
        <div class="week-title">
          <i data-lucide="chevron-down" class="expand-icon"></i>
          <span>${w.title}</span>
        </div>
        <span class="badge badge-${w.tag}">${w.tagLabel}</span>
      </div>
      <div class="week-body">
          <div class="week-body-inner">
              <ul class="week-topics">${allTopics.map((t, i) => {
                const checked = state.checks[w.id + '_' + i];
                return `<li>
                  <div class="svg-check ${checked ? 'checked' : ''}" data-week="${w.id}" data-idx="${i}">
                      <svg viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10"></circle>
                          <path d="M7 13l3 3 7-7"></path>
                      </svg>
                  </div>
                  <span class="topic-text ${checked ? 'completed' : ''}">${t}</span>
                  <div class="topic-actions">
                      <button class="flag-btn flag-hard ${state.flags[w.id + '_' + i] === 'hard' ? 'flagged' : ''}" data-week="${w.id}" data-idx="${i}" data-type="hard" title="Mark as Hard"><i data-lucide="alert-circle"></i></button>
                      <button class="flag-btn flag-revision ${state.flags[w.id + '_' + i] === 'revision' ? 'flagged' : ''}" data-week="${w.id}" data-idx="${i}" data-type="revision" title="Mark for Revision"><i data-lucide="bookmark"></i></button>
                      ${i >= w.topics.length ? `<button class="flag-btn text-muted topic-del-btn" data-week="${w.id}" data-idx="${i}" title="Delete Custom Topic"><i data-lucide="trash-2"></i></button>` : ''}
                  </div>
                </li>`;
              }).join('')}</ul>
              
              <div class="custom-topic-add" style="margin-top: 12px; display: flex; gap: 8px;">
                  <input type="text" class="custom-topic-input" data-week="${w.id}" placeholder="Add custom topic..." style="flex:1; padding: 6px 12px; background: rgba(0,0,0,0.1); border: 1px solid var(--border-glass); border-radius: 6px; color: inherit; font-size: 0.85rem;">
                  <button class="btn btn-primary btn-sm add-topic-btn" data-week="${w.id}" style="padding: 6px 12px;"><i data-lucide="plus"></i></button>
              </div>

              ${w.resources ? `<div class="week-resources"><i data-lucide="book-open"></i> ${w.resources}</div>` : ''}
              <div class="week-progress-bar"><div class="week-progress-fill" style="width:${pct}%"></div></div>
          </div>
      </div>
    </div>`;
  }).join('');

  lucide.createIcons();

  // Accordion Logic
  container.querySelectorAll('.week-header').forEach(header => {
      header.addEventListener('click', () => {
          header.parentElement.classList.toggle('expanded');
      });
  });
  // Expand first by default
  const firstCard = container.querySelector('.week-card');
  if (firstCard) firstCard.classList.add('expanded');

  // Checkbox Logic
  container.querySelectorAll('.svg-check').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const key = btn.dataset.week + '_' + btn.dataset.idx;
      const isChecked = !state.checks[key];
      state.checks[key] = isChecked;
      
      btn.classList.toggle('checked', isChecked);
      btn.nextElementSibling.classList.toggle('completed', isChecked);
      
      if (isChecked) {
          const rect = btn.getBoundingClientRect();
          createParticles(rect.left + rect.width/2, rect.top + rect.width/2);
      }
      
      // Update specific week progress bar dynamically
      const weekCard = btn.closest('.week-card');
      if (weekCard) {
          const weekId = btn.dataset.week;
          const phase = SCHEDULE.find(p => p.phase === phaseNum);
          const week = phase.weeks.find(w => w.id === weekId);
          const customTopics = (state.customTopics && state.customTopics[weekId]) || [];
          const allTopicsCount = week.topics.length + customTopics.length;
          
          let done = 0;
          for (let i = 0; i < allTopicsCount; i++) {
              if (state.checks[weekId + '_' + i]) done++;
          }
          const pct = allTopicsCount ? Math.round((done / allTopicsCount) * 100) : 0;
          const fill = weekCard.querySelector('.week-progress-fill');
          if (fill) fill.style.width = pct + '%';
      }
      
      saveState(state);
      updateStats();
      updatePhaseProgress();
    });
  });

  // Observe for scroll animations
  container.querySelectorAll('.week-card').forEach(el => observer.observe(el));
  
  // Custom Topic Adding Logic
  container.querySelectorAll('.add-topic-btn').forEach(btn => {
      btn.addEventListener('click', () => {
          const weekId = btn.dataset.week;
          const input = container.querySelector(`.custom-topic-input[data-week="${weekId}"]`);
          const topicName = input.value.trim();
          if (!topicName) return;
          
          if (!state.customTopics) state.customTopics = {};
          if (!state.customTopics[weekId]) state.customTopics[weekId] = [];
          state.customTopics[weekId].push(topicName);
          saveState(state);
          renderSchedule(phaseNum);
          updateStats();
          updatePhaseProgress();
      });
  });
  
  // Custom Topic Deleting Logic
  container.querySelectorAll('.topic-del-btn').forEach(btn => {
      btn.addEventListener('click', () => {
          if (!confirm('Delete this custom topic?')) return;
          const weekId = btn.dataset.week;
          const idx = parseInt(btn.dataset.idx);
          const phase = SCHEDULE.find(p => p.phase === phaseNum);
          const week = phase.weeks.find(w => w.id === weekId);
          const customIdx = idx - week.topics.length;
          
          if (customIdx >= 0 && state.customTopics && state.customTopics[weekId]) {
              state.customTopics[weekId].splice(customIdx, 1);
              // clean up check & flag states
              delete state.checks[weekId + '_' + idx];
              delete state.flags[weekId + '_' + idx];
              saveState(state);
              renderSchedule(phaseNum);
              updateStats();
              updatePhaseProgress();
          }
      });
  });
}

function updatePhaseProgress() {
    document.querySelectorAll('.phase-btn').forEach(btn => {
        const pNum = parseInt(btn.dataset.phase);
        const phase = SCHEDULE.find(p => p.phase === pNum);
        if (!phase) return;
        
        let total = 0, done = 0;
        phase.weeks.forEach(w => {
            const cTopics = (state.customTopics && state.customTopics[w.id]) || [];
            const allTopics = [...w.topics, ...cTopics];
            total += allTopics.length;
            allTopics.forEach((_, i) => { if (state.checks[w.id + '_' + i]) done++; });
        });
        
        const pct = total ? Math.round((done / total) * 100) : 0;
        btn.querySelector('.phase-progress-fill').style.width = `${pct}%`;
    });
}

document.querySelectorAll('.phase-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.phase-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderSchedule(parseInt(btn.dataset.phase));
  });
});

// ===== DAILY LOG =====
function todayStr() {
  const now = new Date();
  const options = { weekday:'long', day:'numeric', month:'long', year:'numeric' };
  return now.toLocaleDateString('en-IN', options);
}
const todayDateEl = document.getElementById('todayDate');
if (todayDateEl) todayDateEl.textContent = todayStr();

let selectedMood = '';
document.querySelectorAll('.mood-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedMood = btn.dataset.mood;
  });
});

const dailyFormEl = document.getElementById('dailyForm');
if (dailyFormEl) {
    dailyFormEl.addEventListener('submit', e => {
      e.preventDefault();
      const hours = parseFloat(document.getElementById('hoursInput').value) || 0;
      const subject = document.getElementById('subjectSelect').value;
      const notes = document.getElementById('notesInput').value.trim();
      const pyqs = parseInt(document.getElementById('pyqCount').value) || 0;
      if (!hours && !notes) return;

      const today = new Date().toISOString().split('T')[0];
      const entry = { date: today, dateStr: todayStr(), hours, subject, notes, mood: selectedMood, pyqs, timestamp: Date.now() };
      state.logs.unshift(entry);

      if (state.lastStudyDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        state.streak = (state.lastStudyDate === yesterday) ? state.streak + 1 : 1;
      }
      state.lastStudyDate = today;

      saveState(state);
      e.target.reset();
      document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
      selectedMood = '';
      renderLogs();
      updateStats();
      renderCharts();
      showToast('Study log saved!');
    });
}

function renderLogs() {
  const container = document.getElementById('logEntries');
  if (!state.logs.length) {
    container.innerHTML = '<div class="empty-state"><i data-lucide="book-x" class="empty-icon"></i>No logs yet. Start logging your study sessions!</div>';
    lucide.createIcons();
    return;
  }
  container.innerHTML = state.logs.slice(0, 30).map((log, i) => {
    const subj = SUBJECTS.find(s => s.id === log.subject);
    return `<div class="log-entry glass-card">
      <div class="log-entry-header">
        <span class="log-date">${log.dateStr || log.date}</span>
        <div class="log-meta">
          <span class="hours"><i data-lucide="clock"></i> ${log.hours}h</span>
          ${log.pyqs ? `<span class="pyqs"><i data-lucide="target"></i> ${log.pyqs} PYQs</span>` : ''}
          ${log.mood ? `<span>${log.mood}</span>` : ''}
          <button class="log-delete" data-idx="${i}" title="Delete"><i data-lucide="trash-2"></i></button>
        </div>
      </div>
      ${subj ? `<span class="log-subject">${subj.name}</span>` : ''}
      ${log.notes ? `<p class="log-notes">${log.notes}</p>` : ''}
    </div>`;
  }).join('');
  
  lucide.createIcons();

  container.querySelectorAll('.log-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      state.logs.splice(parseInt(btn.dataset.idx), 1);
      saveState(state);
      renderLogs();
      updateStats();
      renderCharts();
    });
  });
}

// ===== CHARTS (APEXCHARTS) =====
let donutChart, hoursSparkline, daysSparkline;

function getChartColors() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    return {
        text: isDark ? '#94a3b8' : '#475569',
        purple: '#a78bfa', teal: '#2dd4bf', orange: '#fbbf24', blue: '#60a5fa'
    };
}

function renderCharts() {
    if (typeof ApexCharts === 'undefined') return;
    const colors = getChartColors();
    
    // 1. Donut Chart (Subjects)
    const topicCounts = getSubjectTopicCounts();
    const series = [], labels = [];
    SUBJECTS.forEach(s => {
        const data = topicCounts[s.id] || {total: 0, done: 0};
        if(data.done > 0) { series.push(data.done); labels.push(s.name); }
    });
    
    const donutEl = document.querySelector("#overallDonutChart");
    if (donutEl) {
        const donutOptions = {
            series: series.length ? series : [1],
            labels: labels.length ? labels : ['No progress'],
            chart: { type: 'donut', height: 220, background: 'transparent' },
            stroke: { show: false },
            plotOptions: { pie: { donut: { size: '75%' } } },
            dataLabels: { enabled: false },
            legend: { show: false },
            colors: series.length ? ['#a78bfa', '#2dd4bf', '#fbbf24', '#60a5fa', '#f87171'] : ['rgba(148, 163, 184, 0.2)']
        };
        
        if (donutChart) donutChart.destroy();
        donutChart = new ApexCharts(donutEl, donutOptions);
        donutChart.render();
    }
    
    // 2. Sparklines
    const sparkData = [];
    for(let i=13; i>=0; i--) {
        const d = new Date(Date.now() - i * 86400000);
        const dateStr = d.toISOString().split('T')[0];
        const h = state.logs.filter(l => l.date === dateStr).reduce((s,l)=>s+l.hours, 0);
        sparkData.push(h);
    }
    
    const sparkOptions = {
        chart: { type: 'line', height: 30, sparkline: { enabled: true }, background: 'transparent' },
        stroke: { curve: 'smooth', width: 3 },
        tooltip: { fixed: { enabled: false }, x: { show: false }, y: { title: { formatter: function () { return '' } } }, marker: { show: false } }
    };
    
    const hSparkEl = document.querySelector("#hoursSparkline");
    if (hSparkEl) {
        if(hoursSparkline) hoursSparkline.destroy();
        hoursSparkline = new ApexCharts(hSparkEl, { ...sparkOptions, series: [{data: sparkData}], colors: [colors.teal] });
        hoursSparkline.render();
    }
    
    const dSparkEl = document.querySelector("#daysSparkline");
    if (dSparkEl) {
        const dData = sparkData.map(d=>d > 0 ? 1 : 0);
        if(daysSparkline) daysSparkline.destroy();
        daysSparkline = new ApexCharts(dSparkEl, { ...sparkOptions, chart: {...sparkOptions.chart, type: 'area'}, series: [{data: dData}], colors: [colors.blue], fill: {opacity: 0.2} });
        daysSparkline.render();
    }
    
    // Dynamic updates for other sections when charts re-render
    if (typeof renderSubjects === 'function') renderSubjects();
    if (typeof renderAnalytics === 'function') renderAnalytics();
    if (typeof renderDailyHoursChart === 'function') renderDailyHoursChart();
    if (typeof renderMockChart === 'function') renderMockChart();
    if (typeof renderWeakAreas === 'function') renderWeakAreas();
}

// ===== SUBJECTS =====
function getSubjectTopicCounts() {
  const counts = {};
  SUBJECTS.forEach(s => counts[s.id] = { total: 0, done: 0 });
  counts['discrete-math'] = { total: 0, done: 0 };

  SCHEDULE.forEach(phase => {
    phase.weeks.forEach(week => {
      let subjects = [];
      if (WEEK_MULTI_MAP[week.id]) subjects = WEEK_MULTI_MAP[week.id];
      else if (WEEK_SUBJECT_MAP[week.id]) subjects = [WEEK_SUBJECT_MAP[week.id]];
      
      if (subjects.length === 0) return;

      const cTopics = (state.customTopics && state.customTopics[week.id]) || [];
      const allTopics = [...week.topics, ...cTopics];

      allTopics.forEach((_, i) => {
        const key = week.id + '_' + i;
        const checked = !!state.checks[key];
        subjects.forEach(sid => {
          if (counts[sid]) {
            counts[sid].total++;
            if (checked) counts[sid].done++;
          }
        });
      });
    });
  });
  return counts;
}

function renderSubjects() {
  const container = document.getElementById('subjectGrid');
  const topicCounts = getSubjectTopicCounts();

  container.innerHTML = SUBJECTS.map((s, idx) => {
    const data = topicCounts[s.id] || { total: 0, done: 0 };
    const pct = data.total ? Math.min(100, Math.round((data.done / data.total) * 100)) : 0;
    
    return `<div class="subject-card glass-card" data-id="${s.id}" data-paper="${s.paper}" style="transition-delay: ${idx * 30}ms">
      <div class="subject-card-header">
        <span class="subject-name">${s.name}</span>
        <span class="badge badge-${s.paper.toLowerCase().replace('+','')}">${s.paper}</span>
      </div>
      <div class="subject-hours">${data.done} / ${data.total} topics</div>
      <div class="week-progress-bar"><div class="week-progress-fill" style="width:${pct}%"></div></div>
      <div class="subject-percent">${pct}%</div>
    </div>`;
  }).join('');
  
  container.querySelectorAll('.subject-card').forEach(el => {
    observer.observe(el);
    el.addEventListener('click', () => jumpToSubjectSchedule(el.dataset.id));
  });
}

function jumpToSubjectSchedule(subjectId) {
    // 1. Find the first week matching this subject
    let targetWeekId = null;
    
    // Check Multi Map first for specific assignments
    for (const [wid, subjects] of Object.entries(WEEK_MULTI_MAP)) {
        if (subjects.includes(subjectId)) {
            targetWeekId = wid;
            break;
        }
    }
    
    // Check Single Map if not found
    if (!targetWeekId) {
        for (const [wid, sid] of Object.entries(WEEK_SUBJECT_MAP)) {
            if (sid === subjectId) {
                targetWeekId = wid;
                break;
            }
        }
    }
    
    if (!targetWeekId) {
        showToast("No schedule found for this subject yet");
        return;
    }
    
    // 2. Determine Phase
    const phaseNum = parseInt(targetWeekId.charAt(1)); // p1w1 -> 1
    
    // 3. Navigate
    // Switch Tab
    document.querySelector('.tab[data-tab="schedule"]').click();
    
    // Switch Phase
    setTimeout(() => {
        const phaseBtn = document.querySelector(`.phase-btn[data-phase="${phaseNum}"]`);
        if (phaseBtn) phaseBtn.click();
        
        // 4. Scroll to card
        setTimeout(() => {
            const card = document.getElementById('week-' + targetWeekId);
            if (card) {
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                card.classList.add('highlight-flash');
                setTimeout(() => card.classList.remove('highlight-flash'), 2000);
            }
        }, 150);
    }, 50);
}

// ===== RESOURCES =====
function getCombinedResources() {
    const combined = JSON.parse(JSON.stringify(RESOURCES));
    (state.customResources || []).forEach(cr => {
        const existingSection = combined.find(s => s.section.toLowerCase() === cr.section.toLowerCase());
        if (existingSection) {
            existingSection.items.push(cr);
        } else {
            combined.push({ section: cr.section, items: [cr] });
        }
    });
    return combined;
}

function renderResources() {
  const allResources = getCombinedResources();
  document.getElementById('resourceSections').innerHTML = allResources.map((sec, i) => `
    <div class="resource-section glass-card ${i === 0 ? 'expanded' : ''}">
      <div class="resource-header">
        <h3>${sec.section}</h3>
        <i data-lucide="chevron-down"></i>
      </div>
      <div class="resource-grid-wrapper">
          <div class="resource-grid-inner">
              <div class="resource-grid">${sec.items.map(r => `
                <a ${r.isFile ? `href="#" onclick="openDataUrl('${r.url}', '${r.name}'); return false;"` : `href="${r.url}" target="_blank" rel="noopener"`} class="resource-card glass-card">
                  <div class="resource-card-header">
                    <div class="resource-icon-wrap"><i data-lucide="${r.isFile ? 'file' : 'external-link'}"></i></div>
                    <span class="resource-name">${r.name}</span>
                    ${r.badge ? `<span class="resource-badge">${r.badge}</span>` : ''}
                    ${r.isCustom ? `<button class="btn btn-icon delete-resource-btn" data-id="${r.id}" style="margin-left:auto;color:var(--accent-red);padding:2px;width:24px;height:24px;"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>` : ''}
                  </div>
                  ${r.desc ? `<p class="resource-desc">${r.desc}</p>` : ''}
                </a>`).join('')}
              </div>
          </div>
      </div>
    </div>`).join('');
    
  lucide.createIcons();

  document.querySelectorAll('.resource-header').forEach(header => {
      header.addEventListener('click', (e) => {
          if (e.target.closest('.delete-resource-btn')) return;
          header.parentElement.classList.toggle('expanded');
      });
  });
  
  document.querySelectorAll('.delete-resource-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
          e.preventDefault();
          if (!confirm("Delete this custom resource?")) return;
          state.customResources = state.customResources.filter(r => r.id !== btn.dataset.id);
          saveState(state);
          renderResources();
      });
  });
}

// ===== STATS =====
function updateStats() {
  const totalChecks = SCHEDULE.flatMap(p => p.weeks.flatMap(w => {
      const cTopics = (state.customTopics && state.customTopics[w.id]) || [];
      return [...w.topics, ...cTopics].map((_, i) => w.id + '_' + i);
  }));
  const doneChecks = totalChecks.filter(k => state.checks[k]).length;
  const totalTopics = totalChecks.length;

  const uniqueDays = new Set(state.logs.map(l => l.date)).size;
  const totalHours = state.logs.reduce((s, l) => s + l.hours, 0);
  const overallPct = totalTopics ? Math.round((doneChecks / totalTopics) * 100) : 0;

  document.getElementById('topicsCompleted').textContent = `${doneChecks}/${totalTopics}`;
  
  // Animate numbers
  animateValue(document.getElementById('totalDaysStudied'), 0, uniqueDays, 1000);
  animateValue(document.getElementById('totalHours'), 0, totalHours, 1000);
  animateValue(document.getElementById('overallProgress'), 0, overallPct, 1000);
  animateValue(document.getElementById('streak'), 0, state.streak, 1000);
  
  // Streak flame animation
  const streakIcon = document.getElementById('streakIcon');
  if (state.streak > 0) {
      streakIcon.classList.add('streak-active');
      streakIcon.style.color = 'var(--accent-orange)';
  } else {
      streakIcon.classList.remove('streak-active');
  }
  
  // Refresh achievements on every stat update
  if (typeof renderAchievements === 'function') renderAchievements();
}

// ===== TOAST & MODAL =====
function showToast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<i data-lucide="check-circle"></i> ${msg}`;
  document.body.appendChild(t);
  lucide.createIcons();
  setTimeout(() => t.remove(), 3000);
}

function initResetButton() {
    const confirmModal = document.getElementById('confirmModal');
    const resetBtn = document.getElementById('resetBtn');
    if (!resetBtn || !confirmModal) return;
    
    resetBtn.addEventListener('click', () => {
        resetBtn.classList.add('shake');
        setTimeout(() => resetBtn.classList.remove('shake'), 400);
        confirmModal.classList.add('active');
    });
    
    document.getElementById('cancelReset').addEventListener('click', () => confirmModal.classList.remove('active'));
    document.getElementById('confirmReset').addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        state = { checks: {}, logs: [], streak: 0, lastStudyDate: null, startTime: Date.now(), notes: [], mockScores: [], flags: {} };
        if (typeof db !== 'undefined' && db !== null && currentUser) {
            db.collection('users').doc(currentUser.uid).set(state);
        }
        renderSchedule(1);
        renderLogs();
        renderSubjects();
        updateStats();
        updatePhaseProgress();
        renderCharts();
        confirmModal.classList.remove('active');
        showToast('Progress reset successfully');
    });
}

// ===== INIT =====
async function initApp() {
    // Attempt Firebase sync first
    await syncFromFirebase();
    
    lucide.createIcons();
    updateCountdown();
    setInterval(updateCountdown, 1000);
    updatePhaseProgress();
    renderSchedule(1);
    renderLogs();
    renderSubjects();
    renderResources();
    updateStats();
    initResetButton();
    
    // Initialize indicator
    setTimeout(() => updateTabIndicator(document.querySelector('.tab.active')), 100);
    setTimeout(renderCharts, 500);
    
    // Trigger feature init if available
    if (typeof initFeatures === 'function') {
        initFeatures();
    }
}
