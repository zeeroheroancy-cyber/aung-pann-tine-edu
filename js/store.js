/* ==========================================================================
   Aung Pann Tine — Persistent Data Store, Calculations, Export & Import
   ========================================================================== */

window.APT = window.APT || {};

(function (APT) {
  const STORAGE_KEY = 'apt_edu_center_data_v1';
  const AUTH_PASS_KEY = 'apt_admin_passcode_v1';
  const AUTH_SESSION_KEY = 'apt_admin_unlocked_v1';
  const DEFAULT_PASSCODE = 'apt2026';

  function simpleHash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) + h) ^ str.charCodeAt(i);
    }
    return 'h_' + (h >>> 0).toString(16);
  }

  function getSavedPassHash() {
    return localStorage.getItem(AUTH_PASS_KEY) || simpleHash(DEFAULT_PASSCODE);
  }

  function isUsingDefaultPasscode() {
    return !localStorage.getItem(AUTH_PASS_KEY);
  }

  function verifyPasscode(input) {
    if (simpleHash(String(input || '')) === getSavedPassHash()) {
      sessionStorage.setItem(AUTH_SESSION_KEY, '1');
      return true;
    }
    return false;
  }

  function isUnlocked() {
    return sessionStorage.getItem(AUTH_SESSION_KEY) === '1';
  }

  function lockSession() {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  }

  function changePasscode(newPass) {
    const clean = String(newPass || '').trim();
    if (clean.length < 4) return { ok: false, error: 'Passcode သည် အနည်းဆုံး စာလုံး ၄ လုံး ရှိရပါမည်။' };
    localStorage.setItem(AUTH_PASS_KEY, simpleHash(clean));
    sessionStorage.setItem(AUTH_SESSION_KEY, '1');
    return { ok: true };
  }

  let state = null;
  const listeners = [];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.settings && Array.isArray(parsed.students)) {
          state = parsed;
          return state;
        }
      }
    } catch (err) {
      console.warn('Could not load saved data, initializing default data.', err);
    }
    state = APT.createDefaultData();
    save(true);
    return state;
  }

  function save(silent) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (!silent) {
        listeners.forEach(fn => fn(state));
      }
    } catch (err) {
      console.error('Failed to save to localStorage:', err);
    }
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function getState() {
    if (!state) load();
    return state;
  }

  function getActiveYear() {
    return getState().activeYear;
  }

  function setActiveYear(yearId) {
    getState().activeYear = yearId;
    save();
  }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(Math.random() * 900 + 100);
  }

  function formatMMK(num) {
    const n = Number(num) || 0;
    return n.toLocaleString('en-US') + ' ကျပ်';
  }

  function formatNumber(num) {
    return (Number(num) || 0).toLocaleString('en-US');
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Year-scoped getters
  function getStudents(year) {
    const y = year || getActiveYear();
    return getState().students.filter(s => s.year === y);
  }

  function getFeeRates(year) {
    const y = year || getActiveYear();
    const list = getState().feeRates.filter(r => r.year === y);
    if (list.length > 0) return list;
    // Fallback to latest available rates if a newly added year hasn't customized rates yet
    return getState().feeRates.filter(r => r.year === '2026-2027');
  }

  function getFeePayments(year) {
    const y = year || getActiveYear();
    return getState().feePayments.filter(p => p.year === y);
  }

  function getPayroll(year) {
    const y = year || getActiveYear();
    return getState().payroll.filter(p => p.year === y);
  }

  function getExams(year) {
    const y = year || getActiveYear();
    return getState().exams.filter(e => e.year === y);
  }

  function getProgressLogs(year) {
    const y = year || getActiveYear();
    return getState().progressLogs.filter(p => p.year === y);
  }

  function getTimetables(year) {
    const y = year || getActiveYear();
    return getState().timetables.filter(t => t.year === y);
  }

  // Payroll row total
  function calcPayrollTotal(p) {
    return (Number(p.g9) || 0) + (Number(p.g10) || 0) + (Number(p.g11) || 0) +
           (Number(p.g12) || 0) + (Number(p.other) || 0) - (Number(p.deduction) || 0);
  }

  // Tuition Fee Calculator engine
  function calculateTuition(opts) {
    const rates = getFeeRates();
    const rate = rates.find(r => r.grade === opts.grade) || {
      allSubjects: 200000, perSubject: 50000, guideFee: 50000, polishFee: 50000,
      boardingMonthly: 650000, boardingPackage: 6500000, boardingMonths: 10
    };

    const mode = opts.mode || 'all'; // 'all' | 'perSubject' | 'boardingPackage' | 'boardingMonthly' | 'custom'
    const months = Math.max(1, Number(opts.months) || 1);
    const subjectCount = Math.max(1, Number(opts.subjectCount) || 1);
    const includeGuide = Boolean(opts.includeGuide);
    const polishCount = Math.max(0, Number(opts.polishCount) || 0);
    const extraFee = Math.max(0, Number(opts.extraFee) || 0);
    const discountType = opts.discountType || 'amount'; // 'amount' | 'percent'
    const discountValue = Math.max(0, Number(opts.discountValue) || 0);
    const installments = Math.max(1, Number(opts.installments) || 1);
    const paidNow = Math.max(0, Number(opts.paidNow) || 0);

    let baseMonthly = 0;
    let baseTotal = 0;
    let modeLabel = '';

    if (mode === 'all') {
      baseMonthly = Number(rate.allSubjects) || 0;
      baseTotal = baseMonthly * months;
      modeLabel = `ဘာသာစုံ (${formatNumber(baseMonthly)} × ${months} လ)`;
    } else if (mode === 'perSubject') {
      baseMonthly = (Number(rate.perSubject) || 0) * subjectCount;
      baseTotal = baseMonthly * months;
      modeLabel = `တစ်ဘာသာချင်း ${subjectCount} ဘာသာ (${formatNumber(rate.perSubject)} × ${subjectCount} × ${months} လ)`;
    } else if (mode === 'boardingPackage') {
      baseTotal = Number(rate.boardingPackage) || 0;
      baseMonthly = Math.round(baseTotal / (rate.boardingMonths || 10));
      modeLabel = `အဆောင် Package (${rate.boardingMonths || 10} လစာ)`;
    } else if (mode === 'boardingMonthly') {
      baseMonthly = Number(rate.boardingMonthly) || 0;
      baseTotal = baseMonthly * months;
      modeLabel = `အဆောင် လစဉ် (${formatNumber(baseMonthly)} × ${months} လ)`;
    } else {
      baseMonthly = Number(opts.customAmount) || 0;
      baseTotal = baseMonthly * months;
      modeLabel = `စိတ်ကြိုက်နှုန်း (${formatNumber(baseMonthly)} × ${months} လ)`;
    }

    const guideTotal = includeGuide ? (Number(rate.guideFee) || 50000) * (mode === 'boardingPackage' ? 1 : months) : 0;
    const polishUnit = Number(rate.polishFee) || 50000;
    const polishTotal = polishCount * polishUnit * (mode === 'boardingPackage' ? 1 : months);

    const subtotal = baseTotal + guideTotal + polishTotal + extraFee;
    const discountAmount = discountType === 'percent'
      ? Math.round(subtotal * (Math.min(100, discountValue) / 100))
      : Math.min(subtotal, discountValue);

    const netTotal = Math.max(0, subtotal - discountAmount);
    const perInstallment = Math.ceil(netTotal / installments);
    const balance = Math.max(0, netTotal - paidNow);

    return {
      rate,
      modeLabel,
      baseMonthly,
      baseTotal,
      guideTotal,
      polishTotal,
      extraFee,
      subtotal,
      discountAmount,
      netTotal,
      installments,
      perInstallment,
      paidNow,
      balance
    };
  }

  // Student Exam Stats & Grade Calculation
  function getGradeBadge(pct) {
    const s = getState().settings;
    if (pct >= (s.distinctionMark || 80)) return { letter: 'A+ (ဂုဏ်ထူး)', cls: 'score-high' };
    if (pct >= 65) return { letter: 'A (ကောင်း)', cls: 'score-mid' };
    if (pct >= 50) return { letter: 'B (သင့်)', cls: 'score-mid' };
    if (pct >= (s.passMark || 40)) return { letter: 'C (အောင်)', cls: 'score-low' };
    return { letter: 'F (ဂရုစိုက်ရန်)', cls: 'score-fail' };
  }

  function getStudentExamHistory(studentId, year) {
    const exams = getExams(year).slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const history = [];
    exams.forEach(ex => {
      const val = ex.scores ? ex.scores[studentId] : undefined;
      if (val !== undefined && val !== null && val !== '') {
        const score = Number(val);
        const max = Number(ex.maxMark) || 100;
        const pct = Math.round((score / max) * 100);
        history.push({
          examId: ex.id,
          code: ex.code,
          subject: ex.subject,
          chapter: ex.chapter,
          date: ex.date,
          score,
          maxMark: max,
          pct
        });
      }
    });
    return history;
  }

  // Add new Academic Year with optional clone of fee rates & teachers
  function addAcademicYear(yearId, label, cloneFromYear) {
    const st = getState();
    if (st.academicYears.some(y => y.id === yearId)) {
      return { ok: false, error: 'ဤပညာသင်နှစ် ရှိပြီးသားဖြစ်ပါသည်။' };
    }
    st.academicYears.push({
      id: yearId,
      label: label || (yearId + ' ပညာသင်နှစ်'),
      startDate: '',
      endDate: '',
      note: ''
    });
    if (cloneFromYear) {
      const sourceRates = st.feeRates.filter(r => r.year === cloneFromYear);
      sourceRates.forEach(r => {
        st.feeRates.push(Object.assign({}, r, { id: uid('RATE'), year: yearId }));
      });
      const sourceTT = st.timetables.filter(t => t.year === cloneFromYear);
      sourceTT.forEach(t => {
        st.timetables.push(JSON.parse(JSON.stringify(Object.assign({}, t, { id: uid('TT'), year: yearId }))));
      });
    }
    st.activeYear = yearId;
    save();
    return { ok: true };
  }

  // CRUD Helpers
  function upsertStudent(student) {
    const st = getState();
    const idx = st.students.findIndex(s => s.id === student.id);
    if (idx >= 0) {
      st.students[idx] = Object.assign({}, st.students[idx], student);
    } else {
      student.id = student.id || generateStudentId(student.year || getActiveYear());
      st.students.push(student);
    }
    save();
    return student;
  }

  function deleteStudent(id) {
    const st = getState();
    st.students = st.students.filter(s => s.id !== id);
    save();
  }

  function generateStudentId(year) {
    const yShort = (year || '2026').slice(2, 4);
    const existing = getState().students.filter(s => s.year === year).length + 1;
    let num = existing;
    while (getState().students.some(s => s.id === `APT-${yShort}-${String(num).padStart(3, '0')}`)) {
      num++;
    }
    return `APT-${yShort}-${String(num).padStart(3, '0')}`;
  }

  function upsertFeePayment(payment) {
    const st = getState();
    const idx = st.feePayments.findIndex(p => p.id === payment.id);
    if (idx >= 0) {
      st.feePayments[idx] = Object.assign({}, st.feePayments[idx], payment);
    } else {
      payment.id = payment.id || uid('FEE');
      st.feePayments.unshift(payment);
    }
    save();
    return payment;
  }

  function deleteFeePayment(id) {
    const st = getState();
    st.feePayments = st.feePayments.filter(p => p.id !== id);
    save();
  }

  function upsertFeeRate(rate) {
    const st = getState();
    const idx = st.feeRates.findIndex(r => r.id === rate.id);
    if (idx >= 0) {
      st.feeRates[idx] = Object.assign({}, st.feeRates[idx], rate);
    } else {
      rate.id = rate.id || uid('RATE');
      st.feeRates.push(rate);
    }
    save();
  }

  function upsertPayroll(item) {
    const st = getState();
    const idx = st.payroll.findIndex(p => p.id === item.id);
    if (idx >= 0) {
      st.payroll[idx] = Object.assign({}, st.payroll[idx], item);
    } else {
      item.id = item.id || uid('PAY');
      st.payroll.push(item);
    }
    save();
  }

  function deletePayroll(id) {
    const st = getState();
    st.payroll = st.payroll.filter(p => p.id !== id);
    save();
  }

  function upsertExam(exam) {
    const st = getState();
    const idx = st.exams.findIndex(e => e.id === exam.id);
    if (idx >= 0) {
      st.exams[idx] = Object.assign({}, st.exams[idx], exam);
    } else {
      exam.id = exam.id || uid('EX');
      exam.scores = exam.scores || {};
      st.exams.push(exam);
    }
    save();
    return exam;
  }

  function updateExamScore(examId, studentId, scoreValue) {
    const st = getState();
    const ex = st.exams.find(e => e.id === examId);
    if (!ex) return;
    if (!ex.scores) ex.scores = {};
    if (scoreValue === '' || scoreValue === null || scoreValue === undefined) {
      delete ex.scores[studentId];
    } else {
      ex.scores[studentId] = Math.max(0, Math.min(Number(ex.maxMark) || 100, Number(scoreValue)));
    }
    save();
  }

  function deleteExam(id) {
    const st = getState();
    st.exams = st.exams.filter(e => e.id !== id);
    save();
  }

  function upsertProgressLog(log) {
    const st = getState();
    const idx = st.progressLogs.findIndex(l => l.id === log.id);
    if (idx >= 0) {
      st.progressLogs[idx] = Object.assign({}, st.progressLogs[idx], log);
    } else {
      log.id = log.id || uid('PRG');
      st.progressLogs.unshift(log);
    }
    save();
  }

  function deleteProgressLog(id) {
    const st = getState();
    st.progressLogs = st.progressLogs.filter(l => l.id !== id);
    save();
  }

  function upsertTimetable(tt) {
    const st = getState();
    const idx = st.timetables.findIndex(t => t.id === tt.id);
    if (idx >= 0) {
      st.timetables[idx] = tt;
    } else {
      tt.id = tt.id || uid('TT');
      st.timetables.push(tt);
    }
    save();
  }

  function updateSettings(partial) {
    Object.assign(getState().settings, partial);
    save();
  }

  // Backup / Restore / Export
  function exportJSON() {
    const dataStr = JSON.stringify(getState(), null, 2);
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AungPannTine_Backup_${getActiveYear()}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !parsed.settings || !Array.isArray(parsed.students)) {
      throw new Error('Backup ဖိုင်ပုံစံ မမှန်ကန်ပါ။');
    }
    state = parsed;
    state.isTemplateData = false;
    save();
  }

  function exportCSV(filename, headers, rows) {
    const BOM = '\uFEFF'; // UTF-8 BOM so Myanmar Unicode opens cleanly in Microsoft Excel!
    const csvLines = [headers.join(',')];
    rows.forEach(r => {
      csvLines.push(r.map(val => {
        const s = String(val === null || val === undefined ? '' : val).replace(/"/g, '""');
        return `"${s}"`;
      }).join(','));
    });
    const blob = new Blob([BOM + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function resetToDefault() {
    state = APT.createDefaultData();
    save();
  }

  function clearYearData(year) {
    const st = getState();
    const y = year || getActiveYear();
    st.students = st.students.filter(s => s.year !== y);
    st.feePayments = st.feePayments.filter(p => p.year !== y);
    st.payroll = st.payroll.filter(p => p.year !== y);
    st.exams = st.exams.filter(e => e.year !== y);
    st.progressLogs = st.progressLogs.filter(l => l.year !== y);
    save();
  }

  APT.store = {
    load, save, subscribe, getState, getActiveYear, setActiveYear,
    uid, formatMMK, formatNumber, escapeHtml,
    getStudents, getFeeRates, getFeePayments, getPayroll, getExams, getProgressLogs, getTimetables,
    calcPayrollTotal, calculateTuition, getGradeBadge, getStudentExamHistory,
    addAcademicYear, upsertStudent, deleteStudent, generateStudentId,
    upsertFeePayment, deleteFeePayment, upsertFeeRate,
    upsertPayroll, deletePayroll,
    upsertExam, updateExamScore, deleteExam,
    upsertProgressLog, deleteProgressLog,
    upsertTimetable, updateSettings,
    exportJSON, importJSON, exportCSV, resetToDefault, clearYearData,
    verifyPasscode, isUnlocked, lockSession, changePasscode, isUsingDefaultPasscode
  };
})(window.APT);
