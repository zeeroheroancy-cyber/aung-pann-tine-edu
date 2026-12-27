/* ==========================================================================
   Aung Pann Tine — View Renderers
   All 8 Modules: Dashboard, Students, Fees+Calculator, Payroll, Marks,
   Progress Tracking, Timetable, and Customization Settings
   ========================================================================== */

window.APT = window.APT || {};

(function (APT) {
  const esc = s => APT.store.escapeHtml(s);
  const fmtMMK = n => APT.store.formatMMK(n);
  const fmtNum = n => APT.store.formatNumber(n);

  // Local UI state for tabs & filters
  const ui = {
    studentGrade: 'ALL',
    studentType: 'ALL',
    studentSearch: '',
    feesTab: 'calculator', // 'calculator' | 'ledger' | 'rates'
    feesPeriodFilter: 'ALL',
    feesStatusFilter: 'ALL',
    calc: {
      studentId: '',
      grade: 'Grade 12',
      mode: 'all',
      months: 3,
      subjectCount: 1,
      includeGuide: false,
      polishCount: 0,
      extraFee: 0,
      customAmount: 200000,
      discountType: 'amount',
      discountValue: 0,
      installments: 1,
      paidNow: 0,
      period: 'June 2026',
      method: 'Cash',
      note: ''
    },
    payrollMonth: 'ALL',
    payrollCategory: 'ALL',
    marksTab: 'matrix', // 'matrix' | 'reportCard'
    marksGrade: 'Grade 12',
    reportStudentId: '',
    progressStudentId: '',
    progressGrade: 'ALL',
    timetableGrade: 'Grade 12'
  };

  /* ------------------------------------------------------------------------
     1. DASHBOARD VIEW
     ------------------------------------------------------------------------ */
  function renderDashboard() {
    const st = APT.store.getState();
    const year = APT.store.getActiveYear();
    const students = APT.store.getStudents(year);
    const payments = APT.store.getFeePayments(year);
    const payroll = APT.store.getPayroll(year);
    const exams = APT.store.getExams(year);

    const totalStudents = students.length;
    const boardingCount = students.filter(s => s.type === 'အဆောင်').length;
    const dayCount = students.filter(s => s.type === 'Day').length;
    const privateCount = students.filter(s => s.type === 'အပြင်ဝိုင်း').length;

    const totalIncome = payments.reduce((sum, p) => sum + (Number(p.amountPaid) || 0), 0);
    const totalReceivable = payments.reduce((sum, p) => sum + Math.max(0, (Number(p.amountDue) || 0) - (Number(p.discount) || 0) - (Number(p.amountPaid) || 0)), 0);
    const totalExpense = payroll.reduce((sum, p) => sum + APT.store.calcPayrollTotal(p), 0);
    const netBalance = totalIncome - totalExpense;

    // Average score across all recorded exam entries
    let scoreSum = 0, scoreCount = 0;
    exams.forEach(ex => {
      Object.values(ex.scores || {}).forEach(v => {
        if (v !== '' && v !== null && v !== undefined) {
          scoreSum += (Number(v) / (Number(ex.maxMark) || 100)) * 100;
          scoreCount++;
        }
      });
    });
    const avgScore = scoreCount ? Math.round(scoreSum / scoreCount) : 0;

    // Income by Grade for Bar Chart
    const gradeOrder = st.grades;
    const gradeColors = { 'Grade 9': '#2e8b57', 'Grade 10': '#0e8a8a', 'Grade 11': '#7c3aed', 'Grade 12': '#1d64b8', 'O-Level': '#d97706', 'အပြင်ဝိုင်း': '#db2777' };
    const incomeByGrade = gradeOrder.map(g => {
      const val = payments.filter(p => p.grade === g).reduce((s, p) => s + (Number(p.amountPaid) || 0), 0);
      return { label: g, value: val, color: gradeColors[g] || '#0d7a72' };
    }).filter(i => i.value > 0);

    // Student distribution donut
    const studentSegments = gradeOrder.map(g => ({
      label: g,
      value: students.filter(s => s.grade === g).length,
      color: gradeColors[g] || '#0d7a72'
    })).filter(s => s.value > 0);

    // Top performers & Needs attention
    const studentPerf = students.map(s => {
      const hist = APT.store.getStudentExamHistory(s.id, year);
      const avg = hist.length ? Math.round(hist.reduce((a, b) => a + b.pct, 0) / hist.length) : null;
      return { student: s, avg, testCount: hist.length };
    }).filter(x => x.avg !== null);

    const topStudents = studentPerf.slice().sort((a, b) => b.avg - a.avg).slice(0, 5);
    const attentionStudents = studentPerf.filter(x => x.avg < (st.settings.passMark || 40) || (x.student.absences || 0) >= 8).slice(0, 5);

    return `
      <div class="stack-20">
        ${st.isTemplateData ? `
          <div class="alert-banner">
            <div>
              <strong>နမူနာ Template အချက်အလက်များ ပြသနေပါသည်</strong> — သင်၏ ကိုယ်ပိုင် 2026-2027 ကျောင်းသား/ဆရာ စာရင်းအပြည့်အစုံ (<code>AungPannTine_Private_2026-2027_Backup.json</code>) ကို ၁ ချက်နှိပ်၍ ထည့်သွင်းအသုံးပြုနိုင်ပါသည်။
            </div>
            <button class="btn btn-primary btn-sm" data-action="restore-json">Backup ဖိုင် သွင်းမည်</button>
          </div>` : ''}
        <!-- Welcome Banner -->
        <div class="card" style="background:linear-gradient(135deg, #0f2942 0%, #14496e 60%, #0d7a72 100%);color:#fff;border:none;">
          <div class="card-body" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
            <div>
              <span class="badge" style="background:rgba(255,255,255,0.16);color:#5eead4;margin-bottom:6px;">${esc(year)} ပညာသင်နှစ်</span>
              <h2 style="color:#fff;font-size:20px;">${esc(st.settings.centerNameEn)}</h2>
              <p style="color:#cde4f5;font-size:13px;margin-top:4px;">${esc(st.settings.centerNameMm)} — ${esc(st.settings.founder)}</p>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn btn-sm" style="background:#fff;color:#0f2942;" data-action="open-student-modal">+ ကျောင်းသားသစ်သွင်းမည်</button>
              <button class="btn btn-sm" style="background:rgba(255,255,255,0.16);color:#fff;border:1px solid rgba(255,255,255,0.28);" data-nav="fees">သင်တန်းကြေး တွက်မည်</button>
              <button class="btn btn-sm" style="background:rgba(255,255,255,0.16);color:#fff;border:1px solid rgba(255,255,255,0.28);" data-nav="marks">အမှတ်ထည့်မည်</button>
            </div>
          </div>
        </div>

        <!-- KPI Summary Cards -->
        <div class="kpi-grid">
          <div class="kpi-card" style="--kpi-accent:#1d64b8;--kpi-bg:#e6f0fc;">
            <div class="kpi-top">
              <span class="kpi-label">စုစုပေါင်း ကျောင်းသား/သူ</span>
              <div class="kpi-icon">${APT.icons.students}</div>
            </div>
            <div class="kpi-value">${totalStudents} <small style="font-size:14px;font-weight:600;color:var(--text-muted)">ဦး</small></div>
            <div class="kpi-meta">Day: ${dayCount} • အဆောင်: ${boardingCount} • အပြင်ဝိုင်း: ${privateCount}</div>
          </div>

          <div class="kpi-card" style="--kpi-accent:#0d7a72;--kpi-bg:#e0f5f3;">
            <div class="kpi-top">
              <span class="kpi-label">သင်တန်းကြေး ဝင်ငွေ (Income)</span>
              <div class="kpi-icon">${APT.icons.calculator}</div>
            </div>
            <div class="kpi-value font-mono" style="font-size:21px;">${fmtMMK(totalIncome)}</div>
            <div class="kpi-meta">ရရန်ကျန်ငွေ: <strong style="color:${totalReceivable > 0 ? 'var(--rose-600)' : 'var(--emerald-600)'}">${fmtMMK(totalReceivable)}</strong></div>
          </div>

          <div class="kpi-card" style="--kpi-accent:#c88612;--kpi-bg:#fef5e0;">
            <div class="kpi-top">
              <span class="kpi-label">လစာနှင့် ထွက်ငွေ (Payroll)</span>
              <div class="kpi-icon">${APT.icons.wallet}</div>
            </div>
            <div class="kpi-value font-mono" style="font-size:21px;">${fmtMMK(totalExpense)}</div>
            <div class="kpi-meta">လက်ကျန်ငွေ (Net): <strong style="color:${netBalance >= 0 ? 'var(--emerald-600)' : 'var(--rose-600)'}">${fmtMMK(netBalance)}</strong></div>
          </div>

          <div class="kpi-card" style="--kpi-accent:#6d28d9;--kpi-bg:#f3e8ff;">
            <div class="kpi-top">
              <span class="kpi-label">စာမေးပွဲ ပျမ်းမျှအမှတ်</span>
              <div class="kpi-icon">${APT.icons.progress}</div>
            </div>
            <div class="kpi-value">${avgScore}%</div>
            <div class="kpi-meta">စာမေးပွဲ/Test မှတ်တမ်း: ${exams.length} ခု (${scoreCount} မှတ်)</div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="grid-asym">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">အတန်းအလိုက် သင်တန်းကြေး ဝင်ငွေ (MMK)</h3>
                <p class="card-subtitle">Fee collection breakdown by grade for ${esc(year)}</p>
              </div>
              <button class="btn btn-secondary btn-xs" data-nav="fees">အသေးစိတ်ကြည့်ရန်</button>
            </div>
            <div class="card-body chart-container">
              ${APT.charts.renderBarChart(incomeByGrade, {
                height: 225,
                formatVal: v => fmtMMK(v),
                shortVal: v => v >= 1000000 ? (v / 1000000).toFixed(1) + 'M' : (v >= 1000 ? Math.round(v / 1000) + 'K' : String(v))
              })}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">အတန်းအလိုက် ကျောင်းသားဦးရေ</h3>
                <p class="card-subtitle">Student enrollment distribution</p>
              </div>
              <button class="btn btn-secondary btn-xs" data-nav="students">စာရင်းကြည့်ရန်</button>
            </div>
            <div class="card-body">
              ${APT.charts.renderDonutChart(studentSegments, String(totalStudents), 'စုစုပေါင်း ဦးရေ')}
            </div>
          </div>
        </div>

        <!-- Top Performers & Attention Needed -->
        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">ထူးချွန် ကျောင်းသား/သူများ (Top Performers)</h3>
                <p class="card-subtitle">ပျမ်းမျှရမှတ် အမြင့်ဆုံး ကျောင်းသားများ</p>
              </div>
              <button class="btn btn-secondary btn-xs" data-nav="marks">အမှတ်စာရင်း</button>
            </div>
            <div class="card-body" style="padding:0;">
              ${topStudents.length ? `
                <table class="data-table">
                  <thead><tr><th>ကျောင်းသားအမည်</th><th>အတန်း</th><th class="text-center">ဖြေဆိုမှု</th><th class="text-right">ပျမ်းမျှ %</th></tr></thead>
                  <tbody>
                    ${topStudents.map(item => `
                      <tr>
                        <td><strong>${esc(item.student.name)}</strong></td>
                        <td><span class="badge badge-blue">${esc(item.student.grade)}</span></td>
                        <td class="text-center">${item.testCount} ခု</td>
                        <td class="text-right"><span class="score-cell ${APT.store.getGradeBadge(item.avg).cls}">${item.avg}%</span></td>
                      </tr>`).join('')}
                  </tbody>
                </table>` : '<div class="empty-state"><p>အမှတ်စာရင်း မရှိသေးပါ။</p></div>'}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">အထူးဂရုစိုက်ရန် လိုအပ်သူများ (Needs Attention)</h3>
                <p class="card-subtitle">အောင်မှတ် (${st.settings.passMark}%) အောက် သို့မဟုတ် ပျက်ကွက်များသူများ</p>
              </div>
              <button class="btn btn-secondary btn-xs" data-nav="progress">တိုးတက်မှုကြည့်ရန်</button>
            </div>
            <div class="card-body" style="padding:0;">
              ${attentionStudents.length ? `
                <table class="data-table">
                  <thead><tr><th>ကျောင်းသားအမည်</th><th>အတန်း</th><th class="text-center">ပျမ်းမျှ %</th><th class="text-right">လုပ်ဆောင်ရန်</th></tr></thead>
                  <tbody>
                    ${attentionStudents.map(item => `
                      <tr>
                        <td><strong>${esc(item.student.name)}</strong></td>
                        <td>${esc(item.student.grade)}</td>
                        <td class="text-center"><span class="score-cell score-fail">${item.avg}%</span></td>
                        <td class="text-right">
                          <button class="btn btn-amber btn-xs" data-action="view-student-progress" data-id="${esc(item.student.id)}">တိုးတက်မှုကြည့်</button>
                        </td>
                      </tr>`).join('')}
                  </tbody>
                </table>` : '<div class="empty-state"><h4>အခြေအနေ ကောင်းမွန်ပါသည်</h4><p>သတိပေးရန် လိုအပ်သည့် ကျောင်းသား မရှိပါ။</p></div>'}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     2. STUDENTS VIEW (Profiles + Admission Form Print)
     ------------------------------------------------------------------------ */
  function renderStudents() {
    const st = APT.store.getState();
    const year = APT.store.getActiveYear();
    const allStudents = APT.store.getStudents(year);

    const q = ui.studentSearch.trim().toLowerCase();
    const filtered = allStudents.filter(s => {
      if (ui.studentGrade !== 'ALL' && s.grade !== ui.studentGrade) return false;
      if (ui.studentType !== 'ALL' && s.type !== ui.studentType) return false;
      if (q) {
        const hay = `${s.id} ${s.name} ${s.grade} ${s.phone} ${s.parentPhone} ${s.school} ${(s.subjects || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return `
      <div class="stack-16">
        <div class="filter-bar">
          <div class="filter-group">
            <input type="text" class="input" id="studentSearchInput" value="${esc(ui.studentSearch)}" placeholder="အမည်၊ ID၊ ဖုန်း၊ ဘာသာရပ် ရှာရန်..." style="min-width:240px;" />
            <select class="select" id="studentGradeFilter">
              <option value="ALL">အတန်းအားလုံး (${allStudents.length})</option>
              ${st.grades.map(g => `<option value="${esc(g)}" ${ui.studentGrade === g ? 'selected' : ''}>${esc(g)} (${allStudents.filter(s => s.grade === g).length})</option>`).join('')}
            </select>
            <select class="select" id="studentTypeFilter">
              <option value="ALL">တက်ရောက်ပုံစံအားလုံး</option>
              <option value="Day" ${ui.studentType === 'Day' ? 'selected' : ''}>Day (နေ့ကျောင်းသား)</option>
              <option value="အဆောင်" ${ui.studentType === 'အဆောင်' ? 'selected' : ''}>အဆောင် (ဘော်ဒါ)</option>
              <option value="အပြင်ဝိုင်း" ${ui.studentType === 'အပြင်ဝိုင်း' ? 'selected' : ''}>အပြင်ဝိုင်း / Private</option>
            </select>
          </div>
          <div class="filter-group">
            <button class="btn btn-secondary btn-sm" data-action="export-students-csv">Excel (CSV) ထုတ်မည်</button>
            <button class="btn btn-primary btn-sm" data-action="open-student-modal">+ ကျောင်းသားအသစ် ထည့်မည်</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">ကျောင်းသား/သူများ ကိုယ်ရေးအချက်အလက် စာရင်း (${filtered.length} ဦး)</h3>
              <p class="card-subtitle">${esc(year)} ပညာသင်နှစ် — နှိပ်၍ အသေးစိတ်ကြည့်ရှုခြင်း၊ ပြင်ဆင်ခြင်း၊ လျှောက်လွှာ Print ထုတ်ခြင်း ပြုလုပ်နိုင်ပါသည်</p>
            </div>
          </div>
          <div class="table-wrap">
            ${filtered.length ? `
              <table class="data-table">
                <thead>
                  <tr>
                    <th>စဉ် / ID</th>
                    <th>အမည်</th>
                    <th>အတန်းနှင့် ပုံစံ</th>
                    <th>တက်ရောက်သည့်ဘာသာ</th>
                    <th>ဖုန်းနံပါတ်</th>
                    <th>စတင်ရက်စွဲ</th>
                    <th class="text-right">လစဉ်ကြေး</th>
                    <th class="text-center">ပျက်ကွက်</th>
                    <th class="text-right">လုပ်ဆောင်ချက်</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map((s, idx) => {
                    const absWarn = (s.absences || 0) >= (st.settings.maxAbsenceWarning || 10);
                    const typeBadge = s.type === 'အဆောင်' ? 'badge-purple' : (s.type === 'အပြင်ဝိုင်း' ? 'badge-amber' : 'badge-teal');
                    const initials = (s.name || 'S').replace(/^(မောင်|မ|ကို|ဦး|ဒေါ်)/, '').slice(0, 2) || 'ST';
                    return `
                      <tr>
                        <td>
                          <div style="font-weight:700;">${idx + 1}</div>
                          <small style="color:var(--text-muted);">${esc(s.id)}</small>
                        </td>
                        <td>
                          <div class="avatar-chip">
                            <div class="avatar-circle">${esc(initials)}</div>
                            <div>
                              <a href="#" data-action="view-student-detail" data-id="${esc(s.id)}" style="font-weight:700;color:var(--navy-900);text-decoration:none;">${esc(s.name)}</a>
                              ${s.school ? `<div style="font-size:11.5px;color:var(--text-muted);">${esc(s.school)}</div>` : ''}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span class="badge badge-blue">${esc(s.grade)}</span>
                          <span class="badge ${typeBadge}">${esc(s.type || 'Day')}</span>
                        </td>
                        <td>
                          <div class="subject-pills">
                            ${(s.subjects || []).map(sub => `<span class="subject-pill">${sub === 'All' ? 'ဘာသာစုံ' : esc(sub)}</span>`).join('')}
                            ${s.hasGuide ? '<span class="subject-pill" style="background:var(--amber-100);color:#925b07;">+Guide</span>' : ''}
                            ${s.polishCount > 0 ? `<span class="subject-pill" style="background:var(--purple-100);color:var(--purple-600);">+Polish(${s.polishCount})</span>` : ''}
                          </div>
                        </td>
                        <td>
                          <div>${s.phone ? esc(s.phone) : '<span style="color:var(--text-muted);">-</span>'}</div>
                          ${s.parentPhone ? `<small style="color:var(--text-muted);">မိဘ: ${esc(s.parentPhone)}</small>` : ''}
                        </td>
                        <td>${esc(s.startDate || '-')}</td>
                        <td class="text-right font-mono" style="font-weight:700;">${fmtNum(s.monthlyFee)}</td>
                        <td class="text-center">
                          <span class="badge ${absWarn ? 'badge-rose' : ((s.absences || 0) >= 6 ? 'badge-amber' : 'badge-gray')}">${s.absences || 0} ရက်</span>
                        </td>
                        <td class="text-right" style="white-space:nowrap;">
                          <button class="btn btn-secondary btn-xs" data-action="view-student-detail" data-id="${esc(s.id)}">ကြည့်မည်</button>
                          <button class="btn btn-secondary btn-xs" data-action="edit-student" data-id="${esc(s.id)}">ပြင်မည်</button>
                          <button class="btn btn-amber btn-xs" data-action="print-admission" data-id="${esc(s.id)}" title="လျှောက်လွှာ Print">Print</button>
                          <button class="btn btn-danger btn-xs" data-action="delete-student" data-id="${esc(s.id)}">ဖျက်</button>
                        </td>
                      </tr>`;
                  }).join('')}
                </tbody>
              </table>` : `
              <div class="empty-state">
                <h4>ကျောင်းသားစာရင်း မတွေ့ရှိပါ</h4>
                <p>အသစ်ထည့်သွင်းရန် "+ ကျောင်းသားအသစ် ထည့်မည်" ခလုတ်ကို နှိပ်ပါ။</p>
              </div>`}
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     3. TUITION FEES & CALCULATOR VIEW
     ------------------------------------------------------------------------ */
  function renderFees() {
    const year = APT.store.getActiveYear();
    const students = APT.store.getStudents(year);
    const payments = APT.store.getFeePayments(year);
    const rates = APT.store.getFeeRates(year);

    const tabs = `
      <div class="tabs-bar">
        <button class="tab-btn ${ui.feesTab === 'calculator' ? 'active' : ''}" data-action="set-fees-tab" data-tab="calculator">သင်တန်းကြေး တွက်ချက်စက် (Fee Calculator)</button>
        <button class="tab-btn ${ui.feesTab === 'ledger' ? 'active' : ''}" data-action="set-fees-tab" data-tab="ledger">ငွေပေးသွင်းမှု မှတ်တမ်း (${payments.length})</button>
        <button class="tab-btn ${ui.feesTab === 'rates' ? 'active' : ''}" data-action="set-fees-tab" data-tab="rates">အတန်းအလိုက် နှုန်းထားများ (ပြင်ဆင်ရန်)</button>
      </div>`;

    if (ui.feesTab === 'calculator') {
      const c = ui.calc;
      const res = APT.store.calculateTuition(c);
      const st = APT.store.getState();

      return `
        <div class="stack-16">
          ${tabs}
          <div class="calc-layout">
            <!-- Left: Inputs -->
            <div class="card">
              <div class="card-header">
                <div>
                  <h3 class="card-title">သင်တန်းကြေး တွက်ချက်စက် (Tuition Fee Calculator)</h3>
                  <p class="card-subtitle">အတန်း၊ ဘာသာရပ်၊ Guide/Polish၊ အဆောင်၊ လအရေအတွက်နှင့် Discount များကို အလိုအလျောက် တွက်ချက်ပေးပါသည်</p>
                </div>
              </div>
              <div class="card-body">
                <div class="form-grid">
                  <div class="form-field full">
                    <label>ကျောင်းသား ရွေးချယ်ရန် (Optional — ငွေစာရင်းသို့ တိုက်ရိုက်သိမ်းရန်)</label>
                    <select class="select" id="calcStudentId">
                      <option value="">-- ကျောင်းသား ရွေးချယ်ရန် (သို့မဟုတ် အလွတ်တွက်မည်) --</option>
                      ${students.map(s => `<option value="${esc(s.id)}" ${c.studentId === s.id ? 'selected' : ''}>${esc(s.name)} (${esc(s.grade)} - ${esc(s.type)})</option>`).join('')}
                    </select>
                  </div>

                  <div class="form-field">
                    <label>အတန်း (Grade)</label>
                    <select class="select" id="calcGrade">
                      ${st.grades.map(g => `<option value="${esc(g)}" ${c.grade === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
                    </select>
                  </div>

                  <div class="form-field">
                    <label>သင်တန်းပုံစံ (Fee Mode)</label>
                    <select class="select" id="calcMode">
                      <option value="all" ${c.mode === 'all' ? 'selected' : ''}>ဘာသာစုံ (All Subjects)</option>
                      <option value="perSubject" ${c.mode === 'perSubject' ? 'selected' : ''}>တစ်ဘာသာချင်း (Per Subject)</option>
                      <option value="boardingPackage" ${c.mode === 'boardingPackage' ? 'selected' : ''}>အဆောင် Package (၁၀ လစာ)</option>
                      <option value="boardingMonthly" ${c.mode === 'boardingMonthly' ? 'selected' : ''}>အဆောင် လစဉ်နှုန်း</option>
                      <option value="custom" ${c.mode === 'custom' ? 'selected' : ''}>စိတ်ကြိုက်နှုန်း (Custom)</option>
                    </select>
                  </div>

                  ${c.mode === 'perSubject' ? `
                    <div class="form-field">
                      <label>တက်ရောက်မည့် ဘာသာအရေအတွက်</label>
                      <input type="number" min="1" max="10" class="input" id="calcSubjectCount" value="${c.subjectCount}" />
                    </div>` : ''}

                  ${c.mode === 'custom' ? `
                    <div class="form-field">
                      <label>တစ်လ စိတ်ကြိုက်နှုန်း (MMK)</label>
                      <input type="number" min="0" step="5000" class="input" id="calcCustomAmount" value="${c.customAmount}" />
                    </div>` : ''}

                  ${c.mode !== 'boardingPackage' ? `
                    <div class="form-field">
                      <label>လအရေအတွက် (Duration)</label>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                        <input type="number" min="1" max="12" class="input" id="calcMonths" value="${c.months}" style="width:72px;" />
                        <button type="button" class="btn btn-secondary btn-xs" data-action="calc-preset-months" data-val="1">၁ လ</button>
                        <button type="button" class="btn btn-secondary btn-xs" data-action="calc-preset-months" data-val="3">၃ လ</button>
                        <button type="button" class="btn btn-secondary btn-xs" data-action="calc-preset-months" data-val="10">၁၀ လ</button>
                      </div>
                    </div>` : ''}

                  <div class="form-field">
                    <label>အရစ်ကျ အကြိမ်ရေ (Installments)</label>
                    <select class="select" id="calcInstallments">
                      <option value="1" ${Number(c.installments) === 1 ? 'selected' : ''}>၁ ကြိမ်တည်း အပြည့်ပေးမည်</option>
                      <option value="2" ${Number(c.installments) === 2 ? 'selected' : ''}>၂ ကြိမ် ခွဲသွင်းမည် (အဆောင်စည်းကမ်း)</option>
                      <option value="3" ${Number(c.installments) === 3 ? 'selected' : ''}>၃ ကြိမ် ခွဲသွင်းမည်</option>
                      <option value="4" ${Number(c.installments) === 4 ? 'selected' : ''}>၄ ကြိမ် ခွဲသွင်းမည်</option>
                    </select>
                  </div>

                  <div class="form-field">
                    <label>Guide (+${fmtNum(res.rate.guideFee || 50000)}/လ)</label>
                    <label class="check-chip" style="justify-content:center;padding:8px;">
                      <input type="checkbox" id="calcIncludeGuide" ${c.includeGuide ? 'checked' : ''} />
                      <span>Guide စာကျက်ဝိုင်း ထည့်တွက်မည်</span>
                    </label>
                  </div>

                  <div class="form-field">
                    <label>Polish ဘာသာအရေအတွက် (+${fmtNum(res.rate.polishFee || 50000)}/ဘာသာ)</label>
                    <input type="number" min="0" max="7" class="input" id="calcPolishCount" value="${c.polishCount}" />
                  </div>

                  <div class="form-field">
                    <label>အခြားထပ်ဆောင်းကြေး (စာအုပ်/မှတ်ပုံတင်ကြေး)</label>
                    <input type="number" min="0" step="5000" class="input" id="calcExtraFee" value="${c.extraFee}" />
                  </div>

                  <div class="form-field">
                    <label>Discount (လျှော့ဈေး)</label>
                    <div style="display:flex;gap:6px;">
                      <input type="number" min="0" class="input" id="calcDiscountValue" value="${c.discountValue}" style="flex:1;" />
                      <select class="select" id="calcDiscountType" style="width:95px;">
                        <option value="amount" ${c.discountType === 'amount' ? 'selected' : ''}>ကျပ်</option>
                        <option value="percent" ${c.discountType === 'percent' ? 'selected' : ''}>%</option>
                      </select>
                    </div>
                  </div>

                  <div class="form-field">
                    <label>ယခုပေးသွင်းငွေ (Paid Now - MMK)</label>
                    <input type="number" min="0" step="10000" class="input" id="calcPaidNow" value="${c.paidNow}" placeholder="အပြည့်ပေးပါက 0 ထားနိုင်သည်" />
                  </div>

                  <div class="form-field">
                    <label>ကာလ / လအမည် (Period)</label>
                    <input type="text" class="input" id="calcPeriod" value="${esc(c.period)}" placeholder="ဥပမာ - June 2026 သို့မဟုတ် Term 1" />
                  </div>

                  <div class="form-field">
                    <label>ငွေပေးချေမှု နည်းလမ်း</label>
                    <select class="select" id="calcMethod">
                      <option value="Cash" ${c.method === 'Cash' ? 'selected' : ''}>ငွေသား (Cash)</option>
                      <option value="KBZPay" ${c.method === 'KBZPay' ? 'selected' : ''}>KBZPay</option>
                      <option value="WavePay" ${c.method === 'WavePay' ? 'selected' : ''}>WavePay</option>
                      <option value="Bank Transfer" ${c.method === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right: Live Calculation Summary -->
            <div class="calc-summary-box">
              <h3>တွက်ချက်မှု အနှစ်ချုပ် (Fee Summary)</h3>
              <div class="calc-line"><span>အတန်း (Grade)</span><strong>${esc(c.grade)}</strong></div>
              <div class="calc-line"><span>${esc(res.modeLabel)}</span><strong class="font-mono">${fmtMMK(res.baseTotal)}</strong></div>
              ${res.guideTotal > 0 ? `<div class="calc-line"><span>Guide စာကျက်ဝိုင်း</span><strong class="font-mono">${fmtMMK(res.guideTotal)}</strong></div>` : ''}
              ${res.polishTotal > 0 ? `<div class="calc-line"><span>Polish (${c.polishCount} ဘာသာ)</span><strong class="font-mono">${fmtMMK(res.polishTotal)}</strong></div>` : ''}
              ${res.extraFee > 0 ? `<div class="calc-line"><span>အခြားထပ်ဆောင်းကြေး</span><strong class="font-mono">${fmtMMK(res.extraFee)}</strong></div>` : ''}
              <div class="calc-line"><span>စုစုပေါင်း (Subtotal)</span><strong class="font-mono">${fmtMMK(res.subtotal)}</strong></div>
              ${res.discountAmount > 0 ? `<div class="calc-line" style="color:#fcd34d;"><span>လျှော့ဈေး (Discount)</span><strong class="font-mono">- ${fmtMMK(res.discountAmount)}</strong></div>` : ''}

              <div class="calc-total-line">
                <span>ကျသင့်ငွေ စုစုပေါင်း</span>
                <span class="font-mono">${fmtMMK(res.netTotal)}</span>
              </div>

              ${res.installments > 1 ? `
                <div class="calc-highlight-card">
                  <div style="display:flex;justify-content:space-between;">
                    <span>တစ်ကြိမ်လျှင် ပေးသွင်းရမည့်ငွေ (${res.installments} ကြိမ်ခွဲ):</span>
                    <strong class="font-mono" style="color:#fde68a;">${fmtMMK(res.perInstallment)}</strong>
                  </div>
                </div>` : ''}

              <div class="calc-highlight-card">
                <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                  <span>ယခုပေးသွင်းငွေ:</span>
                  <strong class="font-mono" style="color:#6ee7b7;">${fmtMMK(c.paidNow > 0 ? c.paidNow : res.netTotal)}</strong>
                </div>
                <div style="display:flex;justify-content:space-between;">
                  <span>ကျန်ငွေ (Balance):</span>
                  <strong class="font-mono" style="color:${(c.paidNow > 0 ? res.balance : 0) > 0 ? '#fda4af' : '#6ee7b7'};">${fmtMMK(c.paidNow > 0 ? res.balance : 0)}</strong>
                </div>
              </div>

              <div style="display:flex;flex-direction:column;gap:8px;margin-top:16px;">
                <button class="btn btn-primary" data-action="save-calc-to-ledger" style="width:100%;">ငွေပေးသွင်းမှု မှတ်တမ်းထဲသို့ သိမ်းမည်</button>
                <button class="btn" style="width:100%;background:rgba(255,255,255,0.14);color:#fff;border:1px solid rgba(255,255,255,0.25);" data-action="print-calc-quotation">ပြေစာ / Quotation Print ထုတ်မည်</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (ui.feesTab === 'ledger') {
      const periods = Array.from(new Set(payments.map(p => p.period).filter(Boolean)));
      const filtered = payments.filter(p => {
        if (ui.feesPeriodFilter !== 'ALL' && p.period !== ui.feesPeriodFilter) return false;
        if (ui.feesStatusFilter !== 'ALL' && p.status !== ui.feesStatusFilter) return false;
        return true;
      });
      const sumDue = filtered.reduce((s, p) => s + (Number(p.amountDue) || 0) - (Number(p.discount) || 0), 0);
      const sumPaid = filtered.reduce((s, p) => s + (Number(p.amountPaid) || 0), 0);
      const sumBal = Math.max(0, sumDue - sumPaid);

      return `
        <div class="stack-16">
          ${tabs}
          <div class="filter-bar">
            <div class="filter-group">
              <select class="select" id="feesPeriodFilter">
                <option value="ALL">ကာလ/လ အားလုံး</option>
                ${periods.map(p => `<option value="${esc(p)}" ${ui.feesPeriodFilter === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
              </select>
              <select class="select" id="feesStatusFilter">
                <option value="ALL">အခြေအနေအားလုံး</option>
                <option value="Paid" ${ui.feesStatusFilter === 'Paid' ? 'selected' : ''}>ပေးပြီး (Paid)</option>
                <option value="Partial" ${ui.feesStatusFilter === 'Partial' ? 'selected' : ''}>တစ်ဝက်ပေး (Partial)</option>
                <option value="Unpaid" ${ui.feesStatusFilter === 'Unpaid' ? 'selected' : ''}>မပေးရသေး (Unpaid)</option>
              </select>
            </div>
            <div class="filter-group">
              <button class="btn btn-secondary btn-sm" data-action="export-fees-csv">Excel (CSV) ထုတ်မည်</button>
              <button class="btn btn-primary btn-sm" data-action="open-fee-modal">+ သင်တန်းကြေး မှတ်တမ်းအသစ်</button>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">သင်တန်းကြေး ငွေပေးသွင်းမှု မှတ်တမ်း (${filtered.length} ခု)</h3>
                <p class="card-subtitle">စုစုပေါင်းရရှိငွေ: <strong>${fmtMMK(sumPaid)}</strong> • ရရန်ကျန်ငွေ: <strong style="color:var(--rose-600);">${fmtMMK(sumBal)}</strong></p>
              </div>
            </div>
            <div class="table-wrap">
              ${filtered.length ? `
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>နေ့စွဲ</th>
                      <th>ကျောင်းသားအမည်</th>
                      <th>အတန်း</th>
                      <th>ကာလ / အစီအစဉ်</th>
                      <th class="text-right">ကျသင့်ငွေ</th>
                      <th class="text-right">ပေးသွင်းငွေ</th>
                      <th class="text-right">ကျန်ငွေ</th>
                      <th class="text-center">အခြေအနေ</th>
                      <th class="text-right">လုပ်ဆောင်ချက်</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${filtered.map(p => {
                      const net = Math.max(0, (Number(p.amountDue) || 0) - (Number(p.discount) || 0));
                      const bal = Math.max(0, net - (Number(p.amountPaid) || 0));
                      const stCls = p.status === 'Paid' ? 'badge-green' : (p.status === 'Partial' ? 'badge-amber' : 'badge-rose');
                      return `
                        <tr>
                          <td>${esc(p.date || '-')}</td>
                          <td>
                            <strong>${esc(p.studentName)}</strong>
                            ${p.note ? `<div style="font-size:11.5px;color:var(--text-muted);">${esc(p.note)}</div>` : ''}
                          </td>
                          <td><span class="badge badge-blue">${esc(p.grade)}</span></td>
                          <td>${esc(p.period)} <small style="color:var(--text-muted);">(${esc(p.method || 'Cash')})</small></td>
                          <td class="text-right font-mono">${fmtNum(net)}</td>
                          <td class="text-right font-mono" style="font-weight:700;color:var(--emerald-600);">${fmtNum(p.amountPaid)}</td>
                          <td class="text-right font-mono" style="font-weight:700;color:${bal > 0 ? 'var(--rose-600)' : 'var(--text-muted)'};">${fmtNum(bal)}</td>
                          <td class="text-center"><span class="badge ${stCls}">${esc(p.status)}</span></td>
                          <td class="text-right" style="white-space:nowrap;">
                            <button class="btn btn-amber btn-xs" data-action="print-receipt" data-id="${esc(p.id)}">ပြေစာ</button>
                            <button class="btn btn-secondary btn-xs" data-action="edit-fee" data-id="${esc(p.id)}">ပြင်</button>
                            <button class="btn btn-danger btn-xs" data-action="delete-fee" data-id="${esc(p.id)}">ဖျက်</button>
                          </td>
                        </tr>`;
                    }).join('')}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colspan="4">စုစုပေါင်း (Total)</td>
                      <td class="text-right font-mono">${fmtNum(sumDue)}</td>
                      <td class="text-right font-mono">${fmtNum(sumPaid)}</td>
                      <td class="text-right font-mono">${fmtNum(sumBal)}</td>
                      <td colspan="2"></td>
                    </tr>
                  </tfoot>
                </table>` : '<div class="empty-state"><h4>ငွေပေးသွင်းမှု မှတ်တမ်း မရှိသေးပါ</h4></div>'}
            </div>
          </div>
        </div>
      `;
    }

    // Tab 3: Editable Fee Rate Cards (Mirroring School PDF)
    return `
      <div class="stack-16">
        ${tabs}
        <div class="filter-bar">
          <div>
            <h3 class="card-title">${esc(year)} ပညာသင်နှစ် ကျောင်းသား/သူ သင်တန်းကြေးနှုန်းထားများ</h3>
            <p class="card-subtitle">နှုန်းထားများကို လိုသလို ပြင်ဆင်နိုင်ပြီး သင်တန်းကြေး တွက်ချက်စက်တွင် အလိုအလျောက် ပြောင်းလဲအသုံးပြုပါမည်</p>
          </div>
          <button class="btn btn-primary btn-sm" data-action="open-rate-modal">+ အတန်းနှုန်းထား အသစ်ထည့်မည်</button>
        </div>

        <div class="rate-grid">
          ${rates.map(r => `
            <div class="rate-card" style="--rate-color:${esc(r.color || '#0d7a72')};">
              <div class="rate-card-head">
                <div>
                  <h3>${esc(r.grade)}</h3>
                  ${r.startDate ? `<small style="opacity:0.88;">စတင်သင်ကြားရက်: ${esc(r.startDate)}</small>` : ''}
                </div>
                <button class="btn btn-xs" style="background:rgba(255,255,255,0.22);color:#fff;" data-action="edit-rate" data-id="${esc(r.id)}">ပြင်ဆင်မည်</button>
              </div>
              <ul class="rate-list">
                <li><span>ဘာသာစုံ (All Subjects)</span><strong class="font-mono">${fmtMMK(r.allSubjects)} / လ</strong></li>
                <li><span>တစ်ဘာသာချင်း (Per Subject)</span><strong class="font-mono">${fmtMMK(r.perSubject)} / လ</strong></li>
                ${r.guideFee > 0 ? `<li><span>Guide (စာကျက်ဝိုင်း)</span><strong class="font-mono">${fmtMMK(r.guideFee)} / လ</strong></li>` : ''}
                ${r.polishFee > 0 ? `<li><span>Polish (တစ်ဘာသာ)</span><strong class="font-mono">${fmtMMK(r.polishFee)} / ဘာသာ</strong></li>` : ''}
                <li>
                  <span>အဆောင်ဈေးနှုန်း (${r.boardingMonths || 10} လ)</span>
                  <div class="text-right">
                    <strong class="font-mono">${fmtMMK(r.boardingPackage)}</strong>
                    <div style="font-size:11.5px;color:var(--text-muted);">(တစ်လ ${fmtMMK(r.boardingMonthly)} နှုန်း)</div>
                  </div>
                </li>
              </ul>
            </div>`).join('')}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     4. PAYROLL & EXPENSES VIEW (Teacher Salary by Grade + Financial Summary)
     ------------------------------------------------------------------------ */
  function renderPayroll() {
    const year = APT.store.getActiveYear();
    const allPayroll = APT.store.getPayroll(year);
    const payments = APT.store.getFeePayments(year);

    const months = Array.from(new Set(allPayroll.map(p => p.month).filter(Boolean)));
    const filtered = allPayroll.filter(p => {
      if (ui.payrollMonth !== 'ALL' && p.month !== ui.payrollMonth) return false;
      if (ui.payrollCategory !== 'ALL' && p.category !== ui.payrollCategory) return false;
      return true;
    });

    const sumG9 = filtered.reduce((s, p) => s + (Number(p.g9) || 0), 0);
    const sumG10 = filtered.reduce((s, p) => s + (Number(p.g10) || 0), 0);
    const sumG11 = filtered.reduce((s, p) => s + (Number(p.g11) || 0), 0);
    const sumG12 = filtered.reduce((s, p) => s + (Number(p.g12) || 0), 0);
    const sumOther = filtered.reduce((s, p) => s + (Number(p.other) || 0), 0);
    const sumTotal = filtered.reduce((s, p) => s + APT.store.calcPayrollTotal(p), 0);

    const teacherTotal = filtered.filter(p => p.category === 'Teacher').reduce((s, p) => s + APT.store.calcPayrollTotal(p), 0);
    const staffExpTotal = filtered.filter(p => p.category !== 'Teacher').reduce((s, p) => s + APT.store.calcPayrollTotal(p), 0);
    const totalIncome = payments.reduce((s, p) => s + (Number(p.amountPaid) || 0), 0);
    const netProfit = totalIncome - sumTotal;

    return `
      <div class="stack-20">
        <!-- Financial Comparison Row (Matching Excel ဝင်ငွေ / ထွက်ငွေ / ကျန်ငွေ) -->
        <div class="kpi-grid">
          <div class="kpi-card" style="--kpi-accent:#0d7a72;--kpi-bg:#e0f5f3;">
            <div class="kpi-label">စုစုပေါင်း ဝင်ငွေ (Fee Income)</div>
            <div class="kpi-value font-mono" style="font-size:20px;">${fmtMMK(totalIncome)}</div>
            <div class="kpi-meta">${esc(year)} ပညာသင်နှစ်</div>
          </div>
          <div class="kpi-card" style="--kpi-accent:#1d64b8;--kpi-bg:#e6f0fc;">
            <div class="kpi-label">ဆရာ/ဆရာမ လစာစုစုပေါင်း</div>
            <div class="kpi-value font-mono" style="font-size:20px;">${fmtMMK(teacherTotal)}</div>
            <div class="kpi-meta">အတန်းအလိုက် တွက်ချက်မှု</div>
          </div>
          <div class="kpi-card" style="--kpi-accent:#c88612;--kpi-bg:#fef5e0;">
            <div class="kpi-label">ဝန်ထမ်းနှင့် အခြားအသုံးစရိတ်</div>
            <div class="kpi-value font-mono" style="font-size:20px;">${fmtMMK(staffExpTotal)}</div>
            <div class="kpi-meta">စုစုပေါင်း ထွက်ငွေ: ${fmtMMK(sumTotal)}</div>
          </div>
          <div class="kpi-card" style="--kpi-accent:${netProfit >= 0 ? '#15803d' : '#c81e3a'};--kpi-bg:${netProfit >= 0 ? '#dcfce7' : '#ffe4e8'};">
            <div class="kpi-label">အသားတင် ကျန်ငွေ (Net Balance)</div>
            <div class="kpi-value font-mono" style="font-size:20px;color:${netProfit >= 0 ? 'var(--emerald-600)' : 'var(--rose-600)'};">${fmtMMK(netProfit)}</div>
            <div class="kpi-meta">ဝင်ငွေ − ထွက်ငွေ</div>
          </div>
        </div>

        <div class="filter-bar">
          <div class="filter-group">
            <select class="select" id="payrollMonthFilter">
              <option value="ALL">လအားလုံး (${months.length})</option>
              ${months.map(m => `<option value="${esc(m)}" ${ui.payrollMonth === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}
            </select>
            <select class="select" id="payrollCategoryFilter">
              <option value="ALL">အမျိုးအစားအားလုံး</option>
              <option value="Teacher" ${ui.payrollCategory === 'Teacher' ? 'selected' : ''}>ဆရာ/ဆရာမ လစာ (Teacher)</option>
              <option value="Staff" ${ui.payrollCategory === 'Staff' ? 'selected' : ''}>ဝန်ထမ်းလစာ (Staff)</option>
              <option value="Expense" ${ui.payrollCategory === 'Expense' ? 'selected' : ''}>အခြားအသုံးစရိတ် (Expense)</option>
            </select>
          </div>
          <div class="filter-group">
            <button class="btn btn-secondary btn-sm" data-action="export-payroll-csv">Excel (CSV) ထုတ်မည်</button>
            <button class="btn btn-primary btn-sm" data-action="open-payroll-modal">+ လစာ / အသုံးစရိတ် ထည့်မည်</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">လစာပေးခြင်းနှင့် ငွေထွက်စာရင်း (Payroll & Teacher Salary Sheet)</h3>
              <p class="card-subtitle">အတန်းအလိုက် (Grade 9–12) ဆရာလစာများနှင့် ဝန်ထမ်း/လည်ပတ်စရိတ်များ</p>
            </div>
          </div>
          <div class="table-wrap">
            ${filtered.length ? `
              <table class="data-table">
                <thead>
                  <tr>
                    <th>စဉ်</th>
                    <th>အမည် / အမျိုးအစား</th>
                    <th>ဘာသာရပ် / တာဝန်</th>
                    <th>လ</th>
                    <th class="text-right">Gr 9</th>
                    <th class="text-right">Gr 10</th>
                    <th class="text-right">Gr 11</th>
                    <th class="text-right">Gr 12</th>
                    <th class="text-right">အခြား/Bonus</th>
                    <th class="text-right">စုစုပေါင်း (MMK)</th>
                    <th class="text-center">အခြေအနေ</th>
                    <th class="text-right">လုပ်ဆောင်ချက်</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map((p, idx) => {
                    const tot = APT.store.calcPayrollTotal(p);
                    const catBadge = p.category === 'Teacher' ? 'badge-blue' : (p.category === 'Staff' ? 'badge-teal' : 'badge-amber');
                    return `
                      <tr>
                        <td>${idx + 1}</td>
                        <td>
                          <strong>${esc(p.name)}</strong>
                          <div><span class="badge ${catBadge}">${esc(p.category)}</span></div>
                        </td>
                        <td>
                          <div>${esc(p.subject || '-')}</div>
                          ${p.qualification ? `<small style="color:var(--text-muted);">${esc(p.qualification)}</small>` : ''}
                        </td>
                        <td>${esc(p.month || '-')}</td>
                        <td class="text-right font-mono">${p.g9 ? fmtNum(p.g9) : '-'}</td>
                        <td class="text-right font-mono">${p.g10 ? fmtNum(p.g10) : '-'}</td>
                        <td class="text-right font-mono">${p.g11 ? fmtNum(p.g11) : '-'}</td>
                        <td class="text-right font-mono">${p.g12 ? fmtNum(p.g12) : '-'}</td>
                        <td class="text-right font-mono">${p.other ? fmtNum(p.other) : '-'}</td>
                        <td class="text-right font-mono" style="font-weight:800;color:var(--navy-900);">${fmtNum(tot)}</td>
                        <td class="text-center">
                          <button class="badge ${p.status === 'Paid' ? 'badge-green' : 'badge-rose'}" style="border:none;cursor:pointer;" data-action="toggle-payroll-status" data-id="${esc(p.id)}" title="နှိပ်၍ အခြေအနေပြောင်းမည်">
                            ${p.status === 'Paid' ? 'ပေးပြီး' : 'မပေးရသေး'}
                          </button>
                        </td>
                        <td class="text-right" style="white-space:nowrap;">
                          <button class="btn btn-amber btn-xs" data-action="print-payslip" data-id="${esc(p.id)}">Slip</button>
                          <button class="btn btn-secondary btn-xs" data-action="edit-payroll" data-id="${esc(p.id)}">ပြင်</button>
                          <button class="btn btn-danger btn-xs" data-action="delete-payroll" data-id="${esc(p.id)}">ဖျက်</button>
                        </td>
                      </tr>`;
                  }).join('')}
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="4">စုစုပေါင်း (Total)</td>
                    <td class="text-right font-mono">${fmtNum(sumG9)}</td>
                    <td class="text-right font-mono">${fmtNum(sumG10)}</td>
                    <td class="text-right font-mono">${fmtNum(sumG11)}</td>
                    <td class="text-right font-mono">${fmtNum(sumG12)}</td>
                    <td class="text-right font-mono">${fmtNum(sumOther)}</td>
                    <td class="text-right font-mono">${fmtNum(sumTotal)}</td>
                    <td colspan="2"></td>
                  </tr>
                </tfoot>
              </table>` : '<div class="empty-state"><h4>လစာစာရင်း မရှိသေးပါ</h4></div>'}
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     5. EXAM MARKS & GRADEBOOK VIEW
     ------------------------------------------------------------------------ */
  function renderMarks() {
    const st = APT.store.getState();
    const year = APT.store.getActiveYear();
    const allStudents = APT.store.getStudents(year);
    const allExams = APT.store.getExams(year);

    const tabs = `
      <div class="tabs-bar">
        <button class="tab-btn ${ui.marksTab === 'matrix' ? 'active' : ''}" data-action="set-marks-tab" data-tab="matrix">စာမေးပွဲနှင့် အခန်းလိုက် အမှတ်ဇယား (Gradebook)</button>
        <button class="tab-btn ${ui.marksTab === 'reportCard' ? 'active' : ''}" data-action="set-marks-tab" data-tab="reportCard">ကျောင်းသားတစ်ဦးချင်း အမှတ်စာရင်း (Report Card)</button>
      </div>`;

    if (ui.marksTab === 'matrix') {
      const gradeStudents = allStudents.filter(s => s.grade === ui.marksGrade);
      const gradeExams = allExams.filter(e => e.grade === ui.marksGrade);

      // Compute average & rank for each student in this grade
      const rows = gradeStudents.map(s => {
        let sumPct = 0, count = 0;
        gradeExams.forEach(ex => {
          const v = ex.scores ? ex.scores[s.id] : undefined;
          if (v !== undefined && v !== null && v !== '') {
            sumPct += (Number(v) / (Number(ex.maxMark) || 100)) * 100;
            count++;
          }
        });
        return { student: s, avg: count ? Math.round(sumPct / count) : null, count };
      });
      const rankedAvgs = rows.filter(r => r.avg !== null).map(r => r.avg).sort((a, b) => b - a);

      return `
        <div class="stack-16">
          ${tabs}
          <div class="filter-bar">
            <div class="filter-group">
              <select class="select" id="marksGradeFilter">
                ${st.grades.map(g => `<option value="${esc(g)}" ${ui.marksGrade === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
              </select>
              <span style="font-size:12.5px;color:var(--text-muted);">ဇယားအတွင်း အမှတ်များကို တိုက်ရိုက်ရိုက်ထည့်၍ သိမ်းဆည်းနိုင်ပါသည်</span>
            </div>
            <div class="filter-group">
              <button class="btn btn-secondary btn-sm" data-action="export-marks-csv">Excel (CSV) ထုတ်မည်</button>
              <button class="btn btn-primary btn-sm" data-action="open-exam-modal">+ စာမေးပွဲ / Chapter Test အသစ်</button>
            </div>
          </div>

          <!-- Chapter / Test Legend Cards -->
          ${gradeExams.length ? `
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              ${gradeExams.map(ex => `
                <div style="background:#fff;border:1px solid var(--border-color);border-radius:10px;padding:8px 12px;display:flex;align-items:center;gap:10px;box-shadow:var(--shadow-xs);">
                  <div>
                    <strong style="color:var(--navy-900);">${esc(ex.code)}</strong>
                    <span class="badge badge-teal" style="margin-left:4px;">${esc(ex.subject)}</span>
                    <div style="font-size:11.5px;color:var(--text-muted);">${esc(ex.chapter || 'Test')} • Max: ${ex.maxMark} (${esc(ex.date || '')})</div>
                  </div>
                  <button class="btn btn-secondary btn-xs" data-action="edit-exam" data-id="${esc(ex.id)}" title="ပြင်">✎</button>
                  <button class="btn btn-danger btn-xs" data-action="delete-exam" data-id="${esc(ex.id)}" title="ဖျက်">×</button>
                </div>`).join('')}
            </div>` : ''}

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${esc(ui.marksGrade)} အမှတ်စာရင်းဇယား (${gradeStudents.length} ဦး • Test ${gradeExams.length} ခု)</h3>
                <p class="card-subtitle">ဂုဏ်ထူး: ≥${st.settings.distinctionMark}% • အောင်မှတ်: ≥${st.settings.passMark}%</p>
              </div>
            </div>
            <div class="table-wrap">
              ${gradeStudents.length ? `
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>စဉ်</th>
                      <th>ကျောင်းသားအမည်</th>
                      ${gradeExams.map(ex => `<th class="text-center">${esc(ex.code)}<br><small style="font-weight:500;color:var(--text-muted);">${esc(ex.chapter || '')}</small></th>`).join('')}
                      <th class="text-center">ပျမ်းမျှ %</th>
                      <th class="text-center">အဆင့်</th>
                      <th class="text-right">Report</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rows.map((r, idx) => {
                      const rank = r.avg !== null ? rankedAvgs.indexOf(r.avg) + 1 : '-';
                      const badge = r.avg !== null ? APT.store.getGradeBadge(r.avg) : null;
                      return `
                        <tr>
                          <td>${idx + 1}</td>
                          <td><strong>${esc(r.student.name)}</strong></td>
                          ${gradeExams.map(ex => {
                            const val = ex.scores && ex.scores[r.student.id] !== undefined ? ex.scores[r.student.id] : '';
                            return `
                              <td class="text-center">
                                <input type="number" min="0" max="${ex.maxMark || 100}" class="inline-score-input"
                                  data-action="inline-score" data-exam-id="${esc(ex.id)}" data-student-id="${esc(r.student.id)}"
                                  value="${val}" placeholder="-" />
                              </td>`;
                          }).join('')}
                          <td class="text-center">
                            ${badge ? `<span class="score-cell ${badge.cls}">${r.avg}%</span>` : '<span style="color:var(--text-muted);">-</span>'}
                          </td>
                          <td class="text-center"><strong>${rank !== '-' ? '#' + rank : '-'}</strong></td>
                          <td class="text-right">
                            <button class="btn btn-amber btn-xs" data-action="open-report-card" data-id="${esc(r.student.id)}">ကတ်ကြည့်</button>
                          </td>
                        </tr>`;
                    }).join('')}
                  </tbody>
                </table>` : '<div class="empty-state"><h4>ဤအတန်းတွင် ကျောင်းသားမရှိသေးပါ</h4></div>'}
            </div>
          </div>
        </div>
      `;
    }

    // Tab 2: Individual Student Report Card
    if (!ui.reportStudentId && allStudents.length) {
      ui.reportStudentId = allStudents[0].id;
    }
    const student = allStudents.find(s => s.id === ui.reportStudentId);
    const history = student ? APT.store.getStudentExamHistory(student.id, year) : [];
    const avgPct = history.length ? Math.round(history.reduce((s, h) => s + h.pct, 0) / history.length) : 0;
    const gradeInfo = history.length ? APT.store.getGradeBadge(avgPct) : null;

    return `
      <div class="stack-16">
        ${tabs}
        <div class="filter-bar">
          <div class="filter-group">
            <select class="select" id="reportStudentSelect" style="min-width:260px;">
              ${allStudents.map(s => `<option value="${esc(s.id)}" ${ui.reportStudentId === s.id ? 'selected' : ''}>${esc(s.name)} (${esc(s.grade)})</option>`).join('')}
            </select>
          </div>
          ${student ? `<button class="btn btn-primary btn-sm" data-action="print-report-card" data-id="${esc(student.id)}">အမှတ်စာရင်း Print ထုတ်မည်</button>` : ''}
        </div>

        ${student ? `
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${esc(student.name)} — အမှတ်စာရင်းကတ် (Report Card)</h3>
                <p class="card-subtitle">${esc(student.id)} • ${esc(student.grade)} • ${esc(year)} ပညာသင်နှစ်</p>
              </div>
              ${gradeInfo ? `<span class="score-cell ${gradeInfo.cls}" style="font-size:14px;padding:6px 14px;">ပျမ်းမျှ ${avgPct}% — ${esc(gradeInfo.letter)}</span>` : ''}
            </div>
            <div class="card-body">
              ${history.length ? `
                <table class="data-table">
                  <thead>
                    <tr><th>နေ့စွဲ</th><th>Test / Exam</th><th>ဘာသာရပ်</th><th>ဖြေဆိုသည့် သင်ခန်းစာ</th><th class="text-center">ရမှတ်</th><th class="text-center">ရာခိုင်နှုန်း</th><th class="text-center">အဆင့်</th></tr>
                  </thead>
                  <tbody>
                    ${history.map(h => {
                      const gb = APT.store.getGradeBadge(h.pct);
                      return `
                        <tr>
                          <td>${esc(h.date || '-')}</td>
                          <td><strong>${esc(h.code)}</strong></td>
                          <td><span class="badge badge-blue">${esc(h.subject)}</span></td>
                          <td>${esc(h.chapter || '-')}</td>
                          <td class="text-center font-mono"><strong>${h.score}</strong> / ${h.maxMark}</td>
                          <td class="text-center font-mono">${h.pct}%</td>
                          <td class="text-center"><span class="score-cell ${gb.cls}">${esc(gb.letter)}</span></td>
                        </tr>`;
                    }).join('')}
                  </tbody>
                </table>` : '<div class="empty-state"><h4>ဤကျောင်းသားအတွက် စာမေးပွဲအမှတ် မရှိသေးပါ</h4></div>'}
            </div>
          </div>` : '<div class="empty-state"><h4>ကျောင်းသား မရှိသေးပါ</h4></div>'}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     6. STUDENT PROGRESS TRACKING VIEW
     ------------------------------------------------------------------------ */
  function renderProgress() {
    const st = APT.store.getState();
    const year = APT.store.getActiveYear();
    const allStudents = APT.store.getStudents(year);
    const logs = APT.store.getProgressLogs(year);

    const filteredStudents = ui.progressGrade === 'ALL'
      ? allStudents
      : allStudents.filter(s => s.grade === ui.progressGrade);

    if (!filteredStudents.some(s => s.id === ui.progressStudentId)) {
      ui.progressStudentId = filteredStudents.length ? filteredStudents[0].id : '';
    }

    const student = filteredStudents.find(s => s.id === ui.progressStudentId);
    const history = student ? APT.store.getStudentExamHistory(student.id, year) : [];
    const studentLogs = student ? logs.filter(l => l.studentId === student.id) : [];

    // Trend calculation (latest vs first test)
    let trendDiff = null;
    if (history.length >= 2) {
      trendDiff = history[history.length - 1].pct - history[0].pct;
    }

    // Subject averages for this student
    const subjMap = {};
    history.forEach(h => {
      if (!subjMap[h.subject]) subjMap[h.subject] = { sum: 0, count: 0 };
      subjMap[h.subject].sum += h.pct;
      subjMap[h.subject].count++;
    });
    const subjSummary = Object.keys(subjMap).map(k => ({
      subject: k,
      avg: Math.round(subjMap[k].sum / subjMap[k].count),
      count: subjMap[k].count
    }));

    return `
      <div class="stack-20">
        <div class="filter-bar">
          <div class="filter-group">
            <select class="select" id="progressGradeFilter">
              <option value="ALL">အတန်းအားလုံး</option>
              ${st.grades.map(g => `<option value="${esc(g)}" ${ui.progressGrade === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
            </select>
            <select class="select" id="progressStudentSelect" style="min-width:250px;">
              ${filteredStudents.map(s => `<option value="${esc(s.id)}" ${ui.progressStudentId === s.id ? 'selected' : ''}>${esc(s.name)} (${esc(s.grade)})</option>`).join('')}
            </select>
          </div>
          <div class="filter-group">
            <button class="btn btn-primary btn-sm" data-action="open-progress-modal" data-student-id="${esc(ui.progressStudentId)}">+ တိုးတက်မှု မှတ်ချက်အသစ် ထည့်မည်</button>
          </div>
        </div>

        ${student ? `
          <div class="grid-asym">
            <!-- Score Progression Line Chart -->
            <div class="card">
              <div class="card-header">
                <div>
                  <h3 class="card-title">${esc(student.name)} — စာမေးပွဲ တိုးတက်မှု ဂရပ် (Score Trend)</h3>
                  <p class="card-subtitle">${esc(student.grade)} • စုစုပေါင်းဖြေဆိုမှု: ${history.length} ခု</p>
                </div>
                ${trendDiff !== null ? `
                  <span class="badge ${trendDiff >= 0 ? 'badge-green' : 'badge-rose'}" style="font-size:12.5px;padding:5px 11px;">
                    ${trendDiff >= 0 ? '▲ +' + trendDiff + '% တိုးတက်' : '▼ ' + trendDiff + '% ကျဆင်း'}
                  </span>` : ''}
              </div>
              <div class="card-body chart-container">
                ${APT.charts.renderLineChart(
                  history.map(h => ({ label: h.code, value: h.pct })),
                  { height: 240, maxVal: 100, passMark: st.settings.passMark || 40 }
                )}
              </div>
            </div>

            <!-- Subject Strength Breakdown -->
            <div class="card">
              <div class="card-header">
                <div>
                  <h3 class="card-title">ဘာသာရပ်အလိုက် အားသာ/အားနည်းချက်</h3>
                  <p class="card-subtitle">ပျမ်းမျှရမှတ် နှိုင်းယှဉ်ချက်</p>
                </div>
              </div>
              <div class="card-body">
                ${subjSummary.length ? `
                  <div class="stack-16" style="gap:12px;">
                    ${subjSummary.map(item => `
                      <div>
                        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
                          <strong>${esc(item.subject)} <small style="color:var(--text-muted);">(${item.count} ခု)</small></strong>
                          <strong class="font-mono" style="color:${item.avg >= 80 ? 'var(--emerald-600)' : (item.avg < (st.settings.passMark || 40) ? 'var(--rose-600)' : 'var(--navy-900)')}">${item.avg}%</strong>
                        </div>
                        <div class="progress-track">
                          <div class="progress-fill" style="width:${item.avg}%;background:${item.avg >= 80 ? '#15803d' : (item.avg < (st.settings.passMark || 40) ? '#c81e3a' : '')};"></div>
                        </div>
                      </div>`).join('')}
                  </div>` : '<div class="empty-state"><p>ဘာသာရပ်အမှတ် မရှိသေးပါ။</p></div>'}

                <div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border-color);display:flex;justify-content:space-between;font-size:13px;">
                  <span>ခွင့်မဲ့ပျက်ကွက်ရက်:</span>
                  <strong class="badge ${(student.absences || 0) >= 8 ? 'badge-rose' : 'badge-teal'}">${student.absences || 0} / ${st.settings.maxAbsenceWarning || 10} ရက်</strong>
                </div>
              </div>
            </div>
          </div>

          <!-- Progress Observations & Remarks -->
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">ဆရာ/ဆရာမ၏ တိုးတက်မှု မှတ်ချက်များ (Progress Remarks)</h3>
                <p class="card-subtitle">ကျောင်းသားတစ်ဦးချင်းစီ၏ စာကြိုးစားမှု၊ စည်းကမ်းနှင့် မိဘထံ အကြံပြုချက်များ</p>
              </div>
            </div>
            <div class="card-body">
              ${studentLogs.length ? `
                <div class="stack-16">
                  ${studentLogs.map(log => {
                    const stBadge = log.status === 'Excellent' ? 'badge-green' : (log.status === 'Improving' ? 'badge-blue' : (log.status === 'Needs Attention' ? 'badge-rose' : 'badge-amber'));
                    return `
                      <div style="border:1px solid var(--border-color);border-radius:12px;padding:14px 16px;background:var(--bg-subtle);">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
                          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                            <strong>${esc(log.date)}</strong>
                            <span class="badge ${stBadge}">${esc(log.status)}</span>
                            <span class="badge badge-gray">တက်ရောက်မှု: ${log.attendancePct}%</span>
                            <span class="badge badge-gray">အိမ်စာ: ${log.homeworkScore}/5</span>
                            <span class="badge badge-gray">စည်းကမ်း: ${esc(log.discipline)}</span>
                          </div>
                          <div style="display:flex;gap:6px;">
                            <button class="btn btn-secondary btn-xs" data-action="edit-progress" data-id="${esc(log.id)}">ပြင်</button>
                            <button class="btn btn-danger btn-xs" data-action="delete-progress" data-id="${esc(log.id)}">ဖျက်</button>
                          </div>
                        </div>
                        <p style="margin-bottom:6px;"><strong>မှတ်ချက်:</strong> ${esc(log.remark)}</p>
                        ${log.actionPlan ? `<p style="font-size:13px;color:var(--teal-600);"><strong>ဆက်လက်လုပ်ဆောင်ရန်:</strong> ${esc(log.actionPlan)}</p>` : ''}
                      </div>`;
                  }).join('')}
                </div>` : '<div class="empty-state"><h4>တိုးတက်မှု မှတ်ချက် မရှိသေးပါ</h4><p>အပေါ်ရှိ ခလုတ်မှတစ်ဆင့် မှတ်ချက်အသစ် ထည့်သွင်းနိုင်ပါသည်။</p></div>'}
            </div>
          </div>` : '<div class="empty-state"><h4>ကျောင်းသား မရှိသေးပါ</h4></div>'}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     7. CLASS TIMETABLE VIEW (Editable weekly schedules)
     ------------------------------------------------------------------------ */
  function renderTimetable() {
    const year = APT.store.getActiveYear();
    const tts = APT.store.getTimetables(year);
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayMm = { Monday: 'တနင်္လာ', Tuesday: 'အင်္ဂါ', Wednesday: 'ဗုဒ္ဓဟူး', Thursday: 'ကြာသပတေး', Friday: 'သောကြာ', Saturday: 'စနေ', Sunday: 'တနင်္ဂနွေ' };

    if (!tts.some(t => t.grade === ui.timetableGrade) && tts.length) {
      ui.timetableGrade = tts[0].grade;
    }
    const activeTT = tts.find(t => t.grade === ui.timetableGrade);

    return `
      <div class="stack-16">
        <div class="filter-bar">
          <div class="filter-group">
            ${tts.map(t => `<button class="btn btn-sm ${t.grade === ui.timetableGrade ? 'btn-primary' : 'btn-secondary'}" data-action="select-tt" data-grade="${esc(t.grade)}">${esc(t.grade)}</button>`).join('')}
          </div>
          <div class="filter-group">
            <button class="btn btn-primary btn-sm" data-action="open-tt-modal">+ အချိန်ဇယား အသစ်/ပြင်ဆင်မည်</button>
          </div>
        </div>

        ${activeTT ? `
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${esc(activeTT.title)}</h3>
                <p class="card-subtitle">${esc(year)} ပညာသင်နှစ် — အချိန်ဇယားများကို လိုသလို ပြင်ဆင်နိုင်ပါသည်</p>
              </div>
              <button class="btn btn-secondary btn-sm" data-action="edit-tt" data-id="${esc(activeTT.id)}">ဤအချိန်ဇယား ပြင်မည်</button>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th style="width:150px;">နေ့ရက် (Day)</th><th>သင်ကြားမည့် အချိန်နှင့် ဘာသာရပ်များ</th></tr>
                </thead>
                <tbody>
                  ${days.map(d => {
                    const slots = (activeTT.days && activeTT.days[d]) || [];
                    return `
                      <tr>
                        <td><strong>${esc(dayMm[d])}</strong><div style="font-size:11.5px;color:var(--text-muted);">${d}</div></td>
                        <td>
                          <div style="display:flex;gap:10px;flex-wrap:wrap;">
                            ${slots.length ? slots.map(sl => `
                              <div class="tt-cell">
                                <span class="tt-time">${esc(sl.time)}</span>
                                <span class="tt-subject">${esc(sl.subject)}</span>
                              </div>`).join('') : '<span style="color:var(--text-muted);">-</span>'}
                          </div>
                        </td>
                      </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>` : '<div class="empty-state"><h4>အချိန်ဇယား မရှိသေးပါ</h4></div>'}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     8. SETTINGS & CUSTOMIZATION VIEW
     ------------------------------------------------------------------------ */
  function renderSettings() {
    const st = APT.store.getState();
    const s = st.settings;

    return `
      <div class="stack-20">
        <!-- Center Identity & Rules -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">သင်တန်းကျောင်း အချက်အလက်များ ပြင်ဆင်ရန် (Center Profile)</h3>
              <p class="card-subtitle">ပြင်ဆင်လိုက်သည်နှင့် Website တစ်ခုလုံးနှင့် Print ပြေစာ/လျှောက်လွှာများတွင် အလိုအလျောက် ပြောင်းလဲပါမည်</p>
            </div>
          </div>
          <div class="card-body">
            <form id="settingsForm" class="form-grid">
              <div class="form-field">
                <label>သင်တန်းအမည် (English)</label>
                <input type="text" class="input" name="centerNameEn" value="${esc(s.centerNameEn)}" required />
              </div>
              <div class="form-field">
                <label>သင်တန်းအမည် (မြန်မာ)</label>
                <input type="text" class="input" name="centerNameMm" value="${esc(s.centerNameMm)}" required />
              </div>
              <div class="form-field">
                <label>တည်ထောင်သူ / ကျောင်းအုပ်</label>
                <input type="text" class="input" name="founder" value="${esc(s.founder)}" />
              </div>
              <div class="form-field">
                <label>ဆက်သွယ်ရန် ဖုန်းနံပါတ်များ</label>
                <input type="text" class="input" name="phones" value="${esc(s.phones)}" />
              </div>
              <div class="form-field full">
                <label>သင်တန်းတည်နေရာ လိပ်စာ</label>
                <input type="text" class="input" name="address" value="${esc(s.address)}" />
              </div>
              <div class="form-field">
                <label>အောင်မှတ် (Pass Mark %)</label>
                <input type="number" class="input" name="passMark" value="${s.passMark}" min="1" max="100" />
              </div>
              <div class="form-field">
                <label>ဂုဏ်ထူးမှတ် (Distinction %)</label>
                <input type="number" class="input" name="distinctionMark" value="${s.distinctionMark}" min="1" max="100" />
              </div>
              <div class="form-field full">
                <label>Day ကျောင်းသား သင်တန်းကြေး ပေးသွင်းမှု စည်းကမ်း</label>
                <input type="text" class="input" name="dayInstallmentNote" value="${esc(s.dayInstallmentNote)}" />
              </div>
              <div class="form-field full">
                <label>အဆောင် ကျောင်းသား သင်တန်းကြေး ပေးသွင်းမှု စည်းကမ်း</label>
                <input type="text" class="input" name="boardingInstallmentNote" value="${esc(s.boardingInstallmentNote)}" />
              </div>
              <div class="form-field full">
                <label>စည်းကမ်းချက်များ (တစ်ကြောင်းလျှင် စည်းကမ်းတစ်ချက် ရေးပါ)</label>
                <textarea class="textarea" name="rules" rows="6">${esc((s.rules || []).join('\n'))}</textarea>
              </div>
              <div class="form-field full" style="align-items:flex-end;">
                <button type="submit" class="btn btn-primary">ပြင်ဆင်ချက်များ သိမ်းဆည်းမည်</button>
              </div>
            </form>
          </div>
        </div>

        <!-- Academic Years & Grades/Subjects Management -->
        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">ပညာသင်နှစ်များ စီမံခန့်ခွဲရန်</h3>
                <p class="card-subtitle">ပညာသင်နှစ်အသစ် ထည့်ခြင်းနှင့် ပြောင်းလဲခြင်း</p>
              </div>
              <button class="btn btn-primary btn-xs" data-action="open-year-modal">+ နှစ်သစ်ထည့်</button>
            </div>
            <div class="card-body" style="padding:0;">
              <table class="data-table">
                <thead><tr><th>ပညာသင်နှစ်</th><th>ကျောင်းသား</th><th class="text-right">လုပ်ဆောင်ချက်</th></tr></thead>
                <tbody>
                  ${st.academicYears.map(y => {
                    const cnt = st.students.filter(stu => stu.year === y.id).length;
                    const isActive = y.id === st.activeYear;
                    return `
                      <tr>
                        <td><strong>${esc(y.label)}</strong> ${isActive ? '<span class="badge badge-green">Active</span>' : ''}</td>
                        <td>${cnt} ဦး</td>
                        <td class="text-right">
                          ${!isActive ? `<button class="btn btn-secondary btn-xs" data-action="switch-year" data-year="${esc(y.id)}">ရွေးမည်</button>` : ''}
                          ${st.academicYears.length > 1 ? `<button class="btn btn-danger btn-xs" data-action="delete-year" data-year="${esc(y.id)}">ဖျက်</button>` : ''}
                        </td>
                      </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">အတန်းများနှင့် ဘာသာရပ်များ</h3>
                <p class="card-subtitle">လိုသလို အတန်းနှင့် ဘာသာရပ် ထပ်တိုး/ဖျက်နိုင်ပါသည်</p>
              </div>
            </div>
            <div class="card-body stack-16">
              <div>
                <label style="font-size:12.5px;font-weight:700;color:var(--text-secondary);display:block;margin-bottom:8px;">အတန်းများ (Grades)</label>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
                  ${st.grades.map(g => `
                    <span class="badge badge-blue" style="padding:5px 10px;">
                      ${esc(g)}
                      <button type="button" style="border:none;background:none;color:inherit;font-weight:800;margin-left:4px;" data-action="remove-grade" data-grade="${esc(g)}">×</button>
                    </span>`).join('')}
                </div>
                <div style="display:flex;gap:8px;">
                  <input type="text" class="input" id="newGradeInput" placeholder="အတန်းအသစ် (ဥပမာ - Grade 8)" style="flex:1;" />
                  <button class="btn btn-secondary btn-sm" data-action="add-grade">+ ထည့်</button>
                </div>
              </div>

              <div style="border-top:1px solid var(--border-color);padding-top:14px;">
                <label style="font-size:12.5px;font-weight:700;color:var(--text-secondary);display:block;margin-bottom:8px;">ဘာသာရပ်များ (Subjects)</label>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
                  ${st.subjects.map(sub => `
                    <span class="badge badge-teal" style="padding:5px 10px;">
                      ${esc(sub.code)} (${esc(sub.nameMm)})
                      <button type="button" style="border:none;background:none;color:inherit;font-weight:800;margin-left:4px;" data-action="remove-subject" data-code="${esc(sub.code)}">×</button>
                    </span>`).join('')}
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <input type="text" class="input" id="newSubCodeInput" placeholder="အတိုကောက် (ဥပမာ - Geo)" style="width:140px;" />
                  <input type="text" class="input" id="newSubNameInput" placeholder="မြန်မာအမည် (ဥပမာ - ပထဝီ)" style="flex:1;" />
                  <button class="btn btn-secondary btn-sm" data-action="add-subject">+ ထည့်</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Admin Security (Passcode Change) -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Admin Passcode လုံခြုံရေး (Password ပြောင်းရန်)</h3>
              <p class="card-subtitle">ဝင်ရောက်သည့် Passcode ကို မိမိစိတ်ကြိုက် ပြောင်းလဲသတ်မှတ်နိုင်ပါသည်</p>
            </div>
          </div>
          <div class="card-body">
            <form id="passcodeForm" class="form-grid" style="align-items:end;">
              <div class="form-field">
                <label>Passcode အသစ် (အနည်းဆုံး ၄ လုံး)</label>
                <input type="password" class="input" name="newPass" placeholder="Passcode အသစ်ရိုက်ပါ..." required minlength="4" />
              </div>
              <div class="form-field">
                <label>Passcode အသစ် ထပ်မံအတည်ပြုပါ</label>
                <input type="password" class="input" name="confirmPass" placeholder="ထပ်မံရိုက်ပါ..." required minlength="4" />
              </div>
              <div class="form-field full" style="align-items:flex-end;">
                <button type="submit" class="btn btn-primary">Passcode ပြောင်းလဲမည်</button>
              </div>
            </form>
          </div>
        </div>

        <!-- Backup, Restore & Reset -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">ဒေတာ Backup သိမ်းဆည်းခြင်းနှင့် ပြန်လည်ထည့်သွင်းခြင်း (Backup & Restore)</h3>
              <p class="card-subtitle">အချက်အလက်အားလုံးကို ကွန်ပျူတာတွင် ဖိုင်အဖြစ် သိမ်းဆည်းထားနိုင်ပြီး အခြားကွန်ပျူတာသို့ လွယ်ကူစွာ ပြောင်းရွှေ့နိုင်ပါသည်</p>
            </div>
          </div>
          <div class="card-body" style="display:flex;gap:12px;flex-wrap:wrap;">
            <button class="btn btn-primary" data-action="backup-json">Backup ဖိုင် (JSON) သိမ်းမည်</button>
            <button class="btn btn-secondary" data-action="restore-json">Backup ဖိုင် ပြန်ထည့်မည် (Import)</button>
            <button class="btn btn-amber" data-action="reset-default">မူလ 2026-2027 စာရင်းသို့ ပြန်ထားမည်</button>
            <button class="btn btn-danger" data-action="clear-year-data">လက်ရှိနှစ် စာရင်းအားလုံး ရှင်းမည်</button>
          </div>
        </div>
      </div>
    `;
  }

  APT.ui = ui;
  APT.views = {
    dashboard: { title: 'ပင်မစာမျက်နှာ (Dashboard)', render: renderDashboard },
    students: { title: 'ကျောင်းသား/သူ ကိုယ်ရေးအချက်အလက်များ', render: renderStudents },
    fees: { title: 'သင်တန်းကြေး တွက်ချက်စနစ်နှင့် ငွေစာရင်း', render: renderFees },
    payroll: { title: 'လစာပေးခြင်းနှင့် အသုံးစရိတ်စာရင်း', render: renderPayroll },
    marks: { title: 'အမှတ်စာရင်း မှတ်သားရန် (Gradebook)', render: renderMarks },
    progress: { title: 'ကျောင်းသား တိုးတက်မှု အခြေအနေများ', render: renderProgress },
    timetable: { title: 'စာသင်ချိန်ဇယား (Class Timetable)', render: renderTimetable },
    settings: { title: 'စနစ်ပြင်ဆင်ရန်နှင့် Backup', render: renderSettings }
  };
})(window.APT);
