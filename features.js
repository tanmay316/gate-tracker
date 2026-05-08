// ===== FEATURES LOGIC (Analytics, Pomodoro, Notes, Mocks, Flags) =====

// Toast notification helper
function showToast(msg) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<i data-lucide="check-circle"></i> ${msg}`;
    document.body.appendChild(el);
    lucide.createIcons();
    setTimeout(() => el.remove(), 3000);
}

function initFeatures() {
    initNotes();
    initMocks();
    initPomodoro();
    initFileUpload();
    initResourceFileUpload();
    
    // Flag toggle button
    const flagBtn = document.getElementById('flagToggleBtn');
    const revPanel = document.getElementById('revisionListSection');
    if (flagBtn && revPanel) {
        flagBtn.addEventListener('click', () => {
            revPanel.style.display = revPanel.style.display === 'none' ? 'block' : 'none';
        });
    }
    
    // Bind flags to the document since schedule content is dynamic
    const scheduleEl = document.getElementById('schedule-content');
    if (scheduleEl) {
        scheduleEl.addEventListener('click', e => {
            const btn = e.target.closest('.flag-btn');
            if (!btn) return;
            
            const key = btn.dataset.week + '_' + btn.dataset.idx;
            const type = btn.dataset.type;
            
            if (state.flags[key] === type) {
                delete state.flags[key];
                btn.classList.remove('flagged');
            } else {
                state.flags[key] = type;
                btn.parentElement.querySelectorAll('.flag-btn').forEach(b => b.classList.remove('flagged'));
                btn.classList.add('flagged');
            }
            
            saveState(state);
            renderRevisionList();
        });
    }
    
    renderRevisionList();

    // Tab-switch hooks
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            if (tab.dataset.tab === 'analytics') { setTimeout(renderAnalytics, 200); setTimeout(renderWeakAreas, 300); }
            if (tab.dataset.tab === 'daily') { setTimeout(renderMockChart, 200); setTimeout(renderDailyHoursChart, 200); }
        });
    });
    
    // New features
    initQuoteBanner();
    renderAchievements();
}

// ===== 1. POMODORO TIMER =====
let pomodoroTimer = null;
let pomodoroTimeLeft = 25 * 60;
let isPomodoroRunning = false;
let isBreak = false;
let sessionsToday = 0;

function initPomodoro() {
    const fab = document.getElementById('pomodoroFab');
    const panel = document.getElementById('pomodoroPanel');
    const closeBtn = document.getElementById('pomodoroClose');
    const startBtn = document.getElementById('pomodoroStart');
    const resetBtn = document.getElementById('pomodoroReset');
    const workInput = document.getElementById('pomWorkMin');
    const breakInput = document.getElementById('pomBreakMin');
    
    if (!fab || !panel || !closeBtn || !startBtn || !resetBtn) {
        console.log('Pomodoro: Missing DOM elements');
        return;
    }
    
    fab.addEventListener('click', () => {
        panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    });
    
    closeBtn.addEventListener('click', () => {
        panel.style.display = 'none';
    });
    
    startBtn.addEventListener('click', () => {
        if (isPomodoroRunning) {
            clearInterval(pomodoroTimer);
            isPomodoroRunning = false;
            startBtn.textContent = 'Start';
        } else {
            isPomodoroRunning = true;
            startBtn.textContent = 'Pause';
            pomodoroTimer = setInterval(pomodoroTick, 1000);
        }
    });
    
    resetBtn.addEventListener('click', resetPomodoro);
    
    if (workInput && breakInput) {
        [workInput, breakInput].forEach(inp => inp.addEventListener('change', () => {
            if (!isPomodoroRunning) resetPomodoro();
        }));
    }
    
    updatePomodoroDisplay();
    console.log('Pomodoro initialized');
}

function resetPomodoro() {
    clearInterval(pomodoroTimer);
    isPomodoroRunning = false;
    isBreak = false;
    document.getElementById('pomodoroStart').textContent = 'Start';
    document.getElementById('pomodoroLabel').textContent = 'Focus';
    pomodoroTimeLeft = (parseInt(document.getElementById('pomWorkMin').value) || 25) * 60;
    updatePomodoroDisplay();
}

function pomodoroTick() {
    if (pomodoroTimeLeft > 0) {
        pomodoroTimeLeft--;
        updatePomodoroDisplay();
    } else {
        playBeep();
        if (!isBreak) {
            sessionsToday++;
            document.getElementById('pomodoroSessions').textContent = sessionsToday;
            isBreak = true;
            pomodoroTimeLeft = (parseInt(document.getElementById('pomBreakMin').value) || 5) * 60;
            document.getElementById('pomodoroLabel').textContent = 'Break';
            
            const hoursInput = document.getElementById('hoursInput');
            const workMins = parseInt(document.getElementById('pomWorkMin').value) || 25;
            let currentVal = parseFloat(hoursInput.value) || 0;
            hoursInput.value = (currentVal + (workMins / 60)).toFixed(2);
            showToast(`Pomodoro completed! ${workMins} mins added to draft log.`);
        } else {
            isBreak = false;
            pomodoroTimeLeft = (parseInt(document.getElementById('pomWorkMin').value) || 25) * 60;
            document.getElementById('pomodoroLabel').textContent = 'Focus';
            showToast('Break over! Time to focus.');
        }
        isPomodoroRunning = false;
        clearInterval(pomodoroTimer);
        document.getElementById('pomodoroStart').textContent = 'Start';
        updatePomodoroDisplay();
    }
}

function updatePomodoroDisplay() {
    const m = Math.floor(pomodoroTimeLeft / 60);
    const s = pomodoroTimeLeft % 60;
    const display = document.getElementById('pomodoroDisplay');
    if (display) display.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    
    const total = isBreak ? (parseInt(document.getElementById('pomBreakMin').value) || 5) * 60 : (parseInt(document.getElementById('pomWorkMin').value) || 25) * 60;
    const pct = pomodoroTimeLeft / total;
    const ring = document.getElementById('pomodoroRingCircle');
    if (ring) ring.style.strokeDashoffset = 339.3 - (pct * 339.3);
}

function playBeep() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.5);
    } catch(e) {}
}


// ===== 2. QUICK NOTES =====
function initNotes() {
    const subjSelect = document.getElementById('noteSubject');
    if (!subjSelect) { console.log('Notes: Missing DOM'); return; }
    
    SUBJECTS.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id; opt.textContent = s.name;
        subjSelect.appendChild(opt);
    });
    
    document.getElementById('addNoteBtn').addEventListener('click', () => {
        const subj = document.getElementById('noteSubject').value;
        const title = document.getElementById('noteTitle').value.trim();
        const content = document.getElementById('noteContent').value.trim();
        
        if (!subj || (!content && !pendingFile)) return showToast('Subject and content (or file) required');
        
        const note = { id: Date.now().toString(), subj, title: title || 'Quick Note', content, timestamp: Date.now() };
        if (pendingFile) {
            note.file = { name: pendingFile.name, type: pendingFile.type, data: pendingFile.data };
        }
        
        state.notes.push(note);
        saveState(state);
        
        document.getElementById('noteTitle').value = '';
        document.getElementById('noteContent').value = '';
        clearFilePreview();
        renderNotes();
        showToast('Note saved');
    });
    
    renderNotes();
    console.log('Notes initialized');
}

function renderNotes() {
    const container = document.getElementById('notesList');
    if (!container) return;
    
    if (!state.notes || !state.notes.length) {
        container.innerHTML = '<div class="empty-state"><i data-lucide="notebook" class="empty-icon"></i>No notes yet.</div>';
        lucide.createIcons();
        return;
    }
    
    const grouped = {};
    state.notes.forEach(n => {
        if (!grouped[n.subj]) grouped[n.subj] = [];
        grouped[n.subj].push(n);
    });
    
    container.innerHTML = Object.keys(grouped).map(subjId => {
        const sObj = SUBJECTS.find(s => s.id === subjId);
        const name = sObj ? sObj.name : 'Other';
        return `
        <div class="note-subject-group">
            <div class="note-subject-title"><i data-lucide="folder"></i> ${name}</div>
            ${grouped[subjId].sort((a,b) => b.timestamp - a.timestamp).map(n => {
                let attachmentHtml = '';
                if (n.file) {
                    const isImg = n.file.type && n.file.type.startsWith('image/');
                    if (isImg) {
                        attachmentHtml = `<div class="note-attachment" style="flex-direction:column;align-items:flex-start;">
                            <div style="display:flex;align-items:center;gap:8px;"><i data-lucide="image" style="width:16px;height:16px;"></i><a href="#" onclick="openDataUrl('${n.file.data}', '${n.file.name}'); return false;">${n.file.name}</a></div>
                            <img src="${n.file.data}">
                        </div>`;
                    } else {
                        attachmentHtml = `<div class="note-attachment">
                            <i data-lucide="file-text" style="width:16px;height:16px;"></i>
                            <a href="#" onclick="openDataUrl('${n.file.data}', '${n.file.name}'); return false;">${n.file.name}</a>
                        </div>`;
                    }
                }
                return `
                <div class="note-card glass-card">
                    <div class="note-card-header">
                        <span class="note-card-title">${n.title}</span>
                        <button class="note-delete" data-id="${n.id}"><i data-lucide="trash-2"></i></button>
                    </div>
                    ${n.content ? `<div class="note-card-content">${n.content}</div>` : ''}
                    ${attachmentHtml}
                </div>`;
            }).join('')}
        </div>`;
    }).join('');
    
    lucide.createIcons();
    
    container.querySelectorAll('.note-delete').forEach(btn => {
        btn.addEventListener('click', () => {
            state.notes = state.notes.filter(n => n.id !== btn.dataset.id);
            saveState(state);
            renderNotes();
        });
    });
}


// ===== 3. MOCK SCORES =====
let mockTrendChart = null;

function initMocks() {
    const mockForm = document.getElementById('mockForm');
    if (!mockForm) { console.log('Mocks: Missing DOM'); return; }
    
    mockForm.addEventListener('submit', e => {
        e.preventDefault();
        const paper = document.getElementById('mockPaper').value;
        const score = parseFloat(document.getElementById('mockScore').value);
        const total = parseFloat(document.getElementById('mockTotal').value);
        const notes = document.getElementById('mockNotes').value;
        
        if (isNaN(score)) return;
        
        state.mockScores.push({ id: Date.now().toString(), date: new Date().toISOString().split('T')[0], paper, score, total, notes });
        saveState(state);
        e.target.reset();
        
        renderMocks();
        renderMockChart();
        showToast('Mock score saved');
    });
    
    renderMocks();
    console.log('Mocks initialized');
}

function renderMocks() {
    const container = document.getElementById('mockEntries');
    const row = document.getElementById('mockStatsRow');
    const chartCard = document.getElementById('mockChartCard');
    if (!container || !row || !chartCard) return;
    
    if (!state.mockScores || !state.mockScores.length) {
        container.innerHTML = '<div class="empty-state">No mock scores logged yet.</div>';
        row.style.display = 'none';
        chartCard.style.display = 'none';
        return;
    }
    
    row.style.display = 'grid';
    chartCard.style.display = 'block';
    
    const best = Math.max(...state.mockScores.map(m => m.score));
    const avg = state.mockScores.reduce((a,b) => a+b.score, 0) / state.mockScores.length;
    const latest = state.mockScores[state.mockScores.length-1].score;
    
    document.getElementById('mockBest').textContent = best;
    document.getElementById('mockAvg').textContent = avg.toFixed(1);
    document.getElementById('mockLatest').textContent = latest;
    
    container.innerHTML = [...state.mockScores].reverse().map(m => `
        <div class="mock-entry glass-card">
            <div class="mock-entry-info">
                <span style="font-size:0.8rem;color:var(--text-secondary)">${m.date} · <span class="badge badge-${m.paper.toLowerCase()}">${m.paper}</span></span>
                ${m.notes ? `<span style="font-size:0.9rem">${m.notes}</span>` : ''}
            </div>
            <div style="text-align:right">
                <span class="mock-entry-score">${m.score}</span><span style="color:var(--text-muted);font-size:0.8rem">/${m.total}</span>
                <button class="log-delete" data-id="${m.id}" style="margin-left:8px;"><i data-lucide="trash-2"></i></button>
            </div>
        </div>
    `).join('');
    
    lucide.createIcons();
    container.querySelectorAll('.log-delete').forEach(btn => {
        btn.addEventListener('click', () => {
            state.mockScores = state.mockScores.filter(m => m.id !== btn.dataset.id);
            saveState(state);
            renderMocks();
            renderMockChart();
        });
    });
}

function renderMockChart() {
    if (!state.mockScores || !state.mockScores.length || typeof ApexCharts === 'undefined') return;
    
    const csScores = state.mockScores.filter(m => m.paper === 'CS');
    const daScores = state.mockScores.filter(m => m.paper === 'DA');
    
    const series = [];
    if (csScores.length) series.push({ name: 'CS Scores', data: csScores.map(m => ({ x: m.date, y: m.score })) });
    if (daScores.length) series.push({ name: 'DA Scores', data: daScores.map(m => ({ x: m.date, y: m.score })) });
    if (!series.length) return;
    
    const isDark = document.documentElement.dataset.theme === 'dark';
    const textColor = isDark ? '#94a3b8' : '#475569';
    
    const options = {
        series: series,
        chart: { type: 'line', height: 250, toolbar: { show: false }, background: 'transparent' },
        colors: ['#a78bfa', '#2dd4bf'],
        stroke: { curve: 'smooth', width: 3 },
        markers: { size: 4 },
        xaxis: { type: 'category', labels: { style: { colors: textColor } }, axisBorder: {show: false}, axisTicks: {show: false} },
        yaxis: { labels: { style: { colors: textColor } } },
        grid: { borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
        legend: { labels: { colors: textColor } },
        theme: { mode: isDark ? 'dark' : 'light' }
    };
    
    if (mockTrendChart) mockTrendChart.destroy();
    mockTrendChart = new ApexCharts(document.querySelector("#mockTrendChart"), options);
    mockTrendChart.render();
}


// ===== 4. ANALYTICS =====
let weeklyChart, subjTimeChart;

function renderAnalytics() {
    if (typeof ApexCharts === 'undefined') return;
    const isDark = document.documentElement.dataset.theme === 'dark';
    const textColor = isDark ? '#94a3b8' : '#475569';
    
    const uniqueDays = new Set(state.logs.map(l => l.date)).size;
    const totalHours = state.logs.reduce((s,l) => s+l.hours, 0);
    const avg = uniqueDays ? (totalHours/uniqueDays).toFixed(1) : 0;
    
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
    const recentLogs = state.logs.filter(l => l.date >= thirtyDaysAgo);
    const recentUnique = new Set(recentLogs.map(l => l.date)).size;
    const consistency = Math.round((recentUnique / 30) * 100);
    
    const dayCounts = {0:0,1:0,2:0,3:0,4:0,5:0,6:0};
    const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    state.logs.forEach(l => {
        const d = new Date(l.date).getDay();
        dayCounts[d] += l.hours;
    });
    let bestDay = '--';
    let maxH = 0;
    for (let i=0; i<7; i++) { if(dayCounts[i]>maxH) { maxH=dayCounts[i]; bestDay = dayNames[i]; } }
    
    const pyqs = state.logs.reduce((s,l) => s+(l.pyqs||0), 0);
    
    document.getElementById('avgHoursDay').textContent = avg;
    document.getElementById('consistencyScore').textContent = consistency + '%';
    document.getElementById('bestStudyDay').textContent = bestDay;
    document.getElementById('totalPYQs').textContent = pyqs;
    
    const last7 = [];
    for(let i=6; i>=0; i--) {
        const d = new Date(Date.now() - i*86400000);
        const dStr = d.toISOString().split('T')[0];
        const h = state.logs.filter(l => l.date === dStr).reduce((s,l)=>s+l.hours,0);
        last7.push({ x: dayNames[d.getDay()].substring(0,3), y: h });
    }
    
    if (weeklyChart) weeklyChart.destroy();
    weeklyChart = new ApexCharts(document.querySelector("#weeklyHoursChart"), {
        series: [{ name: 'Hours', data: last7 }],
        chart: { type: 'area', height: 250, toolbar: {show:false}, background: 'transparent' },
        colors: ['#3b82f6'], fill: { opacity: 0.2 },
        stroke: { curve: 'smooth', width: 2 },
        xaxis: { labels: { style: { colors: textColor } }, axisBorder: {show: false}, axisTicks: {show: false} },
        yaxis: { labels: { style: { colors: textColor } } },
        grid: { borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }
    });
    weeklyChart.render();
    
    const subjHours = {};
    state.logs.forEach(l => {
        if (!l.subject) return;
        if (!subjHours[l.subject]) subjHours[l.subject] = 0;
        subjHours[l.subject] += l.hours;
    });
    const sSeries = [], sLabels = [];
    Object.keys(subjHours).forEach(k => {
        const s = SUBJECTS.find(x => x.id === k);
        if (s && subjHours[k] > 0) { sSeries.push(subjHours[k]); sLabels.push(s.name); }
    });
    
    if (subjTimeChart) subjTimeChart.destroy();
    subjTimeChart = new ApexCharts(document.querySelector("#subjectTimeChart"), {
        series: sSeries.length ? sSeries : [1],
        labels: sLabels.length ? sLabels : ['No data'],
        chart: { type: 'pie', height: 250, background: 'transparent' },
        colors: sSeries.length ? ['#a78bfa', '#2dd4bf', '#fbbf24', '#60a5fa', '#f87171', '#c084fc', '#34d399'] : ['rgba(148, 163, 184, 0.2)'],
        stroke: { show: false },
        legend: { position: 'right', labels: { colors: textColor } },
        dataLabels: { enabled: false }
    });
    subjTimeChart.render();
}

// ===== 5. REVISION FLAGS =====
function renderRevisionList() {
    const list = document.getElementById('revisionList');
    const countEl = document.getElementById('revisionCount');
    const section = document.getElementById('revisionListSection');
    if (!list || !countEl || !section) return;
    
    const flaggedKeys = Object.keys(state.flags || {});
    if (!flaggedKeys.length) {
        section.style.display = 'none';
        countEl.style.display = 'none';
        return;
    }
    
    countEl.style.display = 'flex';
    countEl.textContent = flaggedKeys.length;
    
    let html = '';
    flaggedKeys.forEach(k => {
        const parts = k.split('_');
        const wId = parts[0];
        const tIdx = parseInt(parts[1]);
        const type = state.flags[k];
        
        let foundTopic = '';
        let phaseNum = 1;
        
        SCHEDULE.forEach(p => {
            const w = p.weeks.find(x => x.id === wId);
            if (w && w.topics[tIdx]) {
                foundTopic = w.topics[tIdx];
                phaseNum = p.phase;
            }
        });
        
        if (foundTopic) {
            const icon = type === 'hard' ? '<i data-lucide="alert-circle" style="color:var(--accent-red);width:14px;height:14px;"></i>' : '<i data-lucide="bookmark" style="color:var(--accent-orange);width:14px;height:14px;"></i>';
            html += `<li class="revision-item" onclick="jumpToTopic(${phaseNum}, '${wId}')">
                ${icon} ${foundTopic}
            </li>`;
        }
    });
    
    list.innerHTML = html;
    lucide.createIcons();
}

window.jumpToTopic = function(phaseNum, weekId) {
    // Close dropdown
    document.getElementById('revisionListSection').style.display = 'none';
    // Switch to schedule tab
    document.querySelector('.tab[data-tab="schedule"]').click();
    document.querySelector(`.phase-btn[data-phase="${phaseNum}"]`).click();
    setTimeout(() => {
        const card = document.getElementById('week-' + weekId);
        if (card) {
            card.classList.add('expanded');
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.style.borderImage = 'linear-gradient(135deg, var(--accent-orange), var(--accent-red)) 1';
            setTimeout(() => card.style.borderImage = '', 2000);
        }
    }, 100);
}

// ===== 6. FILE UPLOAD =====
let pendingFile = null;

function initFileUpload() {
    const dropZone = document.getElementById('fileDropZone');
    const fileInput = document.getElementById('noteFileInput');
    const preview = document.getElementById('filePreview');
    if (!dropZone || !fileInput) return;
    
    dropZone.addEventListener('click', () => fileInput.click());
    
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });
    
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length) handleFile(fileInput.files[0]);
    });
}

function handleFile(file) {
    const maxSize = 800 * 1024; // 800KB
    if (file.size > maxSize) { showToast('File too large. Max 800KB.'); return; }
    
    const preview = document.getElementById('filePreview');
    const reader = new FileReader();
    
    reader.onload = () => {
        pendingFile = { name: file.name, type: file.type, data: reader.result };
        preview.style.display = 'block';
        const isImage = file.type.startsWith('image/');
        preview.innerHTML = `<div class="file-preview-item">
            <i data-lucide="${isImage ? 'image' : 'file-text'}" style="width:20px;height:20px;flex-shrink:0;"></i>
            <span class="file-name">${file.name}</span>
            <button class="file-remove" onclick="clearFilePreview()"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
        </div>
        ${isImage ? `<img src="${reader.result}" style="max-width:100%;max-height:150px;border-radius:8px;margin-top:8px;">` : ''}`;
        lucide.createIcons();
    };
    reader.readAsDataURL(file);
}

window.clearFilePreview = function() {
    pendingFile = null;
    const preview = document.getElementById('filePreview');
    if (preview) { preview.style.display = 'none'; preview.innerHTML = ''; }
    document.getElementById('noteFileInput').value = '';
}

// ===== 6.1 RESOURCE FILE UPLOAD =====
let pendingResourceFile = null;

function initResourceFileUpload() {
    const dropZone = document.getElementById('resourceFileDropZone');
    const fileInput = document.getElementById('resourceFileInput');
    const preview = document.getElementById('resourceFilePreview');
    const saveBtn = document.getElementById('addCustomResourceBtn');
    if (!dropZone || !fileInput) return;
    
    dropZone.addEventListener('click', () => fileInput.click());
    
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) handleResourceFile(e.dataTransfer.files[0]);
    });
    
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length) handleResourceFile(fileInput.files[0]);
    });
    
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            const section = document.getElementById('customResourceSection').value.trim();
            const title = document.getElementById('customResourceTitle').value.trim();
            const url = document.getElementById('customResourceUrl').value.trim();
            
            if (!section || !title) return showToast('Section and Title are required');
            if (!url && !pendingResourceFile) return showToast('Please provide a URL or attach a file');
            
            const res = {
                id: Date.now().toString(),
                section: section,
                name: title,
                isCustom: true
            };
            
            if (pendingResourceFile) {
                res.url = pendingResourceFile.data;
                res.isFile = true;
                res.desc = 'Uploaded File: ' + pendingResourceFile.name;
            } else {
                res.url = url;
                res.isFile = false;
            }
            
            if(!state.customResources) state.customResources = [];
            state.customResources.push(res);
            saveState(state);
            
            // Reset form
            document.getElementById('customResourceSection').value = '';
            document.getElementById('customResourceTitle').value = '';
            document.getElementById('customResourceUrl').value = '';
            clearResourceFilePreview();
            document.getElementById('addResourceForm').style.display = 'none';
            document.querySelector('#tab-resources .btn-primary').style.display = 'flex';
            
            renderResources();
            showToast('Resource added!');
        });
    }
}

function handleResourceFile(file) {
    const maxSize = 800 * 1024; // 800KB
    if (file.size > maxSize) { showToast('File too large. Max 800KB.'); return; }
    
    const preview = document.getElementById('resourceFilePreview');
    const reader = new FileReader();
    
    reader.onload = () => {
        pendingResourceFile = { name: file.name, type: file.type, data: reader.result };
        preview.style.display = 'block';
        const isImage = file.type.startsWith('image/');
        preview.innerHTML = `<div class="file-preview-item">
            <i data-lucide="${isImage ? 'image' : 'file-text'}" style="width:20px;height:20px;flex-shrink:0;"></i>
            <span class="file-name">${file.name}</span>
            <button class="file-remove" onclick="clearResourceFilePreview()"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
        </div>`;
        lucide.createIcons();
    };
    reader.readAsDataURL(file);
}

window.clearResourceFilePreview = function() {
    pendingResourceFile = null;
    const preview = document.getElementById('resourceFilePreview');
    if (preview) { preview.style.display = 'none'; preview.innerHTML = ''; }
    document.getElementById('resourceFileInput').value = '';
}



// ===== 6.2 DATA URL OPEN HELPER =====
window.openDataUrl = function(dataUrl, fileName) {
    try {
        const arr = dataUrl.split(',');
        const mime = arr[0].match(/:(.*?);/)[1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while(n--){
            u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], {type: mime});
        const blobUrl = URL.createObjectURL(blob);
        
        // Open viewable types in new tab, download others
        if (mime.startsWith('image/') || mime === 'application/pdf' || mime.startsWith('text/')) {
            window.open(blobUrl, '_blank');
        } else {
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = fileName || 'download';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
        
        // Clean up memory after a minute
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch(e) {
        console.error("Error opening file", e);
        showToast("Error opening file");
    }
}

// ===== 7. DAILY HOURS CHART =====
let dailyHoursChart = null;

function renderDailyHoursChart() {
    if (typeof ApexCharts === 'undefined') return;
    const el = document.querySelector("#dailyHoursChart");
    if (!el) return;
    
    const isDark = document.documentElement.dataset.theme === 'dark';
    const textColor = isDark ? '#94a3b8' : '#475569';
    
    // 1. Find how many days of data we have, up to 30 max. Minimum 7 days.
    let minDate = new Date(Date.now() - 6 * 86400000); // 7 days ago
    state.logs.forEach(l => {
        const d = new Date(l.date);
        if (d < minDate) minDate = d;
    });
    
    const diffTime = Math.abs(new Date() - minDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const numDays = Math.min(Math.max(diffDays, 7), 30); // 7 to 30 days
    
    // 2. Generate chart data
    const chartData = [];
    const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    for (let i = numDays - 1; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000);
        const dStr = d.toISOString().split('T')[0];
        const h = state.logs.filter(l => l.date === dStr).reduce((s, l) => s + l.hours, 0);
        chartData.push({ x: `${dayNames[d.getDay()]} ${d.getDate()}`, y: h });
    }
    
    // 3. Make container scrollable
    el.style.overflowX = 'auto';
    el.style.overflowY = 'hidden';
    
    // Webkit scrollbar hiding for cleaner look
    el.style.scrollbarWidth = 'none';
    
    // 4. Calculate width to fit exactly 7 days in the viewport
    // parent is the glass-card container
    const containerWidth = el.parentElement.clientWidth - 48; // minus padding
    const dayWidth = containerWidth / 7;
    const chartWidth = Math.max(containerWidth, numDays * dayWidth);
    
    if (dailyHoursChart) dailyHoursChart.destroy();
    dailyHoursChart = new ApexCharts(el, {
        series: [{ name: 'Hours', data: chartData }],
        chart: { 
            type: 'bar', 
            height: 250, 
            width: chartWidth,
            toolbar: { show: false }, 
            background: 'transparent' 
        },
        colors: ['#a78bfa'],
        plotOptions: { bar: { borderRadius: 4, columnWidth: '60%' } },
        xaxis: { labels: { style: { colors: textColor, fontSize: '10px' } }, axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis: { labels: { style: { colors: textColor } } },
        grid: { borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
        dataLabels: { enabled: false }
    });
    
    dailyHoursChart.render().then(() => {
        // Auto-scroll to the rightmost (latest 7 days)
        setTimeout(() => el.scrollLeft = el.scrollWidth, 100);
    });
}


// ===== 8. MOTIVATIONAL QUOTE BANNER =====
const GATE_QUOTES = [
    { text: "Consistency beats intensity. Show up every day.", author: "Study Wisdom" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
    { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Dream big. Start small. Act now.", author: "Robin Sharma" },
    { text: "A year from now you'll wish you had started today.", author: "Karen Lamb" },
    { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
    { text: "Hard work beats talent when talent doesn't work hard.", author: "Tim Notke" },
    { text: "The difference between ordinary and extraordinary is that little extra.", author: "Jimmy Johnson" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "Success doesn't come from what you do occasionally. It comes from what you do consistently.", author: "Marie Forleo" },
    { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
    { text: "The pain you feel today will be the strength you feel tomorrow.", author: "Unknown" },
    { text: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" },
    { text: "Every expert was once a beginner.", author: "Helen Hayes" },
    { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
    { text: "Your limitation—it's only your imagination.", author: "Unknown" },
    { text: "The only limit to our realization of tomorrow is our doubts of today.", author: "Franklin D. Roosevelt" },
    { text: "Studying is not about time, it's about effort and focus.", author: "Study Wisdom" },
    { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
    { text: "GATE is not just an exam, it's a journey of mastering fundamentals.", author: "GATE Toppers" },
    { text: "Solve one more problem today than you did yesterday.", author: "Study Wisdom" },
    { text: "The best preparation for tomorrow is doing your best today.", author: "H. Jackson Brown Jr." },
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
    { text: "Don't compare your Chapter 1 to someone else's Chapter 20.", author: "Unknown" },
    { text: "Revision is the mother of learning.", author: "Academic Proverb" },
    { text: "If you can't explain it simply, you don't understand it well enough.", author: "Albert Einstein" },
    { text: "The more you practice, the luckier you get.", author: "Gary Player" },
    { text: "Education is not the filling of a pail, but the lighting of a fire.", author: "W.B. Yeats" },
    { text: "One PYQ a day keeps the exam stress away.", author: "GATE Toppers" },
    { text: "The only person you are destined to become is the person you decide to be.", author: "Ralph Waldo Emerson" },
    { text: "Fall seven times, stand up eight.", author: "Japanese Proverb" },
    { text: "Motivation gets you going. Discipline keeps you growing.", author: "John Maxwell" },
    { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
    { text: "Don't let what you cannot do interfere with what you can do.", author: "John Wooden" },
    { text: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "Make each day your masterpiece.", author: "John Wooden" },
    { text: "Strive for progress, not perfection.", author: "Unknown" },
    { text: "A little progress each day adds up to big results.", author: "Satya Nani" },
    { text: "Knowledge is power. Practice is the key.", author: "Study Wisdom" },
    { text: "What seems hard now will one day be your warm-up.", author: "Unknown" },
    { text: "Stay hungry, stay foolish.", author: "Steve Jobs" },
    { text: "Study hard in silence. Let your GATE score make the noise.", author: "Unknown" },
    { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "You are never too old to set another goal or dream a new dream.", author: "C.S. Lewis" },
    { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
    { text: "Don't be afraid to give up the good to go for the great.", author: "John D. Rockefeller" },
    { text: "Your grades don't define you, but your effort does.", author: "Study Wisdom" },
    { text: "Repetition is the mother of skill.", author: "Tony Robbins" },
    { text: "Today is hard, tomorrow will be worse, but the day after will be sunshine.", author: "Jack Ma" },
    { text: "Stop doubting yourself, work hard, and make it happen.", author: "Unknown" },
    { text: "Success is walking from failure to failure with no loss of enthusiasm.", author: "Winston Churchill" },
    { text: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein" },
    { text: "I find that the harder I work, the more luck I seem to have.", author: "Thomas Jefferson" },
    { text: "Don't wish it were easier. Wish you were better.", author: "Jim Rohn" },
    { text: "The mind is everything. What you think, you become.", author: "Buddha" },
    { text: "Persistence guarantees that results are inevitable.", author: "Paramhansa Yogananda" },
    { text: "Winners are not people who never fail, but people who never quit.", author: "Unknown" },
    { text: "Study like there's no tomorrow. Because if you keep putting things off, there won't be.", author: "Study Wisdom" },
    { text: "If you're going through hell, keep going.", author: "Winston Churchill" },
    { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
    { text: "There are no secrets to success. It is the result of preparation and hard work.", author: "Colin Powell" },
    { text: "Quality is not an act. It is a habit.", author: "Aristotle" },
    { text: "Difficult roads often lead to beautiful destinations.", author: "Unknown" },
    { text: "Math is not about numbers. It's about understanding.", author: "Study Wisdom" },
    { text: "Every problem has a solution. You just have to be creative enough to find it.", author: "Travis Kalanick" },
    { text: "Learning never exhausts the mind.", author: "Leonardo da Vinci" },
    { text: "Work hard, dream big, never give up.", author: "Unknown" },
    { text: "GATE rank is just a number. The knowledge you gain lasts forever.", author: "GATE Toppers" },
    { text: "When you feel like quitting, remember why you started.", author: "Unknown" },
    { text: "There is no substitute for hard work.", author: "Thomas Edison" },
    { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
    { text: "Study without desire spoils the memory, and it retains nothing.", author: "Leonardo da Vinci" },
    { text: "Be so good they can't ignore you.", author: "Steve Martin" },
    { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
    { text: "The only way to learn mathematics is to do mathematics.", author: "Paul Halmos" },
    { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" },
    { text: "What we learn with pleasure we never forget.", author: "Alfred Mercier" },
    { text: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" },
    { text: "Intelligence plus character—that is the goal of true education.", author: "Martin Luther King Jr." },
    { text: "Aim for the moon. Even if you miss, you'll land among the stars.", author: "Les Brown" },
    { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
    { text: "Nothing worth having comes easy.", author: "Theodore Roosevelt" },
    { text: "Your positive action combined with positive thinking results in success.", author: "Shiv Khera" },
    { text: "Once you stop learning, you start dying.", author: "Albert Einstein" },
    { text: "Patience, persistence, and perspiration make an unbeatable combination for success.", author: "Napoleon Hill" },
    { text: "Success is the progressive realization of a worthy goal.", author: "Earl Nightingale" },
    { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
    { text: "Well done is better than well said.", author: "Benjamin Franklin" },
    { text: "What you do today can improve all your tomorrows.", author: "Ralph Marston" },
    { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
    { text: "The roots of education are bitter, but the fruit is sweet.", author: "Aristotle" },
    { text: "Great things never come from comfort zones.", author: "Unknown" },
    { text: "Believe in yourself and all that you are.", author: "Christian D. Larson" },
    { text: "It's not about having time. It's about making time.", author: "Unknown" },
    { text: "Today's sacrifice is tomorrow's success.", author: "Study Wisdom" }
];

function initQuoteBanner() {
    const textEl = document.getElementById('quoteText');
    const authorEl = document.getElementById('quoteAuthor');
    if (!textEl || !authorEl) return;
    
    // Use day-of-year to rotate daily
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now - start) / (1000 * 60 * 60 * 24));
    const quote = GATE_QUOTES[dayOfYear % GATE_QUOTES.length];
    
    textEl.textContent = `"${quote.text}"`;
    authorEl.textContent = `— ${quote.author}`;
}

// ===== 9. MILESTONE ACHIEVEMENTS =====
const ACHIEVEMENTS = [
    { id: 'first_steps', icon: 'footprints', name: 'First Steps', desc: 'Complete your first 10 topics', check: () => { const d = Object.values(state.checks || {}).filter(Boolean).length; return d >= 10; } },
    { id: 'half_century', icon: 'award', name: 'Half Century', desc: 'Complete 50 topics', check: () => { const d = Object.values(state.checks || {}).filter(Boolean).length; return d >= 50; } },
    { id: 'century', icon: 'crown', name: 'Century', desc: 'Complete 100 topics', check: () => { const d = Object.values(state.checks || {}).filter(Boolean).length; return d >= 100; } },
    { id: 'streak_3', icon: 'flame', name: 'Warming Up', desc: 'Maintain a 3-day study streak', check: () => (state.streak || 0) >= 3 },
    { id: 'streak_7', icon: 'zap', name: 'Streak Master', desc: 'Maintain a 7-day study streak', check: () => (state.streak || 0) >= 7 },
    { id: 'streak_30', icon: 'shield', name: 'Iron Will', desc: 'Maintain a 30-day study streak', check: () => (state.streak || 0) >= 30 },
    { id: 'first_mock', icon: 'file-check', name: 'Test Taker', desc: 'Take your first mock test', check: () => (state.mockScores || []).length >= 1 },
    { id: 'mock_5', icon: 'swords', name: 'Mock Warrior', desc: 'Take 5 mock tests', check: () => (state.mockScores || []).length >= 5 },
    { id: 'mock_10', icon: 'target', name: 'Mock Veteran', desc: 'Take 10 mock tests', check: () => (state.mockScores || []).length >= 10 },
    { id: 'note_taker', icon: 'notebook-pen', name: 'Note Taker', desc: 'Save 10 notes', check: () => (state.notes || []).length >= 10 },
    { id: 'note_master', icon: 'book-open', name: 'Knowledge Base', desc: 'Save 25 notes', check: () => (state.notes || []).length >= 25 },
    { id: 'first_log', icon: 'calendar-plus', name: 'Day One', desc: 'Log your first study session', check: () => (state.logs || []).length >= 1 },
    { id: 'log_week', icon: 'calendar-range', name: 'Weekly Logger', desc: 'Log 7 study sessions', check: () => (state.logs || []).length >= 7 },
    { id: 'log_month', icon: 'calendar-check', name: 'Monthly Grinder', desc: 'Log 30 study sessions', check: () => (state.logs || []).length >= 30 },
    { id: 'hours_50', icon: 'clock', name: 'Dedicated', desc: 'Study for 50 total hours', check: () => { const t = (state.logs || []).reduce((s, l) => s + (l.hours || 0), 0); return t >= 50; } },
    { id: 'hours_200', icon: 'timer', name: 'Grinder', desc: 'Study for 200 total hours', check: () => { const t = (state.logs || []).reduce((s, l) => s + (l.hours || 0), 0); return t >= 200; } },
    { id: 'halfway', icon: 'flag', name: 'Halfway There', desc: 'Reach 50% overall progress', check: () => {
        const total = SCHEDULE.flatMap(p => p.weeks.flatMap(w => { const c = (state.customTopics && state.customTopics[w.id]) || []; return [...w.topics, ...c]; })).length;
        const done = Object.values(state.checks || {}).filter(Boolean).length;
        return total > 0 && (done / total) >= 0.5;
    }},
    { id: 'almost', icon: 'rocket', name: 'Almost There', desc: 'Reach 90% overall progress', check: () => {
        const total = SCHEDULE.flatMap(p => p.weeks.flatMap(w => { const c = (state.customTopics && state.customTopics[w.id]) || []; return [...w.topics, ...c]; })).length;
        const done = Object.values(state.checks || {}).filter(Boolean).length;
        return total > 0 && (done / total) >= 0.9;
    }},
    { id: 'score_70', icon: 'star', name: 'Scorer', desc: 'Score 70+ in a mock test', check: () => (state.mockScores || []).some(m => (m.score / m.total * 100) >= 70) },
    { id: 'score_80', icon: 'sparkles', name: 'High Scorer', desc: 'Score 80+ in a mock test', check: () => (state.mockScores || []).some(m => (m.score / m.total * 100) >= 80) }
];

// Track previously unlocked achievements to detect new unlocks
let _previouslyUnlocked = new Set();
let _achievementsInitialized = false;

function renderAchievements() {
    const grid = document.getElementById('achievementsGrid');
    const countEl = document.getElementById('achievementsCount');
    if (!grid) return;
    
    let unlocked = 0;
    const currentlyUnlocked = new Set();
    
    grid.innerHTML = ACHIEVEMENTS.map(a => {
        const earned = a.check();
        if (earned) {
            unlocked++;
            currentlyUnlocked.add(a.id);
        }
        return `<div class="achievement-badge ${earned ? 'unlocked' : 'locked'}" title="${a.desc}">
            <div class="achievement-icon"><i data-lucide="${a.icon}"></i></div>
            <span class="achievement-name">${a.name}</span>
        </div>`;
    }).join('');
    
    if (countEl) countEl.textContent = `${unlocked}/${ACHIEVEMENTS.length} Unlocked`;
    lucide.createIcons();
    
    // Check for NEW unlocks (only after first render)
    if (_achievementsInitialized) {
        for (const id of currentlyUnlocked) {
            if (!_previouslyUnlocked.has(id)) {
                const achievement = ACHIEVEMENTS.find(a => a.id === id);
                if (achievement) {
                    celebrateAchievement(achievement);
                    break; // Only celebrate one at a time
                }
            }
        }
    }
    
    _previouslyUnlocked = currentlyUnlocked;
    _achievementsInitialized = true;
}

function celebrateAchievement(achievement) {
    // Play celebration chime
    playAchievementSound();
    
    // Create celebration overlay
    const overlay = document.createElement('div');
    overlay.className = 'achievement-celebration';
    overlay.innerHTML = `
        <div class="achievement-celebration-content">
            <div class="achievement-celebration-particles"></div>
            <div class="achievement-celebration-icon"><i data-lucide="${achievement.icon}"></i></div>
            <h2>Achievement Unlocked!</h2>
            <h3>${achievement.name}</h3>
            <p>${achievement.desc}</p>
            <button class="btn btn-primary" onclick="this.closest('.achievement-celebration').remove()">Awesome!</button>
        </div>
    `;
    document.body.appendChild(overlay);
    lucide.createIcons();
    
    // Fire confetti particles
    spawnCelebrationParticles(overlay.querySelector('.achievement-celebration-particles'));
    
    // Auto-dismiss after 6 seconds
    setTimeout(() => { if (overlay.parentElement) overlay.remove(); }, 6000);
}

function playAchievementSound() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        
        // Rising arpeggio chime (C5 -> E5 -> G5 -> C6)
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);
            gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.12);
            gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i * 0.12 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.5);
            osc.start(ctx.currentTime + i * 0.12);
            osc.stop(ctx.currentTime + i * 0.12 + 0.5);
        });
        
        // Final shimmer chord
        setTimeout(() => {
            [1046.50, 1318.51, 1567.98].forEach(freq => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, ctx.currentTime);
                gain.gain.setValueAtTime(0.08, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
                osc.start();
                osc.stop(ctx.currentTime + 0.8);
            });
        }, 500);
    } catch(e) {}
}

function spawnCelebrationParticles(container) {
    if (!container) return;
    const colors = ['#fbbf24', '#a78bfa', '#2dd4bf', '#f87171', '#60a5fa', '#f59e0b', '#34d399'];
    for (let i = 0; i < 40; i++) {
        const particle = document.createElement('div');
        particle.className = 'celebration-particle';
        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 150;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        const duration = 0.8 + Math.random() * 0.8;
        particle.style.cssText = `
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            --tx: ${tx}px;
            --ty: ${ty}px;
            --duration: ${duration}s;
        `;
        container.appendChild(particle);
    }
}

// ===== 10. WEAK AREAS DASHBOARD =====
function renderWeakAreas() {
    const container = document.getElementById('weakAreasGrid');
    if (!container) return;
    
    const weakAreas = [];
    
    // 1. Analyze flagged hard topics per subject
    const hardBySubject = {};
    Object.keys(state.flags || {}).forEach(key => {
        if (state.flags[key] !== 'hard') return;
        const weekId = key.split('_')[0];
        let subjects = [];
        if (typeof WEEK_MULTI_MAP !== 'undefined' && WEEK_MULTI_MAP[weekId]) subjects = WEEK_MULTI_MAP[weekId];
        else if (typeof WEEK_SUBJECT_MAP !== 'undefined' && WEEK_SUBJECT_MAP[weekId]) subjects = [WEEK_SUBJECT_MAP[weekId]];
        subjects.forEach(sid => {
            if (!hardBySubject[sid]) hardBySubject[sid] = 0;
            hardBySubject[sid]++;
        });
    });
    
    // 2. Get topic completion per subject
    const topicCounts = (typeof getSubjectTopicCounts === 'function') ? getSubjectTopicCounts() : {};
    
    // 3. Get mock score averages per paper
    const mockByPaper = {};
    (state.mockScores || []).forEach(m => {
        if (!mockByPaper[m.paper]) mockByPaper[m.paper] = { total: 0, sum: 0 };
        mockByPaper[m.paper].total++;
        mockByPaper[m.paper].sum += (m.score / m.total * 100);
    });
    
    // 4. Build weak areas list
    SUBJECTS.forEach(s => {
        const tc = topicCounts[s.id];
        if (!tc || tc.total === 0) return;
        
        const completionPct = Math.round((tc.done / tc.total) * 100);
        const hardCount = hardBySubject[s.id] || 0;
        
        // Score: lower is weaker. Weighs completion, hard flags, and mock scores.
        let weaknessScore = 0;
        let reasons = [];
        
        if (completionPct < 30) {
            weaknessScore += 40;
            reasons.push(`Only ${completionPct}% topics done`);
        } else if (completionPct < 60) {
            weaknessScore += 20;
            reasons.push(`${completionPct}% topics done`);
        }
        
        if (hardCount > 0) {
            weaknessScore += hardCount * 10;
            reasons.push(`${hardCount} hard topic${hardCount > 1 ? 's' : ''} flagged`);
        }
        
        // Check mock scores for this subject's paper
        const paperKey = s.paper;
        if (mockByPaper[paperKey]) {
            const avg = mockByPaper[paperKey].sum / mockByPaper[paperKey].total;
            if (avg < 50) {
                weaknessScore += 25;
                reasons.push(`${paperKey} mock avg: ${avg.toFixed(0)}%`);
            } else if (avg < 65) {
                weaknessScore += 10;
                reasons.push(`${paperKey} mock avg: ${avg.toFixed(0)}%`);
            }
        }
        
        if (weaknessScore > 0) {
            weakAreas.push({
                name: s.name,
                paper: s.paper,
                completionPct,
                hardCount,
                weaknessScore,
                reasons,
                done: tc.done,
                total: tc.total
            });
        }
    });
    
    // Sort by weakness (highest first)
    weakAreas.sort((a, b) => b.weaknessScore - a.weaknessScore);
    
    if (weakAreas.length === 0) {
        container.innerHTML = '<div class="empty-state"><i data-lucide="check-circle" class="empty-icon"></i>No weak areas detected. Great job!</div>';
        lucide.createIcons();
        return;
    }
    
    container.innerHTML = weakAreas.slice(0, 6).map((wa, i) => {
        const urgency = wa.weaknessScore >= 40 ? 'critical' : wa.weaknessScore >= 20 ? 'warning' : 'info';
        const urgencyIcon = urgency === 'critical' ? 'alert-octagon' : urgency === 'warning' ? 'alert-triangle' : 'info';
        const urgencyLabel = urgency === 'critical' ? 'Needs Attention' : urgency === 'warning' ? 'Review Needed' : 'Keep Going';
        
        return `<div class="weak-area-card glass-card" style="animation-delay: ${i * 80}ms">
            <div class="weak-area-header">
                <span class="weak-area-name">${wa.name}</span>
                <span class="weak-area-urgency ${urgency}"><i data-lucide="${urgencyIcon}"></i> ${urgencyLabel}</span>
            </div>
            <div class="weak-area-progress">
                <div class="week-progress-bar"><div class="week-progress-fill" style="width:${wa.completionPct}%"></div></div>
                <span class="weak-area-pct">${wa.done}/${wa.total} (${wa.completionPct}%)</span>
            </div>
            <div class="weak-area-reasons">
                ${wa.reasons.map(r => `<span class="weak-reason-tag"><i data-lucide="chevron-right" style="width:12px;height:12px;"></i>${r}</span>`).join('')}
            </div>
        </div>`;
    }).join('');
    
    lucide.createIcons();
}
