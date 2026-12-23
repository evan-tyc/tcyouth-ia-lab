/**
 * 臺中市青年資源導流平台｜行為遙測與無干擾測驗流程引擎 (v2.0)
 *
 * 設計原則（第一性原理）：
 * 1. 受試者不可見任何計時秒數、點擊次數或系統偵測提示（零時間壓力、零劇透）。
 * 2. 正式受測模式採「題前預備卡 -> 開始尋找（揭開網站＋背景靜默計時）-> 受試者自主點擊完成／跳過」。
 * 3. 受試者介面與研究員總控台徹底分離；所有遙測僅存於瀏覽器 localStorage，支援 CSV / JSON 匯出。
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'tc_youth_ia_telemetry_v1';

  var TASK_CATALOG = [
    {
      id: 'P1',
      group: 'core',
      label: '情境一：租屋補貼與就業獎勵同時申請',
      script: '假設你目前正在領取租屋補貼，請在網站上確認自己能不能同時申請就業獎勵。',
      targetIds: ['TC-YOUTH-008', 'TC-YOUTH-014', 'TC-YOUTH-015'],
      targetAction: 'stacking-rent-job'
    },
    {
      id: 'P2',
      group: 'core',
      label: '情境二：大四生找創業諮詢與進駐空間',
      script: '你是大四學生，想找台中的免費創業諮詢與青創進駐空間，請找出最適合你的資源。',
      targetIds: ['TC-YOUTH-005', 'TC-YOUTH-006'],
      targetAction: 'view-resource'
    },
    {
      id: 'P3',
      group: 'core',
      label: '情境三：求職壓力大找免費心理諮商',
      script: '你最近求職壓力很大，想查台中市政府有沒有提供免費的心理諮商資源。',
      targetIds: ['TC-YOUTH-017'],
      targetAction: 'view-resource'
    },
    {
      id: 'T1',
      group: 'manual',
      label: '題目 T1：創業貸款與利息減免',
      script: '你剛在臺中開一間工作室，需要向政府借 100 萬元週轉金，而且希望能申請利息減免，你會從哪裡找？',
      targetIds: ['TC-YOUTH-001', 'TC-YOUTH-002'],
      targetAction: 'view-resource'
    },
    {
      id: 'T2',
      group: 'manual',
      label: '題目 T2：租補與中央地方重複領取檢查',
      script: '你今年 25 歲在臺中租屋上班，想確認自己能不能領房租補助，同時確認地方跟中央能不能一起領。',
      targetIds: ['TC-YOUTH-014', 'TC-YOUTH-015'],
      targetAction: 'stacking-rent-dual'
    },
    {
      id: 'T3',
      group: 'manual',
      label: '題目 T3：職前訓練與就業獎勵金',
      script: '你剛失業想參加政府全額補助的 AI 或前端程式訓練班，順便看有沒有求職獎勵金可以申請。',
      targetIds: ['TC-YOUTH-008', 'TC-YOUTH-009'],
      targetAction: 'view-resource'
    },
    {
      id: 'T4',
      group: 'manual',
      label: '題目 T4：大學熱舞社借免費排練空間',
      script: '你是大學熱舞社幹部，週末想在臺中市區借一個免費的室內排練空間，你會去哪裡查？',
      targetIds: ['TC-YOUTH-016'],
      targetAction: 'view-resource'
    },
    {
      id: 'T5',
      group: 'manual',
      label: '題目 T5：15–45 歲免費心理諮商預約',
      script: '你最近工作壓力太大想找免費心理諮商，聽說政府有提供 15 到 45 歲免費 3 次，要去哪裡預約？',
      targetIds: ['TC-YOUTH-017'],
      targetAction: 'view-resource'
    },
    {
      id: 'T6',
      group: 'manual',
      label: '題目 T6：地方創生低利貸款',
      script: '你在霧峰想推動社區老屋活化與地方創生，但需要的是「低利貸款」而不是一次性補助，該去哪裡找？',
      targetIds: ['TC-YOUTH-012'],
      targetAction: 'view-resource'
    },
    {
      id: 'T7',
      group: 'manual',
      label: '題目 T7：報名青諮委員向市長提案',
      script: '你想報名當臺中市青年事務諮詢委員，針對交通議題向市長提案，應該點哪裡？',
      targetIds: ['TC-YOUTH-011'],
      targetAction: 'view-resource'
    }
  ];

  function defaultState() {
    return {
      version: '2.0',
      participantId: 'P01',
      testMode: 'test', // 'test' = 正式受測模式 | 'demo' = 自由預覽展示模式
      taskSet: 'core3', // 'core3' = 核心 3 題 | 'manual7' = 手冊 T1-T7
      queueIndex: 0,
      runnerOpen: true,
      activeRun: null,
      runs: []
    };
  }

  function loadState() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed || {});
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore storage quota errors gracefully
    }
  }

  function getTaskById(taskId) {
    for (var i = 0; i < TASK_CATALOG.length; i++) {
      if (TASK_CATALOG[i].id === taskId) return TASK_CATALOG[i];
    }
    return TASK_CATALOG[0];
  }

  function getTaskQueue(taskSet) {
    if (taskSet === 'manual7') {
      return TASK_CATALOG.filter(function (t) { return t.group === 'manual'; });
    }
    return TASK_CATALOG.filter(function (t) { return t.group === 'core'; });
  }

  function judgeMatch(run, status, explicitId) {
    if (status === 'skipped' || status === 'abandoned') {
      return status === 'skipped' ? '受試者跳過' : '研究員中止';
    }
    var task = getTaskById(run.taskId);
    var viewed = run.viewedResourceIds || [];
    var stackIds = run.lastStackingIds || [];
    var finalId = explicitId || run.lastViewedResourceId || null;

    if (task.targetAction === 'stacking-rent-job') {
      var hasRentStack = stackIds.indexOf('TC-YOUTH-014') !== -1 || stackIds.indexOf('TC-YOUTH-015') !== -1;
      var hasJobStack = stackIds.indexOf('TC-YOUTH-008') !== -1;
      if (hasRentStack && hasJobStack) return '標的命中（完成租補與就業併領比對）';
      var hasRentView = viewed.indexOf('TC-YOUTH-014') !== -1 || viewed.indexOf('TC-YOUTH-015') !== -1;
      var hasJobView = viewed.indexOf('TC-YOUTH-008') !== -1;
      if (hasRentView && hasJobView) return '曾瀏覽相關項目（未於比對表同時勾選）';
      if (hasRentView || hasJobView || hasRentStack || hasJobStack) return '僅觸及部分項目';
      return '未觸及標的';
    }

    if (task.targetAction === 'stacking-rent-dual') {
      var bothStack = stackIds.indexOf('TC-YOUTH-014') !== -1 && stackIds.indexOf('TC-YOUTH-015') !== -1;
      if (bothStack) return '標的命中（完成地方與中央租補比對）';
      var anyRent = viewed.indexOf('TC-YOUTH-014') !== -1 || viewed.indexOf('TC-YOUTH-015') !== -1;
      if (anyRent) return '曾瀏覽部分項目';
      return '未觸及標的';
    }

    if (finalId && task.targetIds.indexOf(finalId) !== -1) {
      return '標的命中（最後檢視／確認為目標）';
    }
    var touched = viewed.some(function (id) { return task.targetIds.indexOf(id) !== -1; });
    if (touched) {
      return '曾瀏覽標的（最後停於其他項目）';
    }
    return '未觸及標的';
  }

  function applyQueryParams() {
    try {
      var params = new URLSearchParams(global.location.search || '');
      var mode = params.get('mode');
      var taskSet = params.get('taskSet');
      var pid = params.get('p');
      var changed = false;
      var st = loadState();
      if (mode === 'test' || mode === 'demo') {
        st.testMode = mode;
        if (mode === 'test') {
          st.queueIndex = 0;
          st.activeRun = null;
          st.runnerOpen = true;
        }
        changed = true;
      }
      if (taskSet === 'core3' || taskSet === 'manual7') {
        st.taskSet = taskSet;
        changed = true;
      }
      if (pid && pid.trim()) {
        st.participantId = pid.trim();
        changed = true;
      }
      if (changed) saveState(st);
    } catch (e) {
      // ignore URLSearchParams errors on legacy environments
    }
  }

  function createRunner(options) {
    var protoCode = options.prototype; // 'A' | 'B' | 'C' | 'D'
    var mountEl = options.mountEl;
    var rootEl = options.rootEl;

    applyQueryParams();

    function getState() {
      return loadState();
    }

    function detectDeviceInfo() {
      var w = global.innerWidth || 0;
      var h = global.innerHeight || 0;
      var deviceType = w < 640 ? 'mobile' : (w < 1024 ? 'tablet' : 'desktop');
      return {
        deviceType: deviceType,
        viewport: w + 'x' + h
      };
    }

    function startTask(taskId) {
      var state = getState();
      var task = getTaskById(taskId);
      var deviceInfo = detectDeviceInfo();
      state.activeRun = {
        runId: 'RUN-' + Date.now(),
        participantId: state.participantId || 'P01',
        prototype: protoCode,
        taskId: task.id,
        taskLabel: task.label,
        taskScript: task.script,
        deviceType: deviceInfo.deviceType,
        viewport: deviceInfo.viewport,
        startedAtIso: new Date().toISOString(),
        startedAtMs: Date.now(),
        endedAtMs: null,
        durationSec: null,
        status: 'in_progress',
        firstClick: null,
        clickCount: 0,
        backtrackCount: 0,
        filterCombos: [],
        viewedResourceIds: [],
        lastViewedResourceId: null,
        lastStackingIds: [],
        completedResourceId: null,
        autoJudgedMatch: null,
        trail: []
      };
      state.runnerOpen = true;
      saveState(state);
      if (rootEl) rootEl.removeAttribute('inert');
      if (state.testMode === 'test') {
        global.dispatchEvent(new CustomEvent('tcyouth:taskstart', { detail: { taskId: task.id } }));
      }
      global.scrollTo(0, 0);
      render();
    }

    function finishTask(status, explicitResourceId) {
      var state = getState();
      if (!state.activeRun) return;
      var run = state.activeRun;
      var now = Date.now();
      run.endedAtMs = now;
      run.durationSec = Number(((now - run.startedAtMs) / 1000).toFixed(2));
      run.status = status || 'completed';
      run.completedResourceId = explicitResourceId || run.lastViewedResourceId || null;
      run.autoJudgedMatch = judgeMatch(run, run.status, explicitResourceId);

      state.runs.push(run);
      state.activeRun = null;

      if (state.testMode === 'test') {
        state.queueIndex = (state.queueIndex || 0) + 1;
        state.runnerOpen = true;
      }

      saveState(state);
      render();
    }

    function trackClick(meta) {
      var state = getState();
      if (!state.activeRun || state.activeRun.prototype !== protoCode) return;
      var run = state.activeRun;
      var now = Date.now();
      var elapsedSec = Number(((now - run.startedAtMs) / 1000).toFixed(2));
      run.clickCount += 1;

      if (!run.firstClick) {
        run.firstClick = {
          label: meta.label || '(未命名元件)',
          zone: meta.zone || 'content',
          elapsedSec: elapsedSec
        };
      }

      if (meta.isBacktrack) {
        run.backtrackCount += 1;
      }

      run.trail.push({
        t: elapsedSec,
        zone: meta.zone || 'content',
        label: meta.label || '',
        backtrack: Boolean(meta.isBacktrack)
      });

      saveState(state);
    }

    function trackFilterCombo(filtersObj) {
      var state = getState();
      if (!state.activeRun || state.activeRun.prototype !== protoCode) return;
      var keys = Object.keys(filtersObj).sort();
      var parts = [];
      keys.forEach(function (k) {
        var val = filtersObj[k];
        if (Array.isArray(val) && val.length > 0) {
          parts.push(k + ':' + val.slice().sort().join('+'));
        } else if (typeof val === 'string' && val.trim() !== '' && val !== 'all') {
          parts.push(k + ':' + val.trim());
        }
      });
      if (parts.length === 0) return;
      var comboKey = parts.join(' | ');
      var run = state.activeRun;
      var last = run.filterCombos[run.filterCombos.length - 1];
      if (!last || last.comboKey !== comboKey) {
        run.filterCombos.push({
          comboKey: comboKey,
          filters: JSON.parse(JSON.stringify(filtersObj)),
          atSec: Number(((Date.now() - run.startedAtMs) / 1000).toFixed(2))
        });
        saveState(state);
      }
    }

    function trackResourceView(resourceId) {
      var state = getState();
      if (!state.activeRun || state.activeRun.prototype !== protoCode) return;
      var run = state.activeRun;
      if (run.viewedResourceIds.indexOf(resourceId) === -1) {
        run.viewedResourceIds.push(resourceId);
      }
      run.lastViewedResourceId = resourceId;
      saveState(state);
    }

    function trackStackingCompare(selectedIds) {
      var state = getState();
      if (!state.activeRun || state.activeRun.prototype !== protoCode) return;
      state.activeRun.lastStackingIds = (selectedIds || []).slice();
      saveState(state);
    }

    function bindGlobalPrototypeClicks() {
      if (!rootEl) return;
      rootEl.addEventListener('click', function (e) {
        var target = e.target.closest('a, button, summary, input[type="checkbox"], input[type="radio"]');
        if (!target) return;
        var label = target.getAttribute('data-track-label')
          || target.getAttribute('aria-label')
          || (target.textContent || '').trim().slice(0, 40)
          || target.id
          || target.tagName;
        var zoneEl = target.closest('[data-track-zone]');
        var zone = target.getAttribute('data-track-zone') || (zoneEl ? zoneEl.getAttribute('data-track-zone') : 'content');
        var isBacktrack = target.hasAttribute('data-backtrack');
        trackClick({
          label: label,
          zone: zone,
          isBacktrack: isBacktrack
        });
      });

      // 研究員隱藏備用捷徑：雙擊頁尾可顯示返回總控台連結
      var footer = rootEl.querySelector('footer.site-footer');
      if (footer) {
        footer.addEventListener('dblclick', function () {
          if (global.confirm('研究員確認：要中止目前操作並返回實驗總控台嗎？')) {
            var st = getState();
            st.activeRun = null;
            saveState(st);
            global.location.href = '../index.html';
          }
        });
      }
    }

    function renderPrepOrCompleteOverlay(state, queue) {
      var isFinishedAll = (state.queueIndex || 0) >= queue.length;
      if (rootEl) rootEl.setAttribute('inert', '');

      var overlay = document.createElement('section');
      overlay.className = 'exp-prep-overlay';
      overlay.setAttribute('role', 'region');
      overlay.setAttribute('aria-label', isFinishedAll ? '測試完成畫面' : '題目準備說明');

      var card = document.createElement('div');
      card.className = 'exp-prep-card';

      if (isFinishedAll) {
        var doneHeading = document.createElement('h1');
        doneHeading.textContent = '本次測試全部題目已完成';
        var doneDesc = document.createElement('p');
        doneDesc.textContent = '感謝你的參與！所有操作紀錄已儲存在本機瀏覽器中，請將電腦或手機畫面交還給研究人員。';

        var adminBtn = document.createElement('button');
        adminBtn.type = 'button';
        adminBtn.className = 'btn-primary';
        adminBtn.textContent = '研究人員專用：返回總控台檢視與匯出資料';
        adminBtn.addEventListener('click', function () {
          var st = getState();
          st.queueIndex = 0;
          st.activeRun = null;
          saveState(st);
          global.location.href = '../index.html';
        });

        card.appendChild(doneHeading);
        card.appendChild(doneDesc);
        card.appendChild(adminBtn);
      } else {
        var currentIndex = state.queueIndex || 0;
        var nextTask = queue[currentIndex];

        var stepTag = document.createElement('span');
        stepTag.className = 'tag tag-inverse';
        stepTag.textContent = '任務準備（第 ' + (currentIndex + 1) + ' / ' + queue.length + ' 題）';

        var h1 = document.createElement('h1');
        h1.textContent = currentIndex === 0 ? '請先閱讀情境題目' : '上一題已記錄，請繼續下一題';

        var scriptBox = document.createElement('p');
        scriptBox.className = 'exp-prep-script';
        scriptBox.textContent = nextTask.script;

        var guide = document.createElement('p');
        guide.className = 'resource-card-meta';
        guide.textContent = '操作提醒：過程中沒有時間限制，請依照你平常使用網站的直覺慢慢尋找；確定找到答案（或確認無法找到）時，點擊畫面右側的「我找到答案了」即可。';

        var startBtn = document.createElement('button');
        startBtn.type = 'button';
        startBtn.className = 'btn-primary';
        startBtn.textContent = '開始尋找本題';
        startBtn.addEventListener('click', function () {
          startTask(nextTask.id);
        });

        card.appendChild(stepTag);
        card.appendChild(h1);
        card.appendChild(scriptBox);
        card.appendChild(guide);
        card.appendChild(startBtn);
      }

      overlay.appendChild(card);
      mountEl.appendChild(overlay);
    }

    function renderTestFloatingCard(state, active, queue) {
      if (rootEl) rootEl.removeAttribute('inert');
      var isOpen = state.runnerOpen !== false;
      var qIdx = Math.min((state.queueIndex || 0) + 1, queue.length);

      var anchor = document.createElement('aside');
      anchor.className = 'exp-dock-anchor';
      anchor.setAttribute('aria-label', '目前任務題目卡');

      var panel = document.createElement('div');
      panel.id = 'exp-floating-panel';
      panel.className = 'exp-float-panel';
      panel.hidden = !isOpen;

      var head = document.createElement('div');
      head.className = 'exp-panel-head';
      var title = document.createElement('strong');
      title.textContent = '目前任務（第 ' + qIdx + ' / ' + queue.length + ' 題）';
      var collapseBtn = document.createElement('button');
      collapseBtn.type = 'button';
      collapseBtn.textContent = '收合';
      collapseBtn.addEventListener('click', function () {
        var st = getState();
        st.runnerOpen = false;
        saveState(st);
        render();
      });
      head.appendChild(title);
      head.appendChild(collapseBtn);
      panel.appendChild(head);

      var banner = document.createElement('div');
      banner.className = 'exp-task-banner';
      banner.textContent = active.taskScript;
      panel.appendChild(banner);

      var actions = document.createElement('div');
      actions.className = 'exp-runner-group';
      actions.style.marginTop = '10px';

      var foundBtn = document.createElement('button');
      foundBtn.type = 'button';
      foundBtn.className = 'exp-btn-solid';
      foundBtn.textContent = '我找到答案了';
      foundBtn.addEventListener('click', function () {
        finishTask('completed', null);
      });

      var skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.textContent = '找不到，先跳過';
      skipBtn.addEventListener('click', function () {
        finishTask('skipped', null);
      });

      actions.appendChild(foundBtn);
      actions.appendChild(skipBtn);
      panel.appendChild(actions);

      anchor.appendChild(panel);

      var triggerBtn = document.createElement('button');
      triggerBtn.type = 'button';
      triggerBtn.id = 'exp-floating-toggle';
      triggerBtn.className = 'exp-float-trigger';
      triggerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      triggerBtn.setAttribute('aria-controls', 'exp-floating-panel');
      triggerBtn.textContent = isOpen
        ? '收合題目（第 ' + qIdx + '/' + queue.length + ' 題）'
        : '查看目前題目（第 ' + qIdx + '/' + queue.length + ' 題）';
      triggerBtn.addEventListener('click', function () {
        var st = getState();
        st.runnerOpen = !isOpen;
        saveState(st);
        render();
      });

      anchor.appendChild(triggerBtn);
      mountEl.appendChild(anchor);
    }

    function renderDemoFloatingPanel(state) {
      if (rootEl) rootEl.removeAttribute('inert');
      var isOpen = state.runnerOpen !== false;
      var selectedTaskId = mountEl.dataset.selectedTask || TASK_CATALOG[0].id;
      var selectedTaskObj = getTaskById(selectedTaskId);

      var anchor = document.createElement('aside');
      anchor.className = 'exp-dock-anchor';
      anchor.setAttribute('aria-label', '展示與研究員預覽面板');

      var panel = document.createElement('div');
      panel.id = 'exp-floating-panel';
      panel.className = 'exp-float-panel';
      panel.hidden = !isOpen;

      var head = document.createElement('div');
      head.className = 'exp-panel-head';
      var title = document.createElement('strong');
      title.textContent = '自由展示預覽｜版本 ' + protoCode;
      var collapseBtn = document.createElement('button');
      collapseBtn.type = 'button';
      collapseBtn.textContent = '收合';
      collapseBtn.addEventListener('click', function () {
        var st = getState();
        st.runnerOpen = false;
        saveState(st);
        render();
      });
      head.appendChild(title);
      head.appendChild(collapseBtn);
      panel.appendChild(head);

      var switcher = document.createElement('div');
      switcher.className = 'exp-runner-group';
      switcher.style.marginTop = '8px';
      ['A', 'B', 'C', 'D'].forEach(function (code) {
        var link = document.createElement('a');
        link.href = '../prototype-' + code.toLowerCase() + '/index.html?mode=demo';
        link.textContent = '版本 ' + code;
        link.style.color = '#ffffff';
        link.style.padding = '2px 6px';
        if (code === protoCode) link.style.fontWeight = '700';
        switcher.appendChild(link);
      });
      panel.appendChild(switcher);

      var taskRow = document.createElement('div');
      taskRow.className = 'exp-runner-group';
      taskRow.style.marginTop = '8px';
      var taskLabel = document.createElement('label');
      taskLabel.setAttribute('for', 'exp-demo-task-select');
      taskLabel.textContent = '情境預覽：';
      var taskSelect = document.createElement('select');
      taskSelect.id = 'exp-demo-task-select';
      TASK_CATALOG.forEach(function (t) {
        var opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.label;
        if (t.id === selectedTaskId) opt.selected = true;
        taskSelect.appendChild(opt);
      });
      taskSelect.addEventListener('change', function () {
        mountEl.dataset.selectedTask = taskSelect.value;
        render();
      });
      taskRow.appendChild(taskLabel);
      taskRow.appendChild(taskSelect);
      panel.appendChild(taskRow);

      var banner = document.createElement('div');
      banner.className = 'exp-task-banner';
      banner.textContent = selectedTaskObj.script;
      panel.appendChild(banner);

      var bottomRow = document.createElement('div');
      bottomRow.className = 'exp-runner-group';
      bottomRow.style.marginTop = '10px';

      var startTestBtn = document.createElement('button');
      startTestBtn.type = 'button';
      startTestBtn.className = 'exp-btn-solid';
      startTestBtn.textContent = '切換為正式受測模式';
      startTestBtn.addEventListener('click', function () {
        var st = getState();
        st.testMode = 'test';
        st.queueIndex = 0;
        st.activeRun = null;
        st.runnerOpen = true;
        saveState(st);
        render();
      });

      var hubLink = document.createElement('a');
      hubLink.href = '../index.html';
      hubLink.textContent = '返回總控台 (' + state.runs.length + ')';
      hubLink.style.color = '#ffffff';

      bottomRow.appendChild(startTestBtn);
      bottomRow.appendChild(hubLink);
      panel.appendChild(bottomRow);

      anchor.appendChild(panel);

      var triggerBtn = document.createElement('button');
      triggerBtn.type = 'button';
      triggerBtn.id = 'exp-floating-toggle';
      triggerBtn.className = 'exp-float-trigger';
      triggerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      triggerBtn.setAttribute('aria-controls', 'exp-floating-panel');
      triggerBtn.textContent = isOpen ? '收合展示面板' : '版本切換與預覽（版本 ' + protoCode + '）';
      triggerBtn.addEventListener('click', function () {
        var st = getState();
        st.runnerOpen = !isOpen;
        saveState(st);
        render();
      });

      anchor.appendChild(triggerBtn);
      mountEl.appendChild(anchor);
    }

    function render() {
      var state = getState();
      mountEl.innerHTML = '';

      if (state.testMode === 'demo') {
        renderDemoFloatingPanel(state);
        return;
      }

      var queue = getTaskQueue(state.taskSet);
      var active = state.activeRun && state.activeRun.prototype === protoCode ? state.activeRun : null;

      if (!active) {
        renderPrepOrCompleteOverlay(state, queue);
      } else {
        renderTestFloatingCard(state, active, queue);
      }
    }

    bindGlobalPrototypeClicks();
    render();

    var api = {
      trackFilterCombo: trackFilterCombo,
      trackResourceView: trackResourceView,
      trackStackingCompare: trackStackingCompare,
      trackClick: trackClick,
      isFormalTaskActive: function () {
        var st = getState();
        return st.testMode === 'test' && Boolean(st.activeRun && st.activeRun.prototype === protoCode);
      },
      completeCurrentTask: function (explicitResourceId) {
        finishTask('completed', explicitResourceId);
      }
    };
    global.__TC_YOUTH_ACTIVE_RUNNER__ = api;
    return api;
  }

  function aggregateFilterStats(runs) {
    var counts = {};
    runs.forEach(function (run) {
      var seenInRun = {};
      (run.filterCombos || []).forEach(function (entry) {
        var key = '方案' + run.prototype + '｜' + entry.comboKey;
        if (!seenInRun[key]) {
          seenInRun[key] = true;
          counts[key] = (counts[key] || 0) + 1;
        }
      });
    });
    return Object.keys(counts)
      .map(function (key) { return { key: key, count: counts[key] }; })
      .sort(function (a, b) { return b.count - a.count; });
  }

  function toCSV(state) {
    var headers = [
      'runId', 'participantId', 'prototype', 'taskId', 'taskLabel',
      'status', 'autoJudgedMatch', 'durationSec', 'firstClickLabel', 'firstClickZone',
      'firstClickElapsedSec', 'clickCount', 'backtrackCount',
      'filterCombos', 'viewedResourceIds', 'lastViewedResourceId',
      'lastStackingIds', 'completedResourceId', 'deviceType', 'viewport', 'startedAtIso'
    ];
    function esc(v) {
      var s = v === null || v === undefined ? '' : String(v);
      return '"' + s.replace(/"/g, '""') + '"';
    }
    var lines = [headers.map(esc).join(',')];
    (state.runs || []).forEach(function (r) {
      var fc = r.firstClick || {};
      var combos = (r.filterCombos || []).map(function (c) { return c.comboKey; }).join(' ; ');
      var row = [
        r.runId, r.participantId, r.prototype, r.taskId, r.taskLabel,
        r.status, r.autoJudgedMatch || '', r.durationSec, fc.label || '', fc.zone || '',
        fc.elapsedSec !== undefined ? fc.elapsedSec : '',
        r.clickCount, r.backtrackCount, combos,
        (r.viewedResourceIds || []).join(' ; '),
        r.lastViewedResourceId || '',
        (r.lastStackingIds || []).join(' ; '),
        r.completedResourceId || '', r.deviceType || '', r.viewport || '', r.startedAtIso
      ];
      lines.push(row.map(esc).join(','));
    });
    return '\uFEFF' + lines.join('\r\n');
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  global.TCYouthTelemetry = {
    TASK_CATALOG: TASK_CATALOG,
    loadState: loadState,
    saveState: saveState,
    createRunner: createRunner,
    aggregateFilterStats: aggregateFilterStats,
    exportJSON: function () {
      var st = loadState();
      downloadFile('taichung-youth-ia-telemetry.json', JSON.stringify(st, null, 2), 'application/json;charset=utf-8');
    },
    exportCSV: function () {
      var st = loadState();
      downloadFile('taichung-youth-ia-telemetry.csv', toCSV(st), 'text/csv;charset=utf-8');
    },
    clearAll: function () {
      var st = loadState();
      var fresh = defaultState();
      fresh.participantId = st.participantId;
      fresh.testMode = st.testMode;
      fresh.taskSet = st.taskSet;
      saveState(fresh);
      return fresh;
    }
  };
})(window);
