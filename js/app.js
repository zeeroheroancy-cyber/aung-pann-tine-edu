/* ==========================================================================
   Aung Pann Tine (Education Center) — Main Controller, Modals & Print Engine
   ========================================================================== */

window.APT = window.APT || {};

(function (APT) {
  const esc = s => APT.store.escapeHtml(s);
  const fmtMMK = n => APT.store.formatMMK(n);
  const fmtNum = n => APT.store.formatNumber(n);

  // Clean inline SVG Icons (zero external icon dependency)
  APT.icons = {
    dashboard: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    students: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    calculator: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8" y2="11.01"/><line x1="12" y1="11" x2="12" y2="11.01"/><line x1="16" y1="11" x2="16" y2="11.01"/><line x1="8" y1="15" x2="8" y2="15.01"/><line x1="12" y1="15" x2="12" y2="15.01"/><line x1="16" y1="15" x2="16" y2="15.01"/><line x1="8" y1="19" x2="12" y2="19"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
    marks: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    progress: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    settings: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'
  };

  let currentView = 'dashboard';

  function toast(message, isError) {
    const c = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = message;
    c.appendChild(el);
    setTimeout(() => { el.remove(); }, 3200);
  }

  /* ------------------------------------------------------------------------
     MODAL HELPERS
     ------------------------------------------------------------------------ */
  function openModal({ title, subtitle, bodyHtml, footerHtml, large }) {
    const overlay = document.getElementById('modalOverlay');
    const dialog = document.getElementById('modalDialog');
    dialog.classList.toggle('modal-lg', Boolean(large));
    document.getElementById('modalTitle').textContent = title || '';
    document.getElementById('modalSubtitle').textContent = subtitle || '';
    document.getElementById('modalBody').innerHTML = bodyHtml || '';
    document.getElementById('modalFooter').innerHTML = footerHtml || '';
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    const overlay = document.getElementById('modalOverlay');
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  /* ------------------------------------------------------------------------
     RENDER SHELL & ACTIVE VIEW
     ------------------------------------------------------------------------ */
  function renderChrome() {
    const st = APT.store.getState();
    const year = APT.store.getActiveYear();

    // Brand text
    document.getElementById('sidebarCenterName').textContent = st.settings.centerNameEn.replace(/\s*\(.*?\)\s*/, '') || 'Aung Pann Tine';
    document.getElementById('sidebarCenterSub').textContent = st.settings.centerNameMm.split('(')[0].trim();

    // Year dropdown
    const yearSel = document.getElementById('globalYearSelect');
    yearSel.innerHTML = st.academicYears.map(y =>
      `<option value="${esc(y.id)}" ${y.id === year ? 'selected' : ''}>${esc(y.label)}</option>`
    ).join('');

    // Student count badge
    document.getElementById('navStudentCount').textContent = APT.store.getStudents(year).length;

    // Nav active states
    document.querySelectorAll('#sidebarNav .nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === currentView);
    });

    // Topbar titles
    const viewDef = APT.views[currentView] || APT.views.dashboard;
    document.getElementById('pageTitle').textContent = viewDef.title;
    document.getElementById('pageSubtitle').textContent = `${st.settings.centerNameEn} — ${year} ပညာသင်နှစ်`;
  }

  function render() {
    renderChrome();
    const viewDef = APT.views[currentView] || APT.views.dashboard;
    document.getElementById('mainContent').innerHTML = viewDef.render();
    bindViewDynamicInputs();
  }

  function navigate(view) {
    if (!APT.views[view]) return;
    currentView = view;
    closeMobileSidebar();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     DYNAMIC INPUT BINDINGS INSIDE VIEWS
     ------------------------------------------------------------------------ */
  function bindViewDynamicInputs() {
    // Students filters
    const stuSearch = document.getElementById('studentSearchInput');
    if (stuSearch) {
      stuSearch.addEventListener('input', e => {
        APT.ui.studentSearch = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const fresh = document.getElementById('studentSearchInput');
        if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
      });
    }
    const stuGrade = document.getElementById('studentGradeFilter');
    if (stuGrade) stuGrade.addEventListener('change', e => { APT.ui.studentGrade = e.target.value; render(); });
    const stuType = document.getElementById('studentTypeFilter');
    if (stuType) stuType.addEventListener('change', e => { APT.ui.studentType = e.target.value; render(); });

    // Fee Calculator live inputs
    const calcIds = ['calcStudentId', 'calcGrade', 'calcMode', 'calcSubjectCount', 'calcCustomAmount', 'calcMonths',
      'calcInstallments', 'calcIncludeGuide', 'calcPolishCount', 'calcExtraFee', 'calcDiscountValue', 'calcDiscountType',
      'calcPaidNow', 'calcPeriod', 'calcMethod'];
    calcIds.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const evt = (el.tagName === 'SELECT' || el.type === 'checkbox') ? 'change' : 'input';
      el.addEventListener(evt, () => {
        const c = APT.ui.calc;
        if (id === 'calcStudentId') {
          c.studentId = el.value;
          const stu = APT.store.getStudents().find(s => s.id === el.value);
          if (stu) {
            c.grade = stu.grade;
            c.includeGuide = Boolean(stu.hasGuide);
            c.polishCount = Number(stu.polishCount) || 0;
            if (stu.type === 'အဆောင်') {
              c.mode = 'boardingPackage';
              c.installments = 2;
            } else if ((stu.subjects || []).includes('All')) {
              c.mode = 'all';
            } else {
              c.mode = 'perSubject';
              c.subjectCount = Math.max(1, (stu.subjects || []).length);
            }
          }
          render();
          return;
        }
        if (id === 'calcGrade') c.grade = el.value;
        if (id === 'calcMode') {
          c.mode = el.value;
          if (c.mode === 'boardingPackage') c.installments = 2;
        }
        if (id === 'calcSubjectCount') c.subjectCount = Number(el.value) || 1;
        if (id === 'calcCustomAmount') c.customAmount = Number(el.value) || 0;
        if (id === 'calcMonths') c.months = Number(el.value) || 1;
        if (id === 'calcInstallments') c.installments = Number(el.value) || 1;
        if (id === 'calcIncludeGuide') c.includeGuide = el.checked;
        if (id === 'calcPolishCount') c.polishCount = Number(el.value) || 0;
        if (id === 'calcExtraFee') c.extraFee = Number(el.value) || 0;
        if (id === 'calcDiscountValue') c.discountValue = Number(el.value) || 0;
        if (id === 'calcDiscountType') c.discountType = el.value;
        if (id === 'calcPaidNow') c.paidNow = Number(el.value) || 0;
        if (id === 'calcPeriod') c.period = el.value;
        if (id === 'calcMethod') c.method = el.value;
        render();
        const focused = document.getElementById(id);
        if (focused && focused.tagName === 'INPUT' && focused.type !== 'checkbox') {
          focused.focus();
        }
      });
    });

    // Fee ledger filters
    const fp = document.getElementById('feesPeriodFilter');
    if (fp) fp.addEventListener('change', e => { APT.ui.feesPeriodFilter = e.target.value; render(); });
    const fs = document.getElementById('feesStatusFilter');
    if (fs) fs.addEventListener('change', e => { APT.ui.feesStatusFilter = e.target.value; render(); });

    // Payroll filters
    const pm = document.getElementById('payrollMonthFilter');
    if (pm) pm.addEventListener('change', e => { APT.ui.payrollMonth = e.target.value; render(); });
    const pc = document.getElementById('payrollCategoryFilter');
    if (pc) pc.addEventListener('change', e => { APT.ui.payrollCategory = e.target.value; render(); });

    // Marks filters & inline score inputs
    const mg = document.getElementById('marksGradeFilter');
    if (mg) mg.addEventListener('change', e => { APT.ui.marksGrade = e.target.value; render(); });
    const rs = document.getElementById('reportStudentSelect');
    if (rs) rs.addEventListener('change', e => { APT.ui.reportStudentId = e.target.value; render(); });

    document.querySelectorAll('[data-action="inline-score"]').forEach(inp => {
      inp.addEventListener('change', e => {
        APT.store.updateExamScore(e.target.dataset.examId, e.target.dataset.studentId, e.target.value);
        toast('အမှတ်ကို သိမ်းဆည်းပြီးပါပြီ');
        render();
      });
    });

    // Progress selectors
    const pg = document.getElementById('progressGradeFilter');
    if (pg) pg.addEventListener('change', e => { APT.ui.progressGrade = e.target.value; render(); });
    const ps = document.getElementById('progressStudentSelect');
    if (ps) ps.addEventListener('change', e => { APT.ui.progressStudentId = e.target.value; render(); });

    // Passcode Change Form
    const passForm = document.getElementById('passcodeForm');
    if (passForm) {
      passForm.addEventListener('submit', e => {
        e.preventDefault();
        const fd = new FormData(passForm);
        const np = fd.get('newPass');
        const cp = fd.get('confirmPass');
        if (np !== cp) {
          toast('Passcode နှစ်ခု မတူညီပါ', true);
          return;
        }
        const res = APT.store.changePasscode(np);
        if (!res.ok) {
          toast(res.error, true);
          return;
        }
        passForm.reset();
        toast('Admin Passcode ပြောင်းလဲပြီးပါပြီ');
      });
    }

    // Settings Form
    const settingsForm = document.getElementById('settingsForm');
    if (settingsForm) {
      settingsForm.addEventListener('submit', e => {
        e.preventDefault();
        const fd = new FormData(settingsForm);
        APT.store.updateSettings({
          centerNameEn: fd.get('centerNameEn').trim(),
          centerNameMm: fd.get('centerNameMm').trim(),
          founder: fd.get('founder').trim(),
          phones: fd.get('phones').trim(),
          address: fd.get('address').trim(),
          passMark: Number(fd.get('passMark')) || 40,
          distinctionMark: Number(fd.get('distinctionMark')) || 80,
          dayInstallmentNote: fd.get('dayInstallmentNote').trim(),
          boardingInstallmentNote: fd.get('boardingInstallmentNote').trim(),
          rules: String(fd.get('rules') || '').split('\n').map(l => l.trim()).filter(Boolean)
        });
        toast('သင်တန်းအချက်အလက်များ သိမ်းဆည်းပြီးပါပြီ');
        render();
      });
    }
  }

  /* ------------------------------------------------------------------------
     MODALS: STUDENT ADD / EDIT / DETAIL
     ------------------------------------------------------------------------ */
  function openStudentModal(existingId) {
    const st = APT.store.getState();
    const year = APT.store.getActiveYear();
    const stu = existingId ? st.students.find(s => s.id === existingId) : null;
    const isEdit = Boolean(stu);
    const data = stu || {
      id: APT.store.generateStudentId(year),
      year,
      name: '',
      grade: 'Grade 12',
      type: 'Day',
      school: '',
      subjects: ['All'],
      hasGuide: false,
      polishCount: 0,
      monthlyFee: 300000,
      phone: '',
      parentName: '',
      parentPhone: '',
      startDate: new Date().toISOString().slice(0, 10),
      address: 'မော်လမြိုင်မြို့',
      absences: 0,
      status: 'Active',
      notes: ''
    };

    const subOptions = [{ code: 'All', nameMm: 'ဘာသာစုံ' }].concat(st.subjects);

    openModal({
      title: isEdit ? 'ကျောင်းသားအချက်အလက် ပြင်ဆင်ရန်' : 'ကျောင်းသား/သူ အသစ်ထည့်သွင်းရန်',
      subtitle: `${year} ပညာသင်နှစ် — ကိုယ်ရေးအကျဉ်းနှင့် သင်တန်းအချက်အလက်`,
      large: true,
      bodyHtml: `
        <form id="studentForm" class="form-grid">
          <div class="form-field">
            <label>ကျောင်းသား ID</label>
            <input type="text" class="input" name="id" value="${esc(data.id)}" ${isEdit ? 'readonly' : ''} required />
          </div>
          <div class="form-field">
            <label>ကျောင်းသား/သူ အမည် *</label>
            <input type="text" class="input" name="name" value="${esc(data.name)}" placeholder="ဥပမာ - မောင်အောင်အောင်" required />
          </div>
          <div class="form-field">
            <label>တက်ရောက်သည့်အတန်း (Grade)</label>
            <select class="select" name="grade" id="stuFormGrade">
              ${st.grades.map(g => `<option value="${esc(g)}" ${data.grade === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label>တက်ရောက်ပုံစံ (Day / အဆောင်)</label>
            <select class="select" name="type" id="stuFormType">
              <option value="Day" ${data.type === 'Day' ? 'selected' : ''}>Day (နေ့ကျောင်းသား)</option>
              <option value="အဆောင်" ${data.type === 'အဆောင်' ? 'selected' : ''}>အဆောင် (ဘော်ဒါ)</option>
              <option value="အပြင်ဝိုင်း" ${data.type === 'အပြင်ဝိုင်း' ? 'selected' : ''}>အပြင်ဝိုင်း / Private</option>
            </select>
          </div>
          <div class="form-field">
            <label>တက်ရောက်သည့်ကျောင်း</label>
            <input type="text" class="input" name="school" value="${esc(data.school)}" placeholder="ဥပမာ - အ.ထ.က (၁) မော်လမြိုင်" />
          </div>
          <div class="form-field">
            <label>စတင်တက်ရောက်မည့် နေ့စွဲ</label>
            <input type="date" class="input" name="startDate" value="${esc(data.startDate)}" />
          </div>
          <div class="form-field">
            <label>ဆက်သွယ်ရမည့် ဖုန်းနံပါတ်</label>
            <input type="text" class="input" name="phone" value="${esc(data.phone)}" placeholder="09-xxxxxxxxx" />
          </div>
          <div class="form-field">
            <label>မိဘ / အုပ်ထိန်းသူ အမည်နှင့် ဖုန်း</label>
            <div style="display:flex;gap:6px;">
              <input type="text" class="input" name="parentName" value="${esc(data.parentName)}" placeholder="မိဘအမည်" style="flex:1;" />
              <input type="text" class="input" name="parentPhone" value="${esc(data.parentPhone)}" placeholder="မိဘဖုန်း" style="flex:1;" />
            </div>
          </div>
          <div class="form-field full">
            <label>တက်ရောက်မည့် ဘာသာရပ်များ</label>
            <div class="checkbox-grid" id="stuSubjectGrid">
              ${subOptions.map(sub => `
                <label class="check-chip">
                  <input type="checkbox" name="subjects" value="${esc(sub.code)}" ${(data.subjects || []).includes(sub.code) ? 'checked' : ''} />
                  <span>${esc(sub.nameMm)} (${esc(sub.code)})</span>
                </label>`).join('')}
            </div>
          </div>
          <div class="form-field">
            <label>Guide / Polish ထပ်ဆောင်း</label>
            <div style="display:flex;gap:10px;align-items:center;">
              <label class="check-chip"><input type="checkbox" name="hasGuide" ${data.hasGuide ? 'checked' : ''} /><span>+ Guide</span></label>
              <input type="number" min="0" max="7" class="input" name="polishCount" value="${data.polishCount || 0}" style="width:90px;" title="Polish ဘာသာအရေအတွက်" />
              <small style="color:var(--text-muted);">Polish ဘာသာ</small>
            </div>
          </div>
          <div class="form-field">
            <label>လစဉ် သင်တန်းကြေး (MMK) <button type="button" id="autoCalcStuFeeBtn" class="btn btn-xs btn-secondary" style="margin-left:6px;">အလိုအလျောက်တွက်</button></label>
            <input type="number" min="0" step="5000" class="input" name="monthlyFee" id="stuFormFee" value="${data.monthlyFee || 0}" />
          </div>
          <div class="form-field">
            <label>ခွင့်မဲ့ပျက်ကွက်ရက်</label>
            <input type="number" min="0" class="input" name="absences" value="${data.absences || 0}" />
          </div>
          <div class="form-field">
            <label>နေရပ်လိပ်စာ</label>
            <input type="text" class="input" name="address" value="${esc(data.address)}" />
          </div>
          <div class="form-field full">
            <label>မှတ်ချက် (Notes)</label>
            <textarea class="textarea" name="notes" rows="2">${esc(data.notes)}</textarea>
          </div>
        </form>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="modalCancelBtn">မလုပ်တော့ပါ</button>
        <button type="submit" form="studentForm" class="btn btn-primary">${isEdit ? 'ပြင်ဆင်မှု သိမ်းမည်' : 'ကျောင်းသား သိမ်းမည်'}</button>`
    });

    document.getElementById('modalCancelBtn').addEventListener('click', closeModal);

    // Auto-calculate monthly fee button inside student modal
    document.getElementById('autoCalcStuFeeBtn').addEventListener('click', () => {
      const form = document.getElementById('studentForm');
      const fd = new FormData(form);
      const grade = fd.get('grade');
      const type = fd.get('type');
      const subs = fd.getAll('subjects');
      const hasGuide = form.querySelector('[name="hasGuide"]').checked;
      const polishCount = Number(fd.get('polishCount')) || 0;
      const mode = type === 'အဆောင်' ? 'boardingMonthly' : (subs.includes('All') ? 'all' : 'perSubject');
      const res = APT.store.calculateTuition({
        grade,
        mode,
        months: 1,
        subjectCount: Math.max(1, subs.filter(x => x !== 'All').length),
        includeGuide: hasGuide,
        polishCount
      });
      document.getElementById('stuFormFee').value = res.netTotal;
    });

    document.getElementById('studentForm').addEventListener('submit', e => {
      e.preventDefault();
      const form = e.target;
      const fd = new FormData(form);
      let subs = fd.getAll('subjects');
      if (!subs.length) subs = ['All'];
      if (subs.includes('All') && subs.length > 1) subs = ['All'];

      APT.store.upsertStudent({
        id: fd.get('id').trim(),
        year: data.year || year,
        name: fd.get('name').trim(),
        grade: fd.get('grade'),
        type: fd.get('type'),
        school: fd.get('school').trim(),
        subjects: subs,
        hasGuide: form.querySelector('[name="hasGuide"]').checked,
        polishCount: Number(fd.get('polishCount')) || 0,
        monthlyFee: Number(fd.get('monthlyFee')) || 0,
        phone: fd.get('phone').trim(),
        parentName: fd.get('parentName').trim(),
        parentPhone: fd.get('parentPhone').trim(),
        startDate: fd.get('startDate'),
        address: fd.get('address').trim(),
        absences: Number(fd.get('absences')) || 0,
        status: 'Active',
        notes: fd.get('notes').trim()
      });
      closeModal();
      toast(isEdit ? 'ကျောင်းသားအချက်အလက် ပြင်ဆင်ပြီးပါပြီ' : 'ကျောင်းသားအသစ် ထည့်သွင်းပြီးပါပြီ');
      render();
    });
  }

  function openStudentDetailModal(studentId) {
    const year = APT.store.getActiveYear();
    const stu = APT.store.getStudents(year).find(s => s.id === studentId);
    if (!stu) return;
    const hist = APT.store.getStudentExamHistory(stu.id, year);
    const fees = APT.store.getFeePayments(year).filter(f => f.studentId === stu.id);
    const avg = hist.length ? Math.round(hist.reduce((a, b) => a + b.pct, 0) / hist.length) : null;

    openModal({
      title: stu.name,
      subtitle: `${stu.id} • ${stu.grade} (${stu.type}) • ${year}`,
      large: true,
      bodyHtml: `
        <div class="stack-16">
          <div class="grid-2" style="background:var(--bg-subtle);padding:14px;border-radius:12px;border:1px solid var(--border-color);font-size:13.5px;">
            <div><strong>ကျောင်း:</strong> ${esc(stu.school || '-')}</div>
            <div><strong>စတင်တက်ရောက်ရက်:</strong> ${esc(stu.startDate || '-')}</div>
            <div><strong>ဖုန်းနံပါတ်:</strong> ${esc(stu.phone || '-')}</div>
            <div><strong>မိဘအမည်/ဖုန်း:</strong> ${esc(stu.parentName || '-')} ${stu.parentPhone ? '(' + esc(stu.parentPhone) + ')' : ''}</div>
            <div><strong>ဘာသာရပ်:</strong> ${esc((stu.subjects || []).join(', '))}</div>
            <div><strong>လစဉ်သင်တန်းကြေး:</strong> <strong class="font-mono">${fmtMMK(stu.monthlyFee)}</strong></div>
            <div><strong>နေရပ်လိပ်စာ:</strong> ${esc(stu.address || '-')}</div>
            <div><strong>ခွင့်မဲ့ပျက်ကွက်:</strong> <span class="badge ${(stu.absences || 0) >= 8 ? 'badge-rose' : 'badge-teal'}">${stu.absences || 0} ရက်</span></div>
          </div>

          <div>
            <h4 style="margin-bottom:8px;">စာမေးပွဲအမှတ် မှတ်တမ်း (${hist.length} ခု ${avg !== null ? '• ပျမ်းမျှ ' + avg + '%' : ''})</h4>
            ${hist.length ? `
              <table class="data-table">
                <thead><tr><th>Test</th><th>ဘာသာရပ်</th><th>သင်ခန်းစာ</th><th class="text-center">ရမှတ်</th><th class="text-center">%</th></tr></thead>
                <tbody>
                  ${hist.map(h => `<tr><td><strong>${esc(h.code)}</strong></td><td>${esc(h.subject)}</td><td>${esc(h.chapter || '-')}</td><td class="text-center">${h.score}/${h.maxMark}</td><td class="text-center"><span class="score-cell ${APT.store.getGradeBadge(h.pct).cls}">${h.pct}%</span></td></tr>`).join('')}
                </tbody>
              </table>` : '<p style="color:var(--text-muted);">စာမေးပွဲအမှတ် မရှိသေးပါ။</p>'}
          </div>

          <div>
            <h4 style="margin-bottom:8px;">သင်တန်းကြေး ပေးသွင်းမှု မှတ်တမ်း (${fees.length} ခု)</h4>
            ${fees.length ? `
              <table class="data-table">
                <thead><tr><th>နေ့စွဲ</th><th>ကာလ</th><th class="text-right">ပေးသွင်းငွေ</th><th class="text-center">အခြေအနေ</th></tr></thead>
                <tbody>
                  ${fees.map(f => `<tr><td>${esc(f.date)}</td><td>${esc(f.period)}</td><td class="text-right font-mono">${fmtMMK(f.amountPaid)}</td><td class="text-center"><span class="badge ${f.status === 'Paid' ? 'badge-green' : 'badge-amber'}">${esc(f.status)}</span></td></tr>`).join('')}
                </tbody>
              </table>` : '<p style="color:var(--text-muted);">ငွေပေးသွင်းမှု မှတ်တမ်း မရှိသေးပါ။</p>'}
          </div>
        </div>`,
      footerHtml: `
        <button class="btn btn-amber btn-sm" id="detailPrintAdmBtn">ဝင်ခွင့်လျှောက်လွှာ Print</button>
        <button class="btn btn-secondary btn-sm" id="detailProgressBtn">တိုးတက်မှု ဂရပ်ကြည့်</button>
        <button class="btn btn-primary btn-sm" id="detailEditBtn">ပြင်ဆင်မည်</button>`
    });

    document.getElementById('detailPrintAdmBtn').addEventListener('click', () => { closeModal(); printAdmissionForm(stu.id); });
    document.getElementById('detailProgressBtn').addEventListener('click', () => { closeModal(); APT.ui.progressStudentId = stu.id; navigate('progress'); });
    document.getElementById('detailEditBtn').addEventListener('click', () => { closeModal(); openStudentModal(stu.id); });
  }

  /* ------------------------------------------------------------------------
     MODALS: FEE PAYMENT & FEE RATES
     ------------------------------------------------------------------------ */
  function openFeeModal(existingId) {
    const year = APT.store.getActiveYear();
    const students = APT.store.getStudents(year);
    const existing = existingId ? APT.store.getFeePayments(year).find(p => p.id === existingId) : null;
    const data = existing || {
      id: '',
      year,
      studentId: students[0] ? students[0].id : '',
      studentName: students[0] ? students[0].name : '',
      grade: students[0] ? students[0].grade : 'Grade 12',
      period: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      plan: '1 Month',
      amountDue: students[0] ? students[0].monthlyFee : 300000,
      discount: 0,
      amountPaid: students[0] ? students[0].monthlyFee : 300000,
      status: 'Paid',
      method: 'Cash',
      date: new Date().toISOString().slice(0, 10),
      note: ''
    };

    openModal({
      title: existing ? 'သင်တန်းကြေးမှတ်တမ်း ပြင်ဆင်ရန်' : 'သင်တန်းကြေး ပေးသွင်းမှု အသစ်ထည့်ရန်',
      subtitle: `${year} ပညာသင်နှစ်`,
      bodyHtml: `
        <form id="feeForm" class="form-grid">
          <div class="form-field full">
            <label>ကျောင်းသား ရွေးချယ်ရန်</label>
            <select class="select" name="studentId" id="feeFormStudent">
              ${students.map(s => `<option value="${esc(s.id)}" ${data.studentId === s.id ? 'selected' : ''}>${esc(s.name)} (${esc(s.grade)} - ${fmtNum(s.monthlyFee)})</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label>ကာလ / လအမည်</label>
            <input type="text" class="input" name="period" value="${esc(data.period)}" required />
          </div>
          <div class="form-field">
            <label>ငွေပေးသွင်းသည့် နေ့စွဲ</label>
            <input type="date" class="input" name="date" value="${esc(data.date)}" required />
          </div>
          <div class="form-field">
            <label>ကျသင့်ငွေ (MMK)</label>
            <input type="number" class="input" name="amountDue" id="feeFormDue" value="${data.amountDue}" required />
          </div>
          <div class="form-field">
            <label>လျှော့ဈေး (Discount MMK)</label>
            <input type="number" class="input" name="discount" value="${data.discount || 0}" />
          </div>
          <div class="form-field">
            <label>ပေးသွင်းငွေ (Paid MMK)</label>
            <input type="number" class="input" name="amountPaid" id="feeFormPaid" value="${data.amountPaid}" required />
          </div>
          <div class="form-field">
            <label>ငွေပေးချေမှု နည်းလမ်း</label>
            <select class="select" name="method">
              ${['Cash', 'KBZPay', 'WavePay', 'Bank Transfer'].map(m => `<option value="${m}" ${data.method === m ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
          <div class="form-field full">
            <label>မှတ်ချက်</label>
            <input type="text" class="input" name="note" value="${esc(data.note)}" placeholder="ဥပမာ - ဘာသာစုံ / ၃ လစာ" />
          </div>
        </form>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="modalCancelBtn">မလုပ်တော့ပါ</button>
        <button type="submit" form="feeForm" class="btn btn-primary">သိမ်းဆည်းမည်</button>`
    });

    document.getElementById('modalCancelBtn').addEventListener('click', closeModal);
    document.getElementById('feeFormStudent').addEventListener('change', e => {
      const stu = students.find(s => s.id === e.target.value);
      if (stu && !existing) {
        document.getElementById('feeFormDue').value = stu.monthlyFee || 0;
        document.getElementById('feeFormPaid').value = stu.monthlyFee || 0;
      }
    });

    document.getElementById('feeForm').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const stu = students.find(s => s.id === fd.get('studentId'));
      const due = Number(fd.get('amountDue')) || 0;
      const disc = Number(fd.get('discount')) || 0;
      const paid = Number(fd.get('amountPaid')) || 0;
      const net = Math.max(0, due - disc);
      const status = paid >= net ? 'Paid' : (paid > 0 ? 'Partial' : 'Unpaid');

      APT.store.upsertFeePayment({
        id: data.id || undefined,
        year,
        studentId: stu ? stu.id : '',
        studentName: stu ? stu.name : 'Student',
        grade: stu ? stu.grade : 'Grade 12',
        period: fd.get('period').trim(),
        plan: data.plan || 'Custom',
        amountDue: due,
        discount: disc,
        amountPaid: paid,
        status,
        method: fd.get('method'),
        date: fd.get('date'),
        note: fd.get('note').trim()
      });
      closeModal();
      toast('သင်တန်းကြေး မှတ်တမ်း သိမ်းဆည်းပြီးပါပြီ');
      render();
    });
  }

  function openRateModal(existingId) {
    const year = APT.store.getActiveYear();
    const st = APT.store.getState();
    const existing = existingId ? st.feeRates.find(r => r.id === existingId) : null;
    const data = existing || {
      id: '',
      year,
      grade: 'Grade 9',
      color: '#0d7a72',
      startDate: '',
      allSubjects: 150000,
      perSubject: 50000,
      guideFee: 50000,
      polishFee: 0,
      boardingMonthly: 600000,
      boardingPackage: 6000000,
      boardingMonths: 10
    };

    openModal({
      title: existing ? `${data.grade} နှုန်းထား ပြင်ဆင်ရန်` : 'အတန်းနှုန်းထား အသစ်ထည့်ရန်',
      subtitle: `${year} ပညာသင်နှစ်`,
      bodyHtml: `
        <form id="rateForm" class="form-grid">
          <div class="form-field">
            <label>အတန်း (Grade)</label>
            <select class="select" name="grade">
              ${st.grades.map(g => `<option value="${esc(g)}" ${data.grade === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label>စတင်သင်ကြားမည့်ရက်</label>
            <input type="date" class="input" name="startDate" value="${esc(data.startDate)}" />
          </div>
          <div class="form-field">
            <label>ဘာသာစုံ ၁ လနှုန်း (MMK)</label>
            <input type="number" class="input" name="allSubjects" value="${data.allSubjects}" required />
          </div>
          <div class="form-field">
            <label>တစ်ဘာသာချင်း ၁ လနှုန်း (MMK)</label>
            <input type="number" class="input" name="perSubject" value="${data.perSubject}" required />
          </div>
          <div class="form-field">
            <label>Guide ၁ လနှုန်း (MMK)</label>
            <input type="number" class="input" name="guideFee" value="${data.guideFee}" />
          </div>
          <div class="form-field">
            <label>Polish ၁ ဘာသာနှုန်း (MMK)</label>
            <input type="number" class="input" name="polishFee" value="${data.polishFee}" />
          </div>
          <div class="form-field">
            <label>အဆောင် ၁ လနှုန်း (MMK)</label>
            <input type="number" class="input" name="boardingMonthly" value="${data.boardingMonthly}" />
          </div>
          <div class="form-field">
            <label>အဆောင် Package စုစုပေါင်း (၁၀ လစာ)</label>
            <input type="number" class="input" name="boardingPackage" value="${data.boardingPackage}" />
          </div>
          <div class="form-field">
            <label>ကတ်အရောင် (Card Color)</label>
            <input type="color" class="input" name="color" value="${esc(data.color || '#0d7a72')}" style="height:40px;padding:4px;" />
          </div>
        </form>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="modalCancelBtn">မလုပ်တော့ပါ</button>
        <button type="submit" form="rateForm" class="btn btn-primary">နှုန်းထား သိမ်းမည်</button>`
    });

    document.getElementById('modalCancelBtn').addEventListener('click', closeModal);
    document.getElementById('rateForm').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      APT.store.upsertFeeRate({
        id: data.id || undefined,
        year,
        grade: fd.get('grade'),
        color: fd.get('color'),
        startDate: fd.get('startDate'),
        allSubjects: Number(fd.get('allSubjects')) || 0,
        perSubject: Number(fd.get('perSubject')) || 0,
        guideFee: Number(fd.get('guideFee')) || 0,
        polishFee: Number(fd.get('polishFee')) || 0,
        boardingMonthly: Number(fd.get('boardingMonthly')) || 0,
        boardingPackage: Number(fd.get('boardingPackage')) || 0,
        boardingMonths: 10
      });
      closeModal();
      toast('သင်တန်းကြေးနှုန်းထား သိမ်းဆည်းပြီးပါပြီ');
      render();
    });
  }

  /* ------------------------------------------------------------------------
     MODALS: PAYROLL / SALARY
     ------------------------------------------------------------------------ */
  function openPayrollModal(existingId) {
    const year = APT.store.getActiveYear();
    const existing = existingId ? APT.store.getPayroll(year).find(p => p.id === existingId) : null;
    const data = existing || {
      id: '',
      year,
      month: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      category: 'Teacher',
      name: '',
      subject: '',
      qualification: '',
      g9: 0,
      g10: 0,
      g11: 0,
      g12: 0,
      other: 0,
      deduction: 0,
      status: 'Paid',
      method: 'Cash',
      payDate: new Date().toISOString().slice(0, 10),
      note: ''
    };

    openModal({
      title: existing ? 'လစာ / အသုံးစရိတ် ပြင်ဆင်ရန်' : 'ဆရာလစာ / အသုံးစရိတ် အသစ်ထည့်ရန်',
      subtitle: `${year} ပညာသင်နှစ် — Grade အလိုက် လစာများကို အလိုအလျောက် ပေါင်းပေးပါသည်`,
      large: true,
      bodyHtml: `
        <form id="payrollForm" class="form-grid">
          <div class="form-field">
            <label>အမျိုးအစား</label>
            <select class="select" name="category">
              <option value="Teacher" ${data.category === 'Teacher' ? 'selected' : ''}>ဆရာ/ဆရာမ လစာ (Teacher)</option>
              <option value="Staff" ${data.category === 'Staff' ? 'selected' : ''}>ဝန်ထမ်းလစာ (Staff)</option>
              <option value="Expense" ${data.category === 'Expense' ? 'selected' : ''}>အခြားအသုံးစရိတ် (Expense)</option>
            </select>
          </div>
          <div class="form-field">
            <label>လအမည် (Month)</label>
            <input type="text" class="input" name="month" value="${esc(data.month)}" required />
          </div>
          <div class="form-field">
            <label>အမည် *</label>
            <input type="text" class="input" name="name" value="${esc(data.name)}" placeholder="ဥပမာ - ဒေါ်ဇင်မာသိန်း" required />
          </div>
          <div class="form-field">
            <label>ဘာသာရပ် / တာဝန်</label>
            <input type="text" class="input" name="subject" value="${esc(data.subject)}" placeholder="ဥပမာ - အင်္ဂလိပ်" />
          </div>
          <div class="form-field full">
            <label>ဘွဲ့ / အရည်အချင်း (Optional)</label>
            <input type="text" class="input" name="qualification" value="${esc(data.qualification)}" placeholder="ဥပမာ - B.A (Eng), M.A" />
          </div>
          <div class="form-field"><label>Grade 9 လစာ</label><input type="number" class="input pay-num" name="g9" value="${data.g9 || 0}" /></div>
          <div class="form-field"><label>Grade 10 လစာ</label><input type="number" class="input pay-num" name="g10" value="${data.g10 || 0}" /></div>
          <div class="form-field"><label>Grade 11 လစာ</label><input type="number" class="input pay-num" name="g11" value="${data.g11 || 0}" /></div>
          <div class="form-field"><label>Grade 12 လစာ</label><input type="number" class="input pay-num" name="g12" value="${data.g12 || 0}" /></div>
          <div class="form-field"><label>အခြားလစာ / Bonus / စရိတ်</label><input type="number" class="input pay-num" name="other" value="${data.other || 0}" /></div>
          <div class="form-field"><label>ဖြတ်တောက်ငွေ (Deduction)</label><input type="number" class="input pay-num" name="deduction" value="${data.deduction || 0}" /></div>
          <div class="form-field">
            <label>ပေးချေမှု အခြေအနေ</label>
            <select class="select" name="status">
              <option value="Paid" ${data.status === 'Paid' ? 'selected' : ''}>ပေးပြီး (Paid)</option>
              <option value="Pending" ${data.status === 'Pending' ? 'selected' : ''}>မပေးရသေး (Pending)</option>
            </select>
          </div>
          <div class="form-field">
            <label>ပေးချေသည့်ရက်နှင့် နည်းလမ်း</label>
            <div style="display:flex;gap:6px;">
              <input type="date" class="input" name="payDate" value="${esc(data.payDate)}" style="flex:1;" />
              <select class="select" name="method" style="width:120px;">
                ${['Cash', 'KBZPay', 'WavePay', 'Bank'].map(m => `<option value="${m}" ${data.method === m ? 'selected' : ''}>${m}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-field full" style="background:var(--teal-100);padding:12px 16px;border-radius:10px;display:flex;flex-direction:row;justify-content:space-between;align-items:center;">
            <strong style="color:var(--teal-600);">စုစုပေါင်း ပေးချေရမည့် လစာ (Total):</strong>
            <strong id="payrollLiveTotal" class="font-mono" style="font-size:18px;color:var(--navy-900);">${fmtMMK(APT.store.calcPayrollTotal(data))}</strong>
          </div>
        </form>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="modalCancelBtn">မလုပ်တော့ပါ</button>
        <button type="submit" form="payrollForm" class="btn btn-primary">သိမ်းဆည်းမည်</button>`
    });

    document.getElementById('modalCancelBtn').addEventListener('click', closeModal);
    const updateTotal = () => {
      const fd = new FormData(document.getElementById('payrollForm'));
      const t = APT.store.calcPayrollTotal({
        g9: fd.get('g9'), g10: fd.get('g10'), g11: fd.get('g11'),
        g12: fd.get('g12'), other: fd.get('other'), deduction: fd.get('deduction')
      });
      document.getElementById('payrollLiveTotal').textContent = fmtMMK(t);
    };
    document.querySelectorAll('.pay-num').forEach(el => el.addEventListener('input', updateTotal));

    document.getElementById('payrollForm').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      APT.store.upsertPayroll({
        id: data.id || undefined,
        year,
        month: fd.get('month').trim(),
        category: fd.get('category'),
        name: fd.get('name').trim(),
        subject: fd.get('subject').trim(),
        qualification: fd.get('qualification').trim(),
        g9: Number(fd.get('g9')) || 0,
        g10: Number(fd.get('g10')) || 0,
        g11: Number(fd.get('g11')) || 0,
        g12: Number(fd.get('g12')) || 0,
        other: Number(fd.get('other')) || 0,
        deduction: Number(fd.get('deduction')) || 0,
        status: fd.get('status'),
        method: fd.get('method'),
        payDate: fd.get('payDate'),
        note: ''
      });
      closeModal();
      toast('လစာမှတ်တမ်း သိမ်းဆည်းပြီးပါပြီ');
      render();
    });
  }

  /* ------------------------------------------------------------------------
     MODALS: EXAM / TEST, PROGRESS LOG, ACADEMIC YEAR, TIMETABLE
     ------------------------------------------------------------------------ */
  function openExamModal(existingId) {
    const st = APT.store.getState();
    const year = APT.store.getActiveYear();
    const existing = existingId ? APT.store.getExams(year).find(e => e.id === existingId) : null;
    const data = existing || {
      id: '',
      year,
      grade: APT.ui.marksGrade || 'Grade 12',
      code: '',
      subject: st.subjects[0] ? st.subjects[0].code : 'Maths',
      chapter: '',
      date: new Date().toISOString().slice(0, 10),
      maxMark: 100,
      scores: {}
    };

    openModal({
      title: existing ? 'စာမေးပွဲ / Test ပြင်ဆင်ရန်' : 'စာမေးပွဲ / Chapter Test အသစ်ဖန်တီးရန်',
      subtitle: `${year} ပညာသင်နှစ်`,
      bodyHtml: `
        <form id="examForm" class="form-grid">
          <div class="form-field">
            <label>အတန်း (Grade)</label>
            <select class="select" name="grade">
              ${st.grades.map(g => `<option value="${esc(g)}" ${data.grade === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label>ဘာသာရပ် (Subject)</label>
            <select class="select" name="subject">
              ${st.subjects.map(s => `<option value="${esc(s.code)}" ${data.subject === s.code ? 'selected' : ''}>${esc(s.nameMm)} (${esc(s.code)})</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label>Test / Exam အမည်တို *</label>
            <input type="text" class="input" name="code" value="${esc(data.code)}" placeholder="ဥပမာ - Phy3 သို့မဟုတ် Mid-Term" required />
          </div>
          <div class="form-field">
            <label>ဖြေဆိုသည့် သင်ခန်းစာ (Chapter/Topic)</label>
            <input type="text" class="input" name="chapter" value="${esc(data.chapter)}" placeholder="ဥပမာ - Chapter 3" />
          </div>
          <div class="form-field">
            <label>ဖြေဆိုသည့် နေ့စွဲ</label>
            <input type="date" class="input" name="date" value="${esc(data.date)}" />
          </div>
          <div class="form-field">
            <label>အမြင့်ဆုံးအမှတ် (Max Marks)</label>
            <input type="number" min="1" class="input" name="maxMark" value="${data.maxMark || 100}" required />
          </div>
        </form>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="modalCancelBtn">မလုပ်တော့ပါ</button>
        <button type="submit" form="examForm" class="btn btn-primary">သိမ်းဆည်းမည်</button>`
    });

    document.getElementById('modalCancelBtn').addEventListener('click', closeModal);
    document.getElementById('examForm').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const grade = fd.get('grade');
      APT.store.upsertExam({
        id: data.id || undefined,
        year,
        grade,
        code: fd.get('code').trim(),
        subject: fd.get('subject'),
        chapter: fd.get('chapter').trim(),
        date: fd.get('date'),
        maxMark: Number(fd.get('maxMark')) || 100,
        scores: data.scores || {}
      });
      APT.ui.marksGrade = grade;
      closeModal();
      toast('စာမေးပွဲ ဖန်တီးပြီးပါပြီ — ဇယားထဲတွင် အမှတ်များ တိုက်ရိုက်ထည့်နိုင်ပါပြီ');
      render();
    });
  }

  function openProgressModal(existingId, defaultStudentId) {
    const year = APT.store.getActiveYear();
    const students = APT.store.getStudents(year);
    const existing = existingId ? APT.store.getProgressLogs(year).find(l => l.id === existingId) : null;
    const data = existing || {
      id: '',
      year,
      studentId: defaultStudentId || (students[0] ? students[0].id : ''),
      date: new Date().toISOString().slice(0, 10),
      attendancePct: 95,
      homeworkScore: 4,
      discipline: 'ကောင်း',
      status: 'Improving',
      remark: '',
      actionPlan: ''
    };

    openModal({
      title: existing ? 'တိုးတက်မှုမှတ်ချက် ပြင်ဆင်ရန်' : 'တိုးတက်မှု မှတ်ချက်အသစ် ထည့်ရန်',
      subtitle: `${year} ပညာသင်နှစ်`,
      bodyHtml: `
        <form id="progressForm" class="form-grid">
          <div class="form-field full">
            <label>ကျောင်းသား/သူ</label>
            <select class="select" name="studentId">
              ${students.map(s => `<option value="${esc(s.id)}" ${data.studentId === s.id ? 'selected' : ''}>${esc(s.name)} (${esc(s.grade)})</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label>နေ့စွဲ</label>
            <input type="date" class="input" name="date" value="${esc(data.date)}" required />
          </div>
          <div class="form-field">
            <label>တိုးတက်မှု အခြေအနေ (Status)</label>
            <select class="select" name="status">
              <option value="Excellent" ${data.status === 'Excellent' ? 'selected' : ''}>Excellent (အလွန်ကောင်း/ထူးချွန်)</option>
              <option value="Improving" ${data.status === 'Improving' ? 'selected' : ''}>Improving (တိုးတက်လာသည်)</option>
              <option value="Steady" ${data.status === 'Steady' ? 'selected' : ''}>Steady (ပုံမှန်)</option>
              <option value="Needs Attention" ${data.status === 'Needs Attention' ? 'selected' : ''}>Needs Attention (အထူးဂရုစိုက်ရန်)</option>
            </select>
          </div>
          <div class="form-field">
            <label>ကျောင်းတက်နှုန်း (%)</label>
            <input type="number" min="0" max="100" class="input" name="attendancePct" value="${data.attendancePct}" />
          </div>
          <div class="form-field">
            <label>အိမ်စာလုပ်ဆောင်မှု (1-5)</label>
            <input type="number" min="1" max="5" class="input" name="homeworkScore" value="${data.homeworkScore}" />
          </div>
          <div class="form-field full">
            <label>စည်းကမ်း / အမူအကျင့်</label>
            <select class="select" name="discipline">
              ${['အလွန်ကောင်း', 'ကောင်း', 'သင့်', 'သတိပေးရန်'].map(d => `<option value="${d}" ${data.discipline === d ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>
          <div class="form-field full">
            <label>ဆရာ/ဆရာမ မှတ်ချက် *</label>
            <textarea class="textarea" name="remark" required placeholder="ကျောင်းသား၏ လက်ရှိတိုးတက်မှု အခြေအနေကို ရေးပါ...">${esc(data.remark)}</textarea>
          </div>
          <div class="form-field full">
            <label>ဆက်လက်လုပ်ဆောင်ရန် / မိဘထံ အကြံပြုချက်</label>
            <input type="text" class="input" name="actionPlan" value="${esc(data.actionPlan)}" placeholder="ဥပမာ - သင်္ချာပုစ္ဆာများ နေ့စဉ် ၁ နာရီ ထပ်လေ့ကျင့်ရန်" />
          </div>
        </form>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="modalCancelBtn">မလုပ်တော့ပါ</button>
        <button type="submit" form="progressForm" class="btn btn-primary">သိမ်းဆည်းမည်</button>`
    });

    document.getElementById('modalCancelBtn').addEventListener('click', closeModal);
    document.getElementById('progressForm').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const stuId = fd.get('studentId');
      APT.store.upsertProgressLog({
        id: data.id || undefined,
        year,
        studentId: stuId,
        date: fd.get('date'),
        attendancePct: Number(fd.get('attendancePct')) || 0,
        homeworkScore: Number(fd.get('homeworkScore')) || 3,
        discipline: fd.get('discipline'),
        status: fd.get('status'),
        remark: fd.get('remark').trim(),
        actionPlan: fd.get('actionPlan').trim()
      });
      APT.ui.progressStudentId = stuId;
      closeModal();
      toast('တိုးတက်မှု မှတ်ချက် သိမ်းဆည်းပြီးပါပြီ');
      render();
    });
  }

  function openYearModal() {
    const st = APT.store.getState();
    openModal({
      title: 'ပညာသင်နှစ်အသစ် ထည့်သွင်းရန်',
      subtitle: 'ပညာသင်နှစ်အလိုက် စာရင်းများ သီးခြားခွဲ၍ မှတ်သားနိုင်ပါသည်',
      bodyHtml: `
        <form id="yearForm" class="form-grid">
          <div class="form-field">
            <label>ပညာသင်နှစ် ID *</label>
            <input type="text" class="input" name="yearId" placeholder="ဥပမာ - 2028-2029" required />
          </div>
          <div class="form-field">
            <label>ပြသမည့်အမည် (Label)</label>
            <input type="text" class="input" name="label" placeholder="ဥပမာ - 2028-2029 ပညာသင်နှစ်" />
          </div>
          <div class="form-field full">
            <label>သင်တန်းကြေးနှုန်းထားနှင့် အချိန်ဇယား ကူးယူမည့်နှစ်</label>
            <select class="select" name="cloneFrom">
              <option value="">မကူးယူပါ (အလွတ်စမည်)</option>
              ${st.academicYears.map(y => `<option value="${esc(y.id)}" ${y.id === st.activeYear ? 'selected' : ''}>${esc(y.label)} မှ ကူးယူမည်</option>`).join('')}
            </select>
          </div>
        </form>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="modalCancelBtn">မလုပ်တော့ပါ</button>
        <button type="submit" form="yearForm" class="btn btn-primary">ပညာသင်နှစ် ထည့်မည်</button>`
    });
    document.getElementById('modalCancelBtn').addEventListener('click', closeModal);
    document.getElementById('yearForm').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const id = fd.get('yearId').trim();
      const label = fd.get('label').trim() || (id + ' ပညာသင်နှစ်');
      const res = APT.store.addAcademicYear(id, label, fd.get('cloneFrom'));
      if (!res.ok) {
        toast(res.error, true);
        return;
      }
      closeModal();
      toast(`${label} ထည့်သွင်းပြီး ပြောင်းလဲလိုက်ပါပြီ`);
      render();
    });
  }

  function openTimetableModal(existingId) {
    const st = APT.store.getState();
    const year = APT.store.getActiveYear();
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const existing = existingId ? APT.store.getTimetables(year).find(t => t.id === existingId) : null;
    const data = existing || {
      id: '',
      year,
      grade: 'Grade 9',
      title: 'Grade 9 (Time Table)',
      days: { Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: [], Sunday: [] }
    };

    const serializeDay = arr => (arr || []).map(x => `${x.time} | ${x.subject}`).join('\n');

    openModal({
      title: existing ? 'စာသင်ချိန်ဇယား ပြင်ဆင်ရန်' : 'စာသင်ချိန်ဇယား အသစ်ထည့်ရန်',
      subtitle: 'တစ်ကြောင်းလျှင် "အချိန် | ဘာသာရပ်" ပုံစံဖြင့် ရေးပါ (ဥပမာ - 4:30 - 6:30 PM | Gr 12 Maths)',
      large: true,
      bodyHtml: `
        <form id="ttForm" class="form-grid">
          <div class="form-field">
            <label>အတန်း (Grade)</label>
            <select class="select" name="grade">
              ${st.grades.map(g => `<option value="${esc(g)}" ${data.grade === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label>ခေါင်းစဉ်</label>
            <input type="text" class="input" name="title" value="${esc(data.title)}" required />
          </div>
          ${days.map(d => `
            <div class="form-field">
              <label>${d}</label>
              <textarea class="textarea" name="day_${d}" rows="2" placeholder="4:30 - 6:30 PM | Subject">${esc(serializeDay(data.days[d]))}</textarea>
            </div>`).join('')}
        </form>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="modalCancelBtn">မလုပ်တော့ပါ</button>
        <button type="submit" form="ttForm" class="btn btn-primary">အချိန်ဇယား သိမ်းမည်</button>`
    });

    document.getElementById('modalCancelBtn').addEventListener('click', closeModal);
    document.getElementById('ttForm').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const parsedDays = {};
      days.forEach(d => {
        parsedDays[d] = String(fd.get('day_' + d) || '').split('\n').map(line => line.trim()).filter(Boolean).map(line => {
          const parts = line.split('|');
          return { time: (parts[0] || '').trim(), subject: (parts[1] || parts[0] || '').trim() };
        });
      });
      const grade = fd.get('grade');
      APT.store.upsertTimetable({
        id: data.id || undefined,
        year,
        grade,
        title: fd.get('title').trim(),
        days: parsedDays
      });
      APT.ui.timetableGrade = grade;
      closeModal();
      toast('စာသင်ချိန်ဇယား သိမ်းဆည်းပြီးပါပြီ');
      render();
    });
  }

  /* ------------------------------------------------------------------------
     PRINT TEMPLATES (Admission Form, Fee Receipt, Payslip, Report Card)
     ------------------------------------------------------------------------ */
  function triggerPrint(html) {
    document.getElementById('printArea').innerHTML = `<div class="print-doc">${html}</div>`;
    setTimeout(() => window.print(), 100);
  }

  function printHeaderHtml(docTitle) {
    const s = APT.store.getState().settings;
    const year = APT.store.getActiveYear();
    return `
      <div class="print-header">
        <h1>${esc(s.centerNameEn)}</h1>
        <div><strong>${esc(s.centerNameMm)}</strong></div>
        <div style="font-size:12px;">${esc(s.address)} • ဖုန်း - ${esc(s.phones)}</div>
        <h2 style="margin-top:10px;font-size:16px;">${esc(year)} ပညာသင်နှစ် — ${esc(docTitle)}</h2>
      </div>`;
  }

  function printAdmissionForm(studentId) {
    const s = APT.store.getState().settings;
    const stu = APT.store.getStudents().find(x => x.id === studentId);
    if (!stu) return;
    const instNote = stu.type === 'အဆောင်' ? s.boardingInstallmentNote : s.dayInstallmentNote;
    triggerPrint(`
      ${printHeaderHtml(`သင်တန်းဝင်ခွင့် လျှောက်လွှာ (${stu.type})`)}
      <h3 style="margin-bottom:8px;">ကျောင်းသား / ကျောင်းသူ ၏ ကိုယ်ရေးအကျဉ်း</h3>
      <table class="print-table">
        <tr><th style="width:34%;">၁။ အမည် (ID)</th><td>${esc(stu.name)} (${esc(stu.id)})</td></tr>
        <tr><th>၂။ တက်ရောက်သည့်အတန်း</th><td>${esc(stu.grade)} — ${esc(stu.type)}</td></tr>
        <tr><th>၃။ တက်ရောက်သည့်ကျောင်း</th><td>${esc(stu.school || '..........................................')}</td></tr>
        <tr><th>၄။ တက်ရောက်မည့်ဘာသာရပ်</th><td>${esc((stu.subjects || []).join(', '))} ${stu.hasGuide ? '+ Guide' : ''} ${stu.polishCount ? '+ Polish(' + stu.polishCount + ')' : ''}</td></tr>
        <tr><th>၅။ ဆက်သွယ်ရမည့် ဖုန်းနံပါတ်</th><td>${esc(stu.phone || '..........................................')}</td></tr>
        <tr><th>၆။ မိဘ / အုပ်ထိန်းသူ ဖုန်းနံပါတ်</th><td>${esc(stu.parentName || '')} ${esc(stu.parentPhone || '..........................................')}</td></tr>
        <tr><th>၇။ စတင်တက်ရောက်မည့် နေ့စွဲ</th><td>${esc(stu.startDate || '')}</td></tr>
        <tr><th>၈။ နေရပ်လိပ်စာ</th><td>${esc(stu.address || '')}</td></tr>
      </table>
      <h3 style="margin:14px 0 6px;">လိုက်နာရမည့် စည်းကမ်းချက်များ</h3>
      <ol style="margin:0 0 12px 18px;padding:0;">
        ${(s.rules || []).map(r => `<li style="margin-bottom:4px;">${esc(r)}</li>`).join('')}
      </ol>
      <p><strong>သင်တန်းကြေး ပေးသွင်းရန်:</strong> ${esc(instNote)}</p>
      <p style="margin-top:12px;">အထက်ပါ အကြောင်းအရာများနှင့် ပတ်သက်၍ သဘောတူညီပါက လက်မှတ်ရေးထိုးပါရန်။</p>
      <div class="print-signatures">
        <div class="print-sig-box">ကျောင်းသား / ကျောင်းသူ လက်မှတ်</div>
        <div class="print-sig-box">မိဘ / အုပ်ထိန်းသူ လက်မှတ်</div>
      </div>
    `);
  }

  function printFeeReceipt(paymentId) {
    const p = APT.store.getFeePayments().find(x => x.id === paymentId);
    if (!p) return;
    const net = Math.max(0, (Number(p.amountDue) || 0) - (Number(p.discount) || 0));
    const bal = Math.max(0, net - (Number(p.amountPaid) || 0));
    triggerPrint(`
      ${printHeaderHtml('သင်တန်းကြေး ငွေရပြေစာ (Tuition Receipt)')}
      <table class="print-table">
        <tr><th style="width:32%;">ပြေစာအမှတ်</th><td>${esc(p.id)}</td><th>နေ့စွဲ</th><td>${esc(p.date)}</td></tr>
        <tr><th>ကျောင်းသားအမည်</th><td><strong>${esc(p.studentName)}</strong></td><th>အတန်း</th><td>${esc(p.grade)}</td></tr>
        <tr><th>ကာလ / လ</th><td>${esc(p.period)}</td><th>ငွေပေးချေမှု</th><td>${esc(p.method)}</td></tr>
      </table>
      <table class="print-table">
        <thead><tr><th>အကြောင်းအရာ</th><th style="text-align:right;">ပမာဏ (MMK)</th></tr></thead>
        <tbody>
          <tr><td>သင်တန်းကြေး (${esc(p.note || p.plan || 'Tuition Fee')})</td><td style="text-align:right;">${fmtMMK(p.amountDue)}</td></tr>
          ${p.discount > 0 ? `<tr><td>လျှော့ဈေး (Discount)</td><td style="text-align:right;">- ${fmtMMK(p.discount)}</td></tr>` : ''}
          <tr><td><strong>ကျသင့်ငွေ စုစုပေါင်း</strong></td><td style="text-align:right;"><strong>${fmtMMK(net)}</strong></td></tr>
          <tr><td>ပေးသွင်းငွေ (Paid)</td><td style="text-align:right;"><strong>${fmtMMK(p.amountPaid)}</strong></td></tr>
          <tr><td>ကျန်ငွေ (Remaining Balance)</td><td style="text-align:right;"><strong>${fmtMMK(bal)}</strong></td></tr>
        </tbody>
      </table>
      <div class="print-signatures">
        <div class="print-sig-box">ငွေပေးသွင်းသူ လက်မှတ်</div>
        <div class="print-sig-box">ငွေလက်ခံသူ လက်မှတ်</div>
      </div>
    `);
  }

  function printCalcQuotation() {
    const c = APT.ui.calc;
    const res = APT.store.calculateTuition(c);
    const stu = APT.store.getStudents().find(s => s.id === c.studentId);
    triggerPrint(`
      ${printHeaderHtml('သင်တန်းကြေး တွက်ချက်မှု ပြေစာ (Fee Calculation Slip)')}
      <table class="print-table">
        <tr><th style="width:32%;">ကျောင်းသားအမည်</th><td>${esc(stu ? stu.name : '................................')}</td><th>နေ့စွဲ</th><td>${new Date().toISOString().slice(0, 10)}</td></tr>
        <tr><th>အတန်း</th><td>${esc(c.grade)}</td><th>ကာလ</th><td>${esc(c.period)}</td></tr>
      </table>
      <table class="print-table">
        <thead><tr><th>အကြောင်းအရာ</th><th style="text-align:right;">ပမာဏ (MMK)</th></tr></thead>
        <tbody>
          <tr><td>${esc(res.modeLabel)}</td><td style="text-align:right;">${fmtMMK(res.baseTotal)}</td></tr>
          ${res.guideTotal > 0 ? `<tr><td>Guide စာကျက်ဝိုင်း</td><td style="text-align:right;">${fmtMMK(res.guideTotal)}</td></tr>` : ''}
          ${res.polishTotal > 0 ? `<tr><td>Polish (${c.polishCount} ဘာသာ)</td><td style="text-align:right;">${fmtMMK(res.polishTotal)}</td></tr>` : ''}
          ${res.extraFee > 0 ? `<tr><td>အခြားထပ်ဆောင်းကြေး</td><td style="text-align:right;">${fmtMMK(res.extraFee)}</td></tr>` : ''}
          ${res.discountAmount > 0 ? `<tr><td>လျှော့ဈေး (Discount)</td><td style="text-align:right;">- ${fmtMMK(res.discountAmount)}</td></tr>` : ''}
          <tr><td><strong>ကျသင့်ငွေ စုစုပေါင်း</strong></td><td style="text-align:right;"><strong>${fmtMMK(res.netTotal)}</strong></td></tr>
          ${res.installments > 1 ? `<tr><td>အရစ်ကျ (${res.installments} ကြိမ်) တစ်ကြိမ်နှုန်း</td><td style="text-align:right;">${fmtMMK(res.perInstallment)}</td></tr>` : ''}
        </tbody>
      </table>
      <div class="print-signatures">
        <div class="print-sig-box">မိဘ / ကျောင်းသား လက်မှတ်</div>
        <div class="print-sig-box">သင်တန်းတာဝန်ခံ လက်မှတ်</div>
      </div>
    `);
  }

  function printPayslip(payrollId) {
    const p = APT.store.getPayroll().find(x => x.id === payrollId);
    if (!p) return;
    const total = APT.store.calcPayrollTotal(p);
    triggerPrint(`
      ${printHeaderHtml('လစာပေးချေမှု ပြေစာ (Salary Slip)')}
      <table class="print-table">
        <tr><th style="width:30%;">အမည်</th><td><strong>${esc(p.name)}</strong></td><th>လ</th><td>${esc(p.month)}</td></tr>
        <tr><th>ဘာသာရပ် / တာဝန်</th><td>${esc(p.subject || p.category)}</td><th>ပေးချေသည့်ရက်</th><td>${esc(p.payDate || '')}</td></tr>
      </table>
      <table class="print-table">
        <thead><tr><th>အတန်း / ခေါင်းစဉ်</th><th style="text-align:right;">ပမာဏ (MMK)</th></tr></thead>
        <tbody>
          ${p.g9 ? `<tr><td>Grade 9</td><td style="text-align:right;">${fmtMMK(p.g9)}</td></tr>` : ''}
          ${p.g10 ? `<tr><td>Grade 10</td><td style="text-align:right;">${fmtMMK(p.g10)}</td></tr>` : ''}
          ${p.g11 ? `<tr><td>Grade 11</td><td style="text-align:right;">${fmtMMK(p.g11)}</td></tr>` : ''}
          ${p.g12 ? `<tr><td>Grade 12</td><td style="text-align:right;">${fmtMMK(p.g12)}</td></tr>` : ''}
          ${p.other ? `<tr><td>အခြားလစာ / Bonus / စရိတ်</td><td style="text-align:right;">${fmtMMK(p.other)}</td></tr>` : ''}
          ${p.deduction ? `<tr><td>ဖြတ်တောက်ငွေ</td><td style="text-align:right;">- ${fmtMMK(p.deduction)}</td></tr>` : ''}
          <tr><td><strong>စုစုပေါင်း လက်ခံငွေ (Net Salary)</strong></td><td style="text-align:right;"><strong>${fmtMMK(total)}</strong></td></tr>
        </tbody>
      </table>
      <div class="print-signatures">
        <div class="print-sig-box">လစာလက်ခံသူ လက်မှတ်</div>
        <div class="print-sig-box">ကျောင်းအုပ် / ငွေထုတ်ပေးသူ လက်မှတ်</div>
      </div>
    `);
  }

  function printReportCard(studentId) {
    const year = APT.store.getActiveYear();
    const stu = APT.store.getStudents(year).find(s => s.id === studentId);
    if (!stu) return;
    const hist = APT.store.getStudentExamHistory(stu.id, year);
    const avg = hist.length ? Math.round(hist.reduce((a, b) => a + b.pct, 0) / hist.length) : 0;
    const logs = APT.store.getProgressLogs(year).filter(l => l.studentId === stu.id);
    triggerPrint(`
      ${printHeaderHtml('ကျောင်းသား အမှတ်စာရင်းနှင့် တိုးတက်မှုမှတ်တမ်း (Report Card)')}
      <table class="print-table">
        <tr><th style="width:28%;">ကျောင်းသားအမည်</th><td><strong>${esc(stu.name)}</strong> (${esc(stu.id)})</td><th>အတန်း</th><td>${esc(stu.grade)}</td></tr>
        <tr><th>ပျမ်းမျှရမှတ်</th><td><strong>${avg}%</strong> (${esc(APT.store.getGradeBadge(avg).letter)})</td><th>ခွင့်မဲ့ပျက်ကွက်</th><td>${stu.absences || 0} ရက်</td></tr>
      </table>
      <table class="print-table">
        <thead><tr><th>နေ့စွဲ</th><th>Test / Exam</th><th>ဘာသာရပ်</th><th>သင်ခန်းစာ</th><th>ရမှတ်</th><th>%</th><th>အဆင့်</th></tr></thead>
        <tbody>
          ${hist.map(h => `<tr><td>${esc(h.date)}</td><td>${esc(h.code)}</td><td>${esc(h.subject)}</td><td>${esc(h.chapter || '-')}</td><td>${h.score}/${h.maxMark}</td><td>${h.pct}%</td><td>${esc(APT.store.getGradeBadge(h.pct).letter)}</td></tr>`).join('')}
        </tbody>
      </table>
      ${logs.length ? `<p><strong>ဆရာ/ဆရာမ မှတ်ချက်:</strong> ${esc(logs[0].remark)}</p>` : ''}
      <div class="print-signatures">
        <div class="print-sig-box">သင်တန်းကျောင်းအုပ် လက်မှတ်</div>
        <div class="print-sig-box">မိဘ / အုပ်ထိန်းသူ လက်မှတ်</div>
      </div>
    `);
  }

  /* ------------------------------------------------------------------------
     GLOBAL EVENT DELEGATION
     ------------------------------------------------------------------------ */
  function initEvents() {
    // Inject icons into sidebar & topbar
    document.querySelectorAll('[data-icon]').forEach(el => {
      const k = el.dataset.icon;
      if (APT.icons[k]) el.innerHTML = APT.icons[k];
    });

    // Sidebar navigation
    document.getElementById('sidebarNav').addEventListener('click', e => {
      const btn = e.target.closest('.nav-item');
      if (btn && btn.dataset.view) navigate(btn.dataset.view);
    });

    // Mobile sidebar toggle
    document.getElementById('menuToggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('sidebarBackdrop').classList.toggle('open');
    });
    document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

    // Year switcher
    document.getElementById('globalYearSelect').addEventListener('change', e => {
      APT.store.setActiveYear(e.target.value);
      toast(`${e.target.value} ပညာသင်နှစ်သို့ ပြောင်းလဲပြီးပါပြီ`);
      render();
    });
    document.getElementById('quickAddYearBtn').addEventListener('click', openYearModal);

    // Topbar buttons & search
    document.getElementById('topbarQuickAddBtn').addEventListener('click', () => openStudentModal());
    document.getElementById('sidebarBackupBtn').addEventListener('click', () => {
      APT.store.exportJSON();
      toast('Backup JSON ဖိုင် ဒေါင်းလုဒ်လုပ်ပြီးပါပြီ');
    });

    const lockBtn = document.getElementById('sidebarLockBtn');
    if (lockBtn) {
      lockBtn.addEventListener('click', () => {
        APT.store.lockSession();
        syncAuthGate();
        toast('လော့ခ်ချပြီးပါပြီ');
      });
    }

    document.getElementById('globalSearchInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        APT.ui.studentSearch = e.target.value;
        navigate('students');
      }
    });

    // Modal close handlers
    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', e => {
      if (e.target === e.currentTarget) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });

    // JSON Import handler
    document.getElementById('jsonImportInput').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        try {
          APT.store.importJSON(ev.target.result);
          toast('Backup ဒေတာများ အောင်မြင်စွာ ပြန်လည်ထည့်သွင်းပြီးပါပြီ');
          render();
        } catch (err) {
          toast(err.message || 'ဖိုင်ဖတ်မရပါ', true);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Main content click delegation
    document.getElementById('mainContent').addEventListener('click', e => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) { navigate(navBtn.dataset.nav); return; }

      const el = e.target.closest('[data-action]');
      if (!el) return;
      const action = el.dataset.action;
      const id = el.dataset.id;

      if (el.tagName === 'A') e.preventDefault();

      switch (action) {
        // Students
        case 'open-student-modal': openStudentModal(); break;
        case 'edit-student': openStudentModal(id); break;
        case 'view-student-detail': openStudentDetailModal(id); break;
        case 'print-admission': printAdmissionForm(id); break;
        case 'delete-student':
          if (confirm('ဤကျောင်းသားကို စာရင်းမှ ဖျက်ရန် သေချာပါသလား?')) {
            APT.store.deleteStudent(id);
            toast('ကျောင်းသားစာရင်းမှ ဖျက်ပြီးပါပြီ');
            render();
          }
          break;
        case 'export-students-csv': {
          const list = APT.store.getStudents();
          APT.store.exportCSV(
            `APT_Students_${APT.store.getActiveYear()}.csv`,
            ['ID', 'အမည်', 'အတန်း', 'ပုံစံ', 'ကျောင်း', 'ဘာသာရပ်', 'ဖုန်း', 'မိဘဖုန်း', 'စတင်ရက်စွဲ', 'လစဉ်ကြေး', 'ပျက်ကွက်', 'လိပ်စာ'],
            list.map(s => [s.id, s.name, s.grade, s.type, s.school, (s.subjects || []).join('; '), s.phone, s.parentPhone, s.startDate, s.monthlyFee, s.absences, s.address])
          );
          toast('Excel (CSV) ဖိုင် ထုတ်ပြီးပါပြီ');
          break;
        }

        // Fees & Calculator
        case 'set-fees-tab': APT.ui.feesTab = el.dataset.tab; render(); break;
        case 'calc-preset-months': APT.ui.calc.months = Number(el.dataset.val) || 1; render(); break;
        case 'print-calc-quotation': printCalcQuotation(); break;
        case 'save-calc-to-ledger': {
          const c = APT.ui.calc;
          const res = APT.store.calculateTuition(c);
          const stu = APT.store.getStudents().find(s => s.id === c.studentId);
          const paid = c.paidNow > 0 ? c.paidNow : res.netTotal;
          const status = paid >= res.netTotal ? 'Paid' : (paid > 0 ? 'Partial' : 'Unpaid');
          APT.store.upsertFeePayment({
            year: APT.store.getActiveYear(),
            studentId: stu ? stu.id : '',
            studentName: stu ? stu.name : `${c.grade} ကျောင်းသား`,
            grade: c.grade,
            period: c.period || 'Tuition Payment',
            plan: res.modeLabel,
            amountDue: res.subtotal,
            discount: res.discountAmount,
            amountPaid: paid,
            status,
            method: c.method || 'Cash',
            date: new Date().toISOString().slice(0, 10),
            note: res.modeLabel + (res.installments > 1 ? ` (${res.installments} ကြိမ်ခွဲ)` : '')
          });
          toast('သင်တန်းကြေး ငွေစာရင်းထဲသို့ သိမ်းဆည်းပြီးပါပြီ');
          APT.ui.feesTab = 'ledger';
          render();
          break;
        }
        case 'open-fee-modal': openFeeModal(); break;
        case 'edit-fee': openFeeModal(id); break;
        case 'print-receipt': printFeeReceipt(id); break;
        case 'delete-fee':
          if (confirm('ဤငွေပေးသွင်းမှု မှတ်တမ်းကို ဖျက်မည်လား?')) {
            APT.store.deleteFeePayment(id);
            toast('မှတ်တမ်း ဖျက်ပြီးပါပြီ');
            render();
          }
          break;
        case 'export-fees-csv': {
          const list = APT.store.getFeePayments();
          APT.store.exportCSV(
            `APT_Fees_${APT.store.getActiveYear()}.csv`,
            ['ID', 'နေ့စွဲ', 'ကျောင်းသား', 'အတန်း', 'ကာလ', 'ကျသင့်ငွေ', 'လျှော့ဈေး', 'ပေးသွင်းငွေ', 'အခြေအနေ', 'နည်းလမ်း', 'မှတ်ချက်'],
            list.map(p => [p.id, p.date, p.studentName, p.grade, p.period, p.amountDue, p.discount, p.amountPaid, p.status, p.method, p.note])
          );
          toast('သင်တန်းကြေး CSV ဖိုင် ထုတ်ပြီးပါပြီ');
          break;
        }
        case 'open-rate-modal': openRateModal(); break;
        case 'edit-rate': openRateModal(id); break;

        // Payroll
        case 'open-payroll-modal': openPayrollModal(); break;
        case 'edit-payroll': openPayrollModal(id); break;
        case 'print-payslip': printPayslip(id); break;
        case 'toggle-payroll-status': {
          const item = APT.store.getPayroll().find(p => p.id === id);
          if (item) {
            item.status = item.status === 'Paid' ? 'Pending' : 'Paid';
            APT.store.save();
            toast(`အခြေအနေကို ${item.status === 'Paid' ? 'ပေးပြီး' : 'မပေးရသေး'} သို့ ပြောင်းပြီးပါပြီ`);
            render();
          }
          break;
        }
        case 'delete-payroll':
          if (confirm('ဤလစာ/အသုံးစရိတ် မှတ်တမ်းကို ဖျက်မည်လား?')) {
            APT.store.deletePayroll(id);
            toast('ဖျက်ပြီးပါပြီ');
            render();
          }
          break;
        case 'export-payroll-csv': {
          const list = APT.store.getPayroll();
          APT.store.exportCSV(
            `APT_Payroll_${APT.store.getActiveYear()}.csv`,
            ['လ', 'အမျိုးအစား', 'အမည်', 'ဘာသာရပ်', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'အခြား', 'ဖြတ်တောက်', 'စုစုပေါင်း', 'အခြေအနေ'],
            list.map(p => [p.month, p.category, p.name, p.subject, p.g9, p.g10, p.g11, p.g12, p.other, p.deduction, APT.store.calcPayrollTotal(p), p.status])
          );
          toast('လစာစာရင်း CSV ထုတ်ပြီးပါပြီ');
          break;
        }

        // Marks & Exams
        case 'set-marks-tab': APT.ui.marksTab = el.dataset.tab; render(); break;
        case 'open-exam-modal': openExamModal(); break;
        case 'edit-exam': openExamModal(id); break;
        case 'delete-exam':
          if (confirm('ဤစာမေးပွဲနှင့် အမှတ်များအားလုံးကို ဖျက်မည်လား?')) {
            APT.store.deleteExam(id);
            toast('စာမေးပွဲ ဖျက်ပြီးပါပြီ');
            render();
          }
          break;
        case 'open-report-card':
          APT.ui.reportStudentId = id;
          APT.ui.marksTab = 'reportCard';
          render();
          break;
        case 'print-report-card': printReportCard(id); break;
        case 'export-marks-csv': {
          const grade = APT.ui.marksGrade;
          const stus = APT.store.getStudents().filter(s => s.grade === grade);
          const exs = APT.store.getExams().filter(ex => ex.grade === grade);
          const headers = ['ID', 'ကျောင်းသားအမည်'].concat(exs.map(ex => `${ex.code} (${ex.chapter || ''})`));
          const rows = stus.map(s => [s.id, s.name].concat(exs.map(ex => (ex.scores && ex.scores[s.id] !== undefined) ? ex.scores[s.id] : '')));
          APT.store.exportCSV(`APT_Marks_${grade}_${APT.store.getActiveYear()}.csv`, headers, rows);
          toast('အမှတ်စာရင်း CSV ထုတ်ပြီးပါပြီ');
          break;
        }

        // Progress
        case 'view-student-progress':
          APT.ui.progressStudentId = id;
          APT.ui.progressGrade = 'ALL';
          navigate('progress');
          break;
        case 'open-progress-modal': openProgressModal(null, el.dataset.studentId); break;
        case 'edit-progress': openProgressModal(id); break;
        case 'delete-progress':
          if (confirm('ဤတိုးတက်မှု မှတ်ချက်ကို ဖျက်မည်လား?')) {
            APT.store.deleteProgressLog(id);
            toast('မှတ်ချက် ဖျက်ပြီးပါပြီ');
            render();
          }
          break;

        // Timetable
        case 'select-tt': APT.ui.timetableGrade = el.dataset.grade; render(); break;
        case 'open-tt-modal': openTimetableModal(); break;
        case 'edit-tt': openTimetableModal(id); break;

        // Settings & Customization
        case 'open-year-modal': openYearModal(); break;
        case 'switch-year':
          APT.store.setActiveYear(el.dataset.year);
          toast(`${el.dataset.year} သို့ ပြောင်းလဲပြီးပါပြီ`);
          render();
          break;
        case 'delete-year': {
          const y = el.dataset.year;
          if (confirm(`${y} ပညာသင်နှစ်ကို ဖျက်မည်လား?`)) {
            const st = APT.store.getState();
            st.academicYears = st.academicYears.filter(item => item.id !== y);
            if (st.activeYear === y && st.academicYears.length) {
              st.activeYear = st.academicYears[0].id;
            }
            APT.store.save();
            toast('ပညာသင်နှစ် ဖျက်ပြီးပါပြီ');
            render();
          }
          break;
        }
        case 'add-grade': {
          const inp = document.getElementById('newGradeInput');
          const val = (inp.value || '').trim();
          const st = APT.store.getState();
          if (val && !st.grades.includes(val)) {
            st.grades.push(val);
            APT.store.save();
            toast(`"${val}" အတန်း ထည့်သွင်းပြီးပါပြီ`);
            render();
          }
          break;
        }
        case 'remove-grade': {
          const st = APT.store.getState();
          st.grades = st.grades.filter(g => g !== el.dataset.grade);
          APT.store.save();
          render();
          break;
        }
        case 'add-subject': {
          const code = (document.getElementById('newSubCodeInput').value || '').trim();
          const nameMm = (document.getElementById('newSubNameInput').value || '').trim();
          const st = APT.store.getState();
          if (code && nameMm && !st.subjects.some(s => s.code === code)) {
            st.subjects.push({ code, nameMm, nameEn: code, teacher: '' });
            APT.store.save();
            toast(`"${nameMm}" ဘာသာရပ် ထည့်သွင်းပြီးပါပြီ`);
            render();
          }
          break;
        }
        case 'remove-subject': {
          const st = APT.store.getState();
          st.subjects = st.subjects.filter(s => s.code !== el.dataset.code);
          APT.store.save();
          render();
          break;
        }
        case 'backup-json':
          APT.store.exportJSON();
          toast('Backup JSON ဖိုင် ဒေါင်းလုဒ်လုပ်ပြီးပါပြီ');
          break;
        case 'restore-json':
          document.getElementById('jsonImportInput').click();
          break;
        case 'reset-default':
          if (confirm('မူလ 2026-2027 စာရင်းအားလုံးသို့ ပြန်လည်သတ်မှတ်မည်လား? (လက်ရှိပြင်ဆင်ထားမှုများ ပျောက်သွားပါမည်)')) {
            APT.store.resetToDefault();
            toast('မူလစာရင်းသို့ ပြန်လည်သတ်မှတ်ပြီးပါပြီ');
            render();
          }
          break;
        case 'clear-year-data':
          if (confirm(`${APT.store.getActiveYear()} ပညာသင်နှစ်၏ စာရင်းအားလုံးကို ရှင်းလင်းမည်လား?`)) {
            APT.store.clearYearData();
            toast('လက်ရှိပညာသင်နှစ် စာရင်းများ ရှင်းလင်းပြီးပါပြီ');
            render();
          }
          break;
      }
    });
  }

  function syncAuthGate() {
    const gate = document.getElementById('authGate');
    const hint = document.getElementById('authHint');
    const errEl = document.getElementById('authError');
    const inp = document.getElementById('authPassInput');
    if (!gate) return;
    if (APT.store.isUnlocked()) {
      gate.classList.add('unlocked');
    } else {
      gate.classList.remove('unlocked');
      if (errEl) errEl.textContent = '';
      if (inp) { inp.value = ''; setTimeout(() => inp.focus(), 60); }
      if (hint) {
        hint.style.display = APT.store.isUsingDefaultPasscode() ? 'block' : 'none';
      }
    }
  }

  function initAuthGate() {
    const form = document.getElementById('authForm');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const inp = document.getElementById('authPassInput');
        const errEl = document.getElementById('authError');
        if (APT.store.verifyPasscode(inp.value)) {
          syncAuthGate();
          toast('Aung Pann Tine Admin Portal မှ ကြိုဆိုပါသည်');
        } else {
          errEl.textContent = 'Passcode မှားယွင်းနေပါသည်။ ထပ်မံကြိုးစားပါ။';
          inp.select();
        }
      });
    }
    syncAuthGate();
  }

  // Boot application
  document.addEventListener('DOMContentLoaded', () => {
    APT.store.load();
    initEvents();
    initAuthGate();
    render();
  });
})(window.APT);
