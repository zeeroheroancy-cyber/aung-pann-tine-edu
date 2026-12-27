/* ==========================================================================
   Aung Pann Tine (Education Center) — Public Online Template Data
   Contains official public center info, Grade 9-12 fee rates, timetables,
   and anonymized sample entries only (no private student/salary records).
   Import your private Backup JSON anytime from Settings or the Dashboard!
   ========================================================================== */

window.APT = window.APT || {};

window.APT.createDefaultData = function () {
  return {
    version: 1,
    isTemplateData: true,
    activeYear: '2026-2027',
    academicYears: [
      { id: '2025-2026', label: '2025-2026 ပညာသင်နှစ်', startDate: '2025-02-15', endDate: '2026-02-10', note: 'ယခင်ပညာသင်နှစ်' },
      { id: '2026-2027', label: '2026-2027 ပညာသင်နှစ်', startDate: '2026-02-18', endDate: '2027-02-15', note: 'လက်ရှိပညာသင်နှစ်' },
      { id: '2027-2028', label: '2027-2028 ပညာသင်နှစ်', startDate: '2027-02-18', endDate: '2028-02-15', note: 'လာမည့်ပညာသင်နှစ်' }
    ],
    settings: {
      centerNameEn: 'Aung Pann Tine (Education Center)',
      centerNameMm: 'အောင်ပန်းတိုင် (ဘာသာရပ်သင်ကိုယ်ပိုင်သင်တန်းကျောင်း / ဘော်ဒါ၊ စာကျက်ဝိုင်း)',
      founder: 'ဆရာ ဦးအောင်ငြိမ်းချမ်းရေး (BE – Civil) [Saya.ANCY]',
      address: 'အမှတ် (၂၇)၊ ၃ လမ်း၊ အောင်မင်္ဂလာလမ်း၊ ရွှေမြိုင်သီရိရပ်ကွက်၊ ဒိုင်းဝန်ကွင်း၊ မော်လမြိုင်မြို့။',
      phones: '09-456254164, 09-264155459',
      currency: 'MMK',
      passMark: 40,
      distinctionMark: 80,
      maxAbsenceWarning: 10,
      dayInstallmentNote: 'သင်တန်းကြေး ပေးသွင်းရာတွင် သုံးလတစ်ကြိမ် ကြိုတင်ပေးဆောင်ရမည်ဖြစ်သည်။',
      boardingInstallmentNote: 'သင်တန်းကြေး ပေးသွင်းရာတွင် အရစ်ကျ နှစ်ကြိမ် ခွဲ၍ ကြိုတင်ပေးဆောင်ရမည်ဖြစ်သည်။ (ပထမအကြိမ်: ၁၈.၂.၂၀၂၆၊ ဒုတိယအကြိမ်: ၁.၉.၂၀၂၆)',
      rules: [
        'ကျောင်းသူ/ကျောင်းသားများသည် စာသင်ချိန်မစမီ ရောက်ရှိရမည် ဖြစ်သည်။',
        'စာသင်ချိန်တွင် သက်ဆိုင်ရာ ဘာသာရပ်များနှင့် ပတ်သက်သော စာအုပ်များကို စုံလင်စွာ ယူဆောင်လာရမည် ဖြစ်သည်။',
        'စာသင်ချိန်အတွင်း သင်ကြားရေးကို အနှောင့်အယှက် ဖြစ်စေမည့် ဆူညံခြင်းများကို မပြုလုပ်ပါရန်။',
        'ဆေးလိပ်၊ ကွမ်းယာ၊ အရက်သေစာ နှင့် မူးယစ်စေသော ပစ္စည်း မှန်သမျှ သုံးစွဲခြင်း၊ ယူဆောင်လာခြင်း လုံးဝ(လုံးဝ) ခွင့်မပြုပါ။',
        'စာကျက်ဝိုင်းသို့ ဖုန်းများ ယူဆောင်လာခြင်း လုံးဝ ခွင့်မပြုပါ။',
        'နာမကျန်းဖြစ်ခြင်း သို့မဟုတ် အကြောင်းတစ်စုံတစ်ရာကြောင့် ခွင့်ယူလိုပါက မိဘ သို့မဟုတ် အုပ်ထိန်းသူ ကိုယ်တိုင်မှ အကြောင်းကြား ခွင့်တိုင်ရမည် ဖြစ်သည်။',
        'စာသင်နှစ် တစ်နှစ်အတွင်း ခွင့်မဲ့ (၁၀) ရက်ထက်ပို၍ ပျက်ကွက်ခြင်းမပြုရ။ စည်းကမ်းမလိုက်နာ၍ ထုတ်ပယ်ခံရပါက သင်တန်းကြေး ပြန်လည်ရရှိမည် မဟုတ်ပါ။'
      ]
    },
    grades: ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'O-Level', 'အပြင်ဝိုင်း'],
    subjects: [
      { code: 'Myan', nameMm: 'မြန်မာစာ', nameEn: 'Myanmar', teacher: 'Hsu Latt [B.A (Hons:), M.A]' },
      { code: 'Eng', nameMm: 'အင်္ဂလိပ်', nameEn: 'English', teacher: 'Daw Zin Mar Thein [B.A (Eng), Dip.ESP, M.A]' },
      { code: 'Maths', nameMm: 'သင်္ချာ', nameEn: 'Mathematics', teacher: 'U.ANCY [B.E-Civil]' },
      { code: 'Che', nameMm: 'ဓာတုဗေဒ', nameEn: 'Chemistry', teacher: 'U Lin Thein Tun [B.Sc(Hons:), M.Tech, M.Sc]' },
      { code: 'Phys', nameMm: 'ရူပဗေဒ', nameEn: 'Physics', teacher: 'U.ANCY [B.E-Civil]' },
      { code: 'Bio', nameMm: 'ဇီဝဗေဒ', nameEn: 'Biology', teacher: 'Daw T.Z.A [B.Ed, B.Sc (Zoo)]' },
      { code: 'Eco', nameMm: 'ဘောဂဗေဒ', nameEn: 'Economics', teacher: 'Daw M.O.M [B.E.con (Eco)Q]' }
    ],
    feeRates: [
      {
        id: 'rate-g9',
        year: '2026-2027',
        grade: 'Grade 9',
        color: '#2e8b57',
        startDate: '2026-04-05',
        allSubjects: 130000,
        perSubject: 40000,
        guideFee: 50000,
        polishFee: 0,
        boardingMonthly: 600000,
        boardingPackage: 6000000,
        boardingMonths: 10
      },
      {
        id: 'rate-g10',
        year: '2026-2027',
        grade: 'Grade 10',
        color: '#0e8a8a',
        startDate: '2026-03-09',
        allSubjects: 180000,
        perSubject: 50000,
        guideFee: 50000,
        polishFee: 0,
        boardingMonthly: 650000,
        boardingPackage: 6500000,
        boardingMonths: 10
      },
      {
        id: 'rate-g11',
        year: '2026-2027',
        grade: 'Grade 11',
        color: '#7c3aed',
        startDate: '2026-03-02',
        allSubjects: 200000,
        perSubject: 50000,
        guideFee: 50000,
        polishFee: 0,
        boardingMonthly: 700000,
        boardingPackage: 7000000,
        boardingMonths: 10
      },
      {
        id: 'rate-g12',
        year: '2026-2027',
        grade: 'Grade 12',
        color: '#dc3545',
        startDate: '2026-02-18',
        allSubjects: 300000,
        perSubject: 60000,
        guideFee: 0,
        polishFee: 50000,
        boardingMonthly: 800000,
        boardingPackage: 8000000,
        boardingMonths: 10
      }
    ],
    students: [
      { id: 'APT-26-001', year: '2026-2027', name: 'နမူနာ ကျောင်းသား (၁)', grade: 'Grade 12', type: 'Day', school: 'အ.ထ.က (မော်လမြိုင်)', subjects: ['All'], hasGuide: false, polishCount: 0, monthlyFee: 300000, phone: '09-000000001', parentName: 'ဦးနမူနာ', parentPhone: '09-000000002', startDate: '2026-02-18', address: 'မော်လမြိုင်မြို့', absences: 0, status: 'Active', notes: 'နမူနာ အချက်အလက် (ဖျက်နိုင်/ပြင်နိုင်သည်)' },
      { id: 'APT-26-002', year: '2026-2027', name: 'နမူနာ ကျောင်းသူ (၂)', grade: 'Grade 11', type: 'Day', school: 'အ.ထ.က (မော်လမြိုင်)', subjects: ['All'], hasGuide: true, polishCount: 0, monthlyFee: 250000, phone: '09-000000003', parentName: 'ဒေါ်နမူနာ', parentPhone: '09-000000004', startDate: '2026-03-02', address: 'မော်လမြိုင်မြို့', absences: 1, status: 'Active', notes: 'နမူနာ အချက်အလက်' },
      { id: 'APT-26-003', year: '2026-2027', name: 'နမူနာ ဘော်ဒါကျောင်းသား (၃)', grade: 'Grade 10', type: 'အဆောင်', school: 'အ.ထ.က (မော်လမြိုင်)', subjects: ['All'], hasGuide: false, polishCount: 0, monthlyFee: 650000, phone: '09-000000005', parentName: 'ဦးနမူနာ (၂)', parentPhone: '09-000000006', startDate: '2026-03-09', address: 'မော်လမြိုင်မြို့', absences: 0, status: 'Active', notes: 'နမူနာ အချက်အလက်' }
    ],
    feePayments: [
      { id: 'FEE-DEMO-1', year: '2026-2027', studentId: 'APT-26-001', studentName: 'နမူနာ ကျောင်းသား (၁)', grade: 'Grade 12', period: 'Sample Month', plan: '1 Month', amountDue: 300000, discount: 0, amountPaid: 300000, status: 'Paid', method: 'Cash', date: '2026-03-01', note: 'နမူနာ ဘာသာစုံ' },
      { id: 'FEE-DEMO-2', year: '2026-2027', studentId: 'APT-26-002', studentName: 'နမူနာ ကျောင်းသူ (၂)', grade: 'Grade 11', period: 'Sample Month', plan: '1 Month', amountDue: 250000, discount: 0, amountPaid: 250000, status: 'Paid', method: 'KBZPay', date: '2026-03-02', note: 'နမူနာ ဘာသာစုံ + Guide' }
    ],
    payroll: [
      { id: 'PAY-DEMO-1', year: '2026-2027', month: 'Sample Month', category: 'Teacher', name: 'နမူနာ ဆရာ/ဆရာမ (၁)', subject: 'အင်္ဂလိပ်', qualification: 'B.A (Eng), M.A', g9: 0, g10: 80000, g11: 80000, g12: 180000, other: 0, deduction: 0, status: 'Paid', method: 'Cash', payDate: '2026-03-30', note: 'နမူနာ လစာမှတ်တမ်း' }
    ],
    exams: [
      { id: 'EX-DEMO-1', year: '2026-2027', grade: 'Grade 12', code: 'Phy1', subject: 'Phys', chapter: 'Chapter 1', date: '2026-03-20', maxMark: 100, scores: { 'APT-26-001': 78 } },
      { id: 'EX-DEMO-2', year: '2026-2027', grade: 'Grade 12', code: 'Maths1', subject: 'Maths', chapter: 'Chapter 1', date: '2026-03-25', maxMark: 100, scores: { 'APT-26-001': 88 } }
    ],
    progressLogs: [
      { id: 'PRG-DEMO-1', year: '2026-2027', studentId: 'APT-26-001', date: '2026-03-26', attendancePct: 98, homeworkScore: 5, discipline: 'ကောင်း', status: 'Improving', remark: 'နမူနာ တိုးတက်မှု မှတ်ချက် — Phy1 မှ Maths1 သို့ ရမှတ်တိုးတက်လာသည်။', actionPlan: 'ကိုယ်ပိုင် Backup JSON ဖိုင်ကို Settings မှတစ်ဆင့် ထည့်သွင်းအသုံးပြုနိုင်ပါသည်။' }
    ],
    timetables: [
      {
        id: 'TT-G12',
        year: '2026-2027',
        title: 'Grade 12 (Time Table)',
        grade: 'Grade 12',
        days: {
          Monday: [{ time: '4:30 - 6:00 PM', subject: 'Gr 12 Maths' }, { time: '6:00 - 8:00 PM', subject: 'Gr 12 Eco / Bio' }],
          Tuesday: [{ time: '4:30 - 6:00 PM', subject: 'Gr 12 Maths' }, { time: '6:00 - 8:00 PM', subject: 'Gr 12 Eco / Bio' }],
          Wednesday: [{ time: '4:30 - 6:30 PM', subject: 'Gr 12 Maths' }, { time: '6:30 - 8:30 PM', subject: 'Gr 12 Eng' }],
          Thursday: [{ time: '4:30 - 6:30 PM', subject: 'Gr 12 Myan' }],
          Friday: [{ time: '4:30 - 6:30 PM', subject: 'Gr 12 Myan' }, { time: '6:30 - 8:30 PM', subject: 'Gr 12 Eng' }],
          Saturday: [{ time: '8:30 - 10:30 AM', subject: 'Gr 12 Phys' }, { time: '2:00 - 4:00 PM', subject: 'Gr 12 Eng' }, { time: '4:00 - 6:00 PM', subject: 'Gr 12 Che' }],
          Sunday: [{ time: '8:30 - 10:30 AM', subject: 'Gr 12 Phys' }, { time: '2:00 - 4:00 PM', subject: 'Gr 12 Eng' }, { time: '4:00 - 6:00 PM', subject: 'Gr 12 Che' }]
        }
      },
      {
        id: 'TT-G11',
        year: '2026-2027',
        title: 'Grade 11 (Time Table)',
        grade: 'Grade 11',
        days: {
          Monday: [{ time: '4:30 - 6:30 PM', subject: 'Guide' }, { time: '6:30 - 8:30 PM', subject: 'Gr 11 Eng' }],
          Tuesday: [{ time: '4:30 - 6:30 PM', subject: 'Guide' }, { time: '6:30 - 8:30 PM', subject: 'Gr 11 Eng' }],
          Wednesday: [{ time: '4:30 - 6:30 PM', subject: 'Gr 11 Myan' }, { time: '6:30 - 8:30 PM', subject: 'Gr 11 Maths' }],
          Thursday: [{ time: '4:30 - 6:30 PM', subject: 'Gr 11 Maths' }, { time: '6:30 - 8:30 PM', subject: 'Guide' }],
          Friday: [{ time: '4:30 - 6:30 PM', subject: 'Guide' }, { time: '6:30 - 8:30 PM', subject: 'Gr 11 Phys' }],
          Saturday: [{ time: '11:00 - 12:30 PM', subject: 'Gr 11 Bio/Eco' }, { time: '12:30 - 2:00 PM', subject: 'Gr 11 Che' }, { time: '6:30 - 8:30 PM', subject: 'Guide' }],
          Sunday: [{ time: '11:00 - 12:30 PM', subject: 'Gr 11 Bio/Eco' }, { time: '12:30 - 2:00 PM', subject: 'Gr 11 Che' }, { time: '6:30 - 8:30 PM', subject: 'Gr 11 Phys' }]
        }
      },
      {
        id: 'TT-G10',
        year: '2026-2027',
        title: 'Grade 10 (Time Table - Bio/Eco)',
        grade: 'Grade 10',
        days: {
          Monday: [{ time: '4:30 - 6:30 PM', subject: 'Guide' }, { time: '6:30 - 8:30 PM', subject: 'Gr 10 Maths' }],
          Tuesday: [{ time: '4:30 - 6:30 PM', subject: 'Guide' }, { time: '6:30 - 8:30 PM', subject: 'Gr 10 Maths' }],
          Wednesday: [{ time: '4:30 - 6:30 PM', subject: 'Gr 10 Eng' }, { time: '6:30 - 8:30 PM', subject: 'Gr 10 Myan' }],
          Thursday: [{ time: '4:30 - 6:30 PM', subject: 'Guide' }, { time: '6:30 - 8:30 PM', subject: 'Gr 10 Eng' }],
          Friday: [{ time: '4:30 - 6:30 PM', subject: 'Gr 10 Phys' }, { time: '6:30 - 8:30 PM', subject: 'Guide' }],
          Saturday: [{ time: '10:30 - 12:00 PM', subject: 'Gr 10 Eco' }, { time: '11:30 - 1:00 PM', subject: 'Gr 10 Bio' }, { time: '4:30 - 6:30 PM', subject: 'Gr 10 Che' }],
          Sunday: [{ time: '10:30 - 12:00 PM', subject: 'Gr 10 Eco' }, { time: '11:30 - 1:00 PM', subject: 'Gr 10 Bio' }, { time: '4:30 - 6:30 PM', subject: 'Gr 10 Phys / Che' }]
        }
      }
    ]
  };
};
