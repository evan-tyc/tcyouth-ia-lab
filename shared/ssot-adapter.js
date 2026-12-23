/**
 * 臺中市青年資源導流平台｜SSOT 資料載入與四架構對照配接器
 * 不改動原始 taichung_youth_resources_ssot.json 欄位，僅外掛 A/B/C/D 手冊所需屬性與併領規則引擎。
 */
(function (global) {
  'use strict';

  var IA_EXTENSIONS = {
    'TC-YOUTH-001': {
      level: '臺中市政府',
      theme: '創業與商業',
      availability: '常態開放',
      location: '全臺中市適用',
      repayment: '需還款（低利融資貸款）',
      keywords: ['借錢', '融資', '週轉金', '創業貸款', '低利', '資金'],
      archA: { l1: '01-funds', l2: '01-1 青年創業貸款' },
      archB: { primary: '創業初期', sections: { '創業初期': 'L2-A 融資貸款（需還款）' }, poly: [] },
      archC: { nature: '融資貸款（需還款）', theme: '創業與商業', status: '常態開放' },
      archD: { module: '01-startup', sub: '01-1 創業貸款與融資（需還款）', tasks: ['找資金(貸款)'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-002', 'TC-YOUTH-007']
    },
    'TC-YOUTH-002': {
      level: '臺中市政府',
      theme: '創業與商業',
      availability: '受理中',
      location: '全臺中市適用',
      repayment: '免還款（利息補貼）',
      keywords: ['利息補貼', '利息減免', '創業', '還款減輕'],
      archA: { l1: '01-funds', l2: '01-2 貸款利息補貼' },
      archB: { primary: '創業初期', sections: { '創業初期': 'L2-A 融資貸款（需還款）' }, poly: [] },
      archC: { nature: '融資貸款（需還款）', theme: '創業與商業', status: '受理中' },
      archD: { module: '01-startup', sub: '01-1 創業貸款與融資（需還款）', tasks: ['找資金(貸款)', '領補助(免還款)'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-001']
    },
    'TC-YOUTH-003': {
      level: '臺中市政府',
      theme: '創業與商業',
      availability: '年度徵件／需留意截止期',
      location: '全臺中市適用',
      repayment: '免還款（研發補助）',
      keywords: ['SBIR', '研發補助', '創新', '競爭型經費'],
      archA: { l1: '02-subsidy', l2: '02-1 創業研發與競賽補助' },
      archB: { primary: '創業初期', sections: { '創業初期': 'L2-B 補助津貼（免還款）' }, poly: [] },
      archC: { nature: '免還款補助', theme: '創業與商業', status: '年度徵件／需留意截止期' },
      archD: { module: '01-startup', sub: '01-2 創業補助與市集（免還款）', tasks: ['領補助(免還款)'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-006']
    },
    'TC-YOUTH-004': {
      level: '中央部會',
      theme: '創業與商業',
      availability: '年度徵件／需留意截止期',
      location: '全臺中市適用（透過大專育成）',
      repayment: '免還款（創業補助）',
      keywords: ['大學', '校園創業', '育成中心', '大四', '第一桶金'],
      archA: { l1: '02-subsidy', l2: '02-1 創業研發與競賽補助' },
      archB: { primary: '在校生', sections: { '在校生': '01-3 校園創業與競賽培力', '創業初期': 'L2-B 補助津貼（免還款）' }, poly: ['創業初期'] },
      archC: { nature: '免還款補助', theme: '創業與商業', status: '年度徵件／需留意截止期' },
      archD: { module: '01-startup', sub: '01-2 創業補助與市集（免還款）', tasks: ['領補助(免還款)'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-005', 'TC-YOUTH-006']
    },
    'TC-YOUTH-005': {
      level: '臺中市政府',
      theme: '創業與商業',
      availability: '受理中',
      location: '霧峰區（光復新村）／西區（審計新村）',
      repayment: '實體空間進駐（租金減免）',
      keywords: ['基地', '辦公室', '進駐', '光復新村', '審計新村', '創業空間'],
      archA: { l1: '04-space', l2: '04-1 青創進駐基地' },
      archB: { primary: '創業初期', sections: { '創業初期': 'L2-C 實體空間與場地', '在校生': '01-3 校園創業與競賽培力' }, poly: ['在校生'] },
      archC: { nature: '空間進駐與借用', theme: '創業與商業', status: '受理中' },
      archD: { module: '01-startup', sub: '01-3 青創基地與創育空間', tasks: ['找空間/場地'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-006', 'TC-YOUTH-001']
    },
    'TC-YOUTH-006': {
      level: '臺中市政府',
      theme: '創業與商業',
      availability: '常態開放',
      location: '市中心區／線上預約',
      repayment: '完全免費服務',
      keywords: ['創業諮詢', '業師', '顧問', '計畫書健診', '免費諮詢'],
      archA: { l1: '05-advisor', l2: '05-1 免費創業業師一對一預約' },
      archB: { primary: '創業初期', sections: { '創業初期': 'L2-D 免費顧問與進修', '在校生': '01-3 校園創業與競賽培力' }, poly: ['在校生'] },
      archC: { nature: '諮詢服務', theme: '創業與商業', status: '常態開放' },
      archD: { module: '01-startup', sub: '01-4 免費業師預約與創業課程', tasks: ['找顧問/課程'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-005', 'TC-YOUTH-001']
    },
    'TC-YOUTH-007': {
      level: '中央部會',
      theme: '創業與商業',
      availability: '常態開放',
      location: '線上遠距服務',
      repayment: '完全免費課程',
      keywords: ['線上課程', '時數抵免', '青創貸款時數', '網大'],
      archA: { l1: '05-advisor', l2: '05-2 線上創業與時數抵免課程' },
      archB: { primary: '創業初期', sections: { '創業初期': 'L2-D 免費顧問與進修', '在校生': '01-3 校園創業與競賽培力' }, poly: ['在校生'] },
      archC: { nature: '課程培訓', theme: '創業與商業', status: '常態開放' },
      archD: { module: '01-startup', sub: '01-4 免費業師預約與創業課程', tasks: ['找顧問/課程'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-001']
    },
    'TC-YOUTH-008': {
      level: '臺中市政府',
      theme: '就業與職能',
      availability: '受理中',
      location: '全臺中市適用（山/海/屯/城各就服站）',
      repayment: '免還款（就業獎勵金／免費服務）',
      keywords: ['就業獎勵', '找工作', '金安薪', '職涯諮詢', '工讀', '新鮮人'],
      archA: { l1: '03-career', l2: '03-1 就業獎勵金與津貼' },
      archB: { primary: '畢業求職', sections: { '畢業求職': 'L2-B 補助津貼（免還款）', '在職轉職': 'L2-B 補助津貼（免還款）', '在校生': '01-1 實習見習與職涯探索' }, poly: ['在職轉職', '在校生'] },
      archC: { nature: '免還款補助', theme: '就業與職能', status: '受理中' },
      archD: { module: '02-career', sub: '02-1 就業補助與獎勵金', tasks: ['找工作/職訓', '領補助(免還款)'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-014', 'TC-YOUTH-015']
    },
    'TC-YOUTH-009': {
      level: '中央部會',
      theme: '就業與職能',
      availability: '受理中',
      location: '臺中／中彰投地區',
      repayment: '免還款（訓練補助與學習獎勵金）',
      keywords: ['AI', '前端', '程式訓練班', '職前訓練', '產業新尖兵', '職訓', '10萬'],
      archA: { l1: '03-career', l2: '03-2 免費職前訓練與進修' },
      archB: { primary: '畢業求職', sections: { '畢業求職': 'L2-C 實體資源與職前訓練', '在職轉職': 'L2-C 實體資源與職前訓練' }, poly: ['在職轉職'] },
      archC: { nature: '課程培訓', theme: '就業與職能', status: '受理中' },
      archD: { module: '02-career', sub: '02-2 職業訓練與進修課程', tasks: ['找工作/職訓', '找顧問/課程'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-008']
    },
    'TC-YOUTH-010': {
      level: '中央部會',
      theme: '就業與職能',
      availability: '年度徵件／需留意截止期',
      location: '全臺中市適用',
      repayment: '見習津貼（免還款）',
      keywords: ['見習', '公部門實習', '工讀', '大學生'],
      archA: { l1: '03-career', l2: '03-3 實習、公部門見習與工讀體驗' },
      archB: { primary: '在校生', sections: { '在校生': '01-1 實習見習與職涯探索' }, poly: [] },
      archC: { nature: '課程培訓', theme: '就業與職能', status: '年度徵件／需留意截止期' },
      archD: { module: '02-career', sub: '02-4 職涯體驗、公部門見習與工讀', tasks: ['找工作/職訓'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-019']
    },
    'TC-YOUTH-011': {
      level: '臺中市政府',
      theme: '公共參與與地方創生',
      availability: '年度徵件／需留意截止期',
      location: '全臺中市適用',
      repayment: '公共參與（非金錢給付）',
      keywords: ['青諮會', '青諮委員', '市政提案', '參與'],
      archA: { l1: '06-civic', l2: '06-1 市政建言與青諮會' },
      archB: { primary: '公共參與', sections: { '公共參與': '05-1 政策參與與公民審議' }, poly: [] },
      archC: { nature: '公共參與', theme: '公共參與與地方創生', status: '年度徵件／需留意截止期' },
      archD: { module: '03-civic', sub: '03-1 青諮委員遴選與提案追蹤', tasks: ['提案/創生'] },
      conflictsWith: [],
      pairsWith: []
    },
    'TC-YOUTH-012': {
      level: '中央部會',
      theme: '公共參與與地方創生',
      availability: '常態開放',
      location: '全臺中市適用（含山海屯區）',
      repayment: '需還款（優惠利率振興融資）',
      keywords: ['地方創生融資', '低利貸款', '霧峰', '老屋活化', '創生貸款'],
      archA: { l1: '01-funds', l2: '01-3 特定產業與身分融資' },
      archB: { primary: '公共參與', sections: { '公共參與': '05-3 創生專屬融資與社創', '創業初期': 'L2-A 融資貸款（需還款）' }, poly: ['創業初期'] },
      archC: { nature: '融資貸款（需還款）', theme: '公共參與與地方創生', status: '常態開放' },
      archD: { module: '03-civic', sub: '03-3 社區營造與地方創生', tasks: ['找資金(貸款)', '提案/創生'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-013']
    },
    'TC-YOUTH-013': {
      level: '中央部會',
      theme: '公共參與與地方創生',
      availability: '年度徵件／需留意截止期',
      location: '全臺中市適用',
      repayment: '免還款（行動金補助）',
      keywords: ['社區改造', '地方創生', 'Changemaker', '行動金'],
      archA: { l1: '06-civic', l2: '06-2 社區營造與地方創生補助' },
      archB: { primary: '公共參與', sections: { '公共參與': '05-2 社區營造與地方創生補助', '在校生': '01-4 社團免費場地與志工補助' }, poly: ['在校生'] },
      archC: { nature: '免還款補助', theme: '公共參與與地方創生', status: '年度徵件／需留意截止期' },
      archD: { module: '03-civic', sub: '03-3 社區營造與地方創生', tasks: ['提案/創生', '領補助(免還款)'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-012']
    },
    'TC-YOUTH-014': {
      level: '臺中市政府',
      theme: '生活居住與身心健康',
      availability: '受理中',
      location: '全臺中市適用',
      repayment: '免還款（租金／利息補貼與社宅）',
      keywords: ['租屋補貼', '社宅', '育兒租金', '首購', '房租', '居住'],
      archA: { l1: '02-subsidy', l2: '02-2 居住與租金補貼' },
      archB: { primary: '成家育兒', sections: { '成家育兒': '04-1 租屋補貼與社宅資訊', '畢業求職': 'L2-B 補助津貼（免還款）', '在職轉職': 'L2-B 補助津貼（免還款）' }, poly: ['畢業求職', '在職轉職'] },
      archC: { nature: '免還款補助', theme: '生活居住與身心健康', status: '受理中' },
      archD: { module: '04-living', sub: '04-1 社會住宅、租屋與首購補貼', tasks: ['領補助(免還款)', '找空間/場地'] },
      conflictsWith: ['TC-YOUTH-015'],
      pairsWith: ['TC-YOUTH-008', 'TC-YOUTH-018']
    },
    'TC-YOUTH-015': {
      level: '中央部會',
      theme: '生活居住與身心健康',
      availability: '受理中',
      location: '全臺中市適用',
      repayment: '免還款（每月租金補貼）',
      keywords: ['300億', '租屋補貼', '房租', '單身青年加碼', '租屋'],
      archA: { l1: '02-subsidy', l2: '02-2 居住與租金補貼' },
      archB: { primary: '成家育兒', sections: { '成家育兒': '04-1 租屋補貼與社宅資訊', '在校生': '01-2 學生專屬福利與生活支持', '畢業求職': 'L2-B 補助津貼（免還款）', '在職轉職': 'L2-B 補助津貼（免還款）' }, poly: ['在校生', '畢業求職', '在職轉職'] },
      archC: { nature: '免還款補助', theme: '生活居住與身心健康', status: '受理中' },
      archD: { module: '04-living', sub: '04-1 社會住宅、租屋與首購補貼', tasks: ['領補助(免還款)'] },
      conflictsWith: ['TC-YOUTH-014'],
      pairsWith: ['TC-YOUTH-008', 'TC-YOUTH-019']
    },
    'TC-YOUTH-016': {
      level: '臺中市政府',
      theme: '生活居住與身心健康',
      availability: '常態開放',
      location: '市中心區（大里／北屯等青少年中心）',
      repayment: '免費場地借用',
      keywords: ['排練', '熱舞社', '社團場地', '舞蹈教室', '團練室', '免費空間'],
      archA: { l1: '04-space', l2: '04-2 青少年與學生社團免費場地借用' },
      archB: { primary: '在校生', sections: { '在校生': '01-4 社團免費場地與志工補助' }, poly: [] },
      archC: { nature: '空間進駐與借用', theme: '生活居住與身心健康', status: '常態開放' },
      archD: { module: '04-living', sub: '04-2 青少年與社團免費場地借用', tasks: ['找空間/場地'] },
      conflictsWith: [],
      pairsWith: []
    },
    'TC-YOUTH-017': {
      level: '臺中市政府',
      theme: '生活居住與身心健康',
      availability: '常態開放',
      location: '全臺中市適用（配合醫療院所／衛生局定點）',
      repayment: '免費服務（每人 3 次）',
      keywords: ['心理諮商', '壓力', '15-45歲', '免費諮商', '身心支持', '衛生局'],
      archA: { l1: '05-advisor', l2: '05-3 免費心理諮商與身心支持' },
      archB: { primary: '在職轉職', sections: { '在職轉職': 'L2-D 身心壓力與顧問支持', '畢業求職': 'L2-D 身心壓力與顧問支持', '在校生': '01-2 學生專屬福利與生活支持', '創業初期': 'L2-D 免費顧問與進修', '成家育兒': '04-4 身心健康關懷', '公共參與': '05-4 身心與支持資源' }, poly: ['在校生', '畢業求職', '創業初期', '成家育兒', '公共參與'] },
      archC: { nature: '諮詢服務', theme: '生活居住與身心健康', status: '常態開放' },
      archD: { module: '04-living', sub: '04-4 身心健康、成家育兒與弱勢支持', tasks: ['找顧問/課程'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-008']
    },
    'TC-YOUTH-018': {
      level: '臺中市政府',
      theme: '生活居住與身心健康',
      availability: '常態開放',
      location: '全臺中市適用',
      repayment: '免還款（現金生育津貼）',
      keywords: ['生育津貼', '愛胎萬', '育兒', '新生兒'],
      archA: { l1: '02-subsidy', l2: '02-4 成家育兒與弱勢生活津貼' },
      archB: { primary: '成家育兒', sections: { '成家育兒': '04-3 成家育兒與藝文生活' }, poly: [] },
      archC: { nature: '免還款補助', theme: '生活居住與身心健康', status: '常態開放' },
      archD: { module: '04-living', sub: '04-4 身心健康、成家育兒與弱勢支持', tasks: ['領補助(免還款)'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-014']
    },
    'TC-YOUTH-019': {
      level: '中央部會',
      theme: '生活居住與身心健康',
      availability: '常態開放',
      location: '全臺中市適用',
      repayment: '免還款（藝文消費點數）',
      keywords: ['文化幣', '文化禮金', '青年席位', '16-22歲'],
      archA: { l1: '02-subsidy', l2: '02-3 藝文與運動點數' },
      archB: { primary: '在校生', sections: { '在校生': '01-2 學生專屬福利與生活支持', '畢業求職': 'L2-B 補助津貼（免還款）' }, poly: ['畢業求職'] },
      archC: { nature: '免還款補助', theme: '生活居住與身心健康', status: '常態開放' },
      archD: { module: '04-living', sub: '04-3 藝文與運動休閒福利', tasks: ['領補助(免還款)'] },
      conflictsWith: [],
      pairsWith: ['TC-YOUTH-015', 'TC-YOUTH-010']
    },
    'TC-YOUTH-020': {
      level: '臺中市政府',
      theme: '生活居住與身心健康',
      availability: '受理中',
      location: '全臺中市適用',
      repayment: '免還款（生活津貼）',
      keywords: ['弱勢', '低收', '中低收', '生活津貼', '在學'],
      archA: { l1: '02-subsidy', l2: '02-4 成家育兒與弱勢生活津貼' },
      archB: { primary: '在校生', sections: { '在校生': '01-2 學生專屬福利與生活支持', '畢業求職': 'L2-B 補助津貼（免還款）' }, poly: ['畢業求職'] },
      archC: { nature: '免還款補助', theme: '生活居住與身心健康', status: '受理中' },
      archD: { module: '04-living', sub: '04-4 身心健康、成家育兒與弱勢支持', tasks: ['領補助(免還款)'] },
      conflictsWith: [],
      pairsWith: []
    }
  };

  function enrichResource(raw) {
    var ext = IA_EXTENSIONS[raw.id] || {};
    var stackCode = raw.stackable && raw.stackable.allowed;
    var stackLabel = stackCode === true
      ? '可同時申請'
      : stackCode === false
        ? '不可與同性質項目重複領取'
        : '需符合條件才可併領';

    return Object.assign({}, raw, {
      ia: ext,
      stackLabel: stackLabel,
      stackCode: String(stackCode)
    });
  }

  function loadSSOT(jsonPath) {
    var targetPath = jsonPath || '../taichung_youth_resources_ssot.json';
    return fetch(targetPath, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .catch(function () {
        if (global.__TC_YOUTH_SSOT_FALLBACK__) {
          return global.__TC_YOUTH_SSOT_FALLBACK__;
        }
        throw new Error('無法載入 SSOT 資源資料');
      })
      .then(function (data) {
        return {
          meta: data.meta,
          meceEnums: data.meceEnums,
          resources: (data.resources || []).map(enrichResource)
        };
      });
  }

  /**
   * 跨局處補助併領衝突比對引擎（僅依 SSOT 真實規則比對，嚴守合規免責紅線）
   */
  function analyzeStacking(selectedItems) {
    var warnings = [];
    var notes = [];
    var ids = selectedItems.map(function (i) { return i.id; });

    // 1. 不可重複請領配對（例如：TC-YOUTH-014 地方租補/社宅 vs TC-YOUTH-015 中央 300 億租補）
    if (ids.indexOf('TC-YOUTH-014') !== -1 && ids.indexOf('TC-YOUTH-015') !== -1) {
      warnings.push({
        severity: 'conflict',
        title: '[衝突提醒] 地方租金補貼／社宅 與 中央 300 億元擴大租金補貼不能同時領取',
        detail: '依據雙方計畫規定，地方與中央同性質租金補貼及社會住宅承租資格不可重複申請，僅能擇優請領一項。'
      });
    }

    // 2. 前置搭配關係（TC-YOUTH-001 青創貸款 + TC-YOUTH-002 利息補貼）
    if (ids.indexOf('TC-YOUTH-001') !== -1 && ids.indexOf('TC-YOUTH-002') !== -1) {
      notes.push({
        severity: 'conditional',
        title: '[前置搭配] 青創貸款 與 勞工局利息補貼可接續搭配',
        detail: '須先核貸「臺中市青年創業及中小企業貸款」後方可申請利息補貼，並應符合各銀行授信與額度規範。'
      });
    }

    // 3. 租屋補貼 + 臺中市就業獎勵金（跨任務常見疑問：任務一）
    var hasRent = ids.indexOf('TC-YOUTH-014') !== -1 || ids.indexOf('TC-YOUTH-015') !== -1;
    if (hasRent && ids.indexOf('TC-YOUTH-008') !== -1) {
      notes.push({
        severity: 'conditional',
        title: '[跨項目提醒] 租屋補貼與臺中市就業獎勵金屬不同類型補助，但需留意中央就業獎勵不可重複領',
        detail: '租屋補貼與就業獎勵金未列直接衝突；惟「臺中市青年就業獎勵金」與勞動部中央「支援青年就業／職得好評」同性質獎勵不可重複領取，且部分社宅或低收資格需計入家庭收入。'
      });
    }

    // 4. 單筆本身有重複請領限制或條件限制者逐一揭露
    selectedItems.forEach(function (item) {
      if (item.stackable && item.stackable.allowed === false) {
        warnings.push({
          severity: 'warning',
          title: '[不能同時領] ' + item.title,
          detail: item.stackable.note
        });
      } else if (item.stackable && item.stackable.allowed === 'conditional') {
        notes.push({
          severity: 'conditional',
          title: '[申請條件提醒] ' + item.title,
          detail: item.stackable.note
        });
      } else {
        notes.push({
          severity: 'ok',
          title: '[可同時申請] ' + item.title,
          detail: item.stackable ? item.stackable.note : '無特別重複領取限制。'
        });
      }
    });

    return {
      warnings: warnings,
      notes: notes,
      disclaimer: '免責提醒：本比對工具僅提供跨局處條件檢視與衝突提醒，不具核定權限；實際核定資格與併領限制，依各主責局處當年度最新公告簡章為準。'
    };
  }

  var SEARCH_SYNONYMS = {
    '借錢': ['貸款', '融資'],
    '週轉金': ['貸款', '融資'],
    '創業補助': ['補助', 'SBIR', '創業'],
    '房租': ['租金', '租屋'],
    '租房': ['租屋', '租金'],
    '熱舞': ['排練', '社團'],
    '租借場地': ['空間', '場地', '排練'],
    '借場地': ['空間', '場地', '排練'],
    '場地': ['空間', '排練'],
    '場館': ['空間', '場地'],
    '實習': ['見習', '工讀'],
    '志工': ['公共參與', '社區'],
    '諮商': ['心理', '身心'],
    '壓力': ['心理', '諮商']
  };

  function searchResources(resources, query) {
    var list = Array.isArray(resources) ? resources.slice() : [];
    var q = (query || '').trim();
    if (!q) return list;

    var tokens = q.split(/\s+/).filter(Boolean);
    var tokenGroups = tokens.map(function (tok) {
      var group = [tok.toLowerCase()];
      Object.keys(SEARCH_SYNONYMS).forEach(function (key) {
        if (tok.indexOf(key) !== -1) {
          SEARCH_SYNONYMS[key].forEach(function (syn) {
            var low = syn.toLowerCase();
            if (group.indexOf(low) === -1) group.push(low);
          });
        }
      });
      return group;
    });

    var matched = list.filter(function (r) {
      var ia = r.ia || {};
      var hay = [
        r.title || '',
        r.bureau || '',
        r.summary || '',
        r.resourceType || '',
        (r.lifeStage || []).join(' '),
        (ia.keywords || []).join(' '),
        ia.location || '',
        ia.level || '',
        (r.stackable && r.stackable.note) ? r.stackable.note : ''
      ].join(' ').toLowerCase();

      return tokenGroups.every(function (group) {
        return group.some(function (term) {
          return hay.indexOf(term) !== -1;
        });
      });
    });

    var indexed = matched.map(function (item, idx) {
      return { item: item, idx: idx };
    });
    indexed.sort(function (a, b) {
      var la = (a.item.ia && a.item.ia.level === '臺中市政府') ? 0 : 1;
      var lb = (b.item.ia && b.item.ia.level === '臺中市政府') ? 0 : 1;
      if (la !== lb) return la - lb;
      return a.idx - b.idx;
    });
    return indexed.map(function (entry) { return entry.item; });
  }

  global.TCYouthData = {
    loadSSOT: loadSSOT,
    analyzeStacking: analyzeStacking,
    searchResources: searchResources
  };
})(window);
