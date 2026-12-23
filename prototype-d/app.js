/**
 * 方案 D｜雙軸混合導流型（Hybrid Topic-Task Matrix Architecture）
 */
(function () {
  'use strict';

  var MODULES = [
    {
      id: '01-startup',
      label: '01 創業與融資',
      desc: '明確區分「創業貸款融資（需還款）」與「創業研發補助（免還款）」，並整合青創進駐基地與免費業師服務。',
      subs: ['全部', '01-1 創業貸款與融資（需還款）', '01-2 創業補助與市集（免還款）', '01-3 青創基地與創育空間', '01-4 免費業師預約與創業課程']
    },
    {
      id: '02-career',
      label: '02 就業與職訓',
      desc: '整合就業獎勵金、產業新尖兵免費職前訓練與大專生公部門見習計畫。',
      subs: ['全部', '02-1 就業補助與獎勵金', '02-2 職業訓練與進修課程', '02-4 職涯體驗、公部門見習與工讀']
    },
    {
      id: '03-civic',
      label: '03 公共參與與地方創生',
      desc: '臺中市青諮委員遴選、社區營造、青年社區參與行動及地方創生振興融資。',
      subs: ['全部', '03-1 青諮委員遴選與提案追蹤', '03-3 社區營造與地方創生']
    },
    {
      id: '04-living',
      label: '04 生活居住與福利',
      desc: '涵蓋社會住宅、租屋與首購補貼、學生社團免費場地借用、藝文點數、免費心理諮商與生育／弱勢生活津貼。',
      subs: ['全部', '04-1 社會住宅、租屋與首購補貼', '04-2 青少年與社團免費場地借用', '04-3 藝文與運動休閒福利', '04-4 身心健康、成家育兒與弱勢支持']
    }
  ];

  var QUICK_TASKS = [
    { key: '找資金(貸款)', label: '1. 找資金（貸款需還款）' },
    { key: '領補助(免還款)', label: '2. 領補助（免還款）' },
    { key: '找工作/職訓', label: '3. 找工作／職訓' },
    { key: '找空間/場地', label: '4. 找空間／場地' },
    { key: '找顧問/課程', label: '5. 找顧問／課程' },
    { key: '提案/創生', label: '6. 提案／創生' }
  ];

  var QUICK_IDENTITIES = [
    { label: '在學青年', stages: ['在校生'] },
    { label: '求職／轉職', stages: ['畢業求職', '在職轉職'] },
    { label: '創業籌備／新創', stages: ['創業初期'] },
    { label: '成家育兒', stages: ['成家育兒'] },
    { label: '公共／創生行動者', stages: ['公共參與'] }
  ];

  document.addEventListener('DOMContentLoaded', function () {
    var ui = window.TCYouthUI;
    var el = ui.el;
    var mainEl = document.getElementById('main-content');
    var navListEl = document.getElementById('primary-nav-list');
    var dockMount = document.getElementById('compare-dock-mount');

    ui.setupResponsiveNav(document.getElementById('nav-toggle-btn'), navListEl);

    var tracker = window.TCYouthTelemetry.createRunner({
      prototype: 'D',
      mountEl: document.getElementById('exp-runner-mount'),
      rootEl: document.getElementById('prototype-root')
    });

    var state = {
      view: 'home', // 'home' | 'module' | 'quick' | 'stacking' | 'about'
      activeModuleId: '01-startup',
      activeSub: '全部',
      modFilter: { nature: '全部', level: '全部' },
      quickTask: null,
      quickIdentity: null,
      quickAvailability: null,
      searchQuery: '',
      compareIds: [],
      historyStack: [],
      resources: []
    };

    var detailCtrl = ui.createDetailDialogController({
      onOpen: function (item) {
        tracker.trackResourceView(item.id, item.title);
      }
    });

    function openDetail(item) {
      detailCtrl.open(item, state.resources, openDetail, toggleCompare, state.compareIds);
    }

    function toggleCompare(item) {
      var idx = state.compareIds.indexOf(item.id);
      if (idx === -1) state.compareIds.push(item.id);
      else state.compareIds.splice(idx, 1);
      render();
    }

    function navigate(nextView, opts) {
      opts = opts || {};
      if (!opts.skipHistory) {
        state.historyStack.push({
          view: state.view,
          activeModuleId: state.activeModuleId,
          activeSub: state.activeSub,
          quickTask: state.quickTask,
          quickIdentity: state.quickIdentity,
          quickAvailability: state.quickAvailability,
          searchQuery: state.searchQuery
        });
      }
      state.view = nextView;
      if (opts.moduleId) state.activeModuleId = opts.moduleId;
      if (opts.sub !== undefined) state.activeSub = opts.sub;
      if (opts.quickTask !== undefined) state.quickTask = opts.quickTask;
      if (opts.quickIdentity !== undefined) state.quickIdentity = opts.quickIdentity;
      if (opts.quickAvailability !== undefined) state.quickAvailability = opts.quickAvailability;
      if (opts.query !== undefined) state.searchQuery = opts.query;
      if (opts.resetModFilter) state.modFilter = { nature: '全部', level: '全部' };
      navListEl.classList.remove('is-open');
      document.getElementById('nav-toggle-btn').setAttribute('aria-expanded', 'false');
      render();
      mainEl.focus();
    }

    function goBack() {
      var prev = state.historyStack.pop();
      if (!prev) {
        navigate('home', { skipHistory: true, resetModFilter: true });
        return;
      }
      state.view = prev.view;
      state.activeModuleId = prev.activeModuleId;
      state.activeSub = prev.activeSub;
      state.quickTask = prev.quickTask;
      state.quickIdentity = prev.quickIdentity;
      state.quickAvailability = prev.quickAvailability !== undefined ? prev.quickAvailability : null;
      state.searchQuery = prev.searchQuery;
      render();
    }

    function renderNav() {
      navListEl.innerHTML = '';
      MODULES.forEach(function (mod) {
        var isCurr = state.view === 'module' && state.activeModuleId === mod.id;
        navListEl.appendChild(el('li', null, [
          el('button', {
            type: 'button',
            className: 'nav-link-btn' + (isCurr ? ' is-current' : ''),
            'aria-current': isCurr ? 'page' : null,
            'data-track-zone': 'top-nav',
            'data-track-label': '頂部主題：' + mod.label,
            textContent: mod.label,
            onClick: function () {
              navigate('module', { moduleId: mod.id, sub: '全部', resetModFilter: true });
            }
          })
        ]));
      });

      var stackCurr = state.view === 'stacking';
      navListEl.appendChild(el('li', null, [
        el('button', {
          type: 'button',
          className: 'nav-link-btn' + (stackCurr ? ' is-current' : ''),
          'aria-current': stackCurr ? 'page' : null,
          'data-track-zone': 'top-nav',
          'data-track-label': '05 補助攻略與重複請領檢查',
          textContent: '05 補助攻略與重複請領',
          onClick: function () { navigate('stacking'); }
        })
      ]));

      var aboutCurr = state.view === 'about';
      navListEl.appendChild(el('li', null, [
        el('button', {
          type: 'button',
          className: 'nav-link-btn' + (aboutCurr ? ' is-current' : ''),
          'aria-current': aboutCurr ? 'page' : null,
          'data-track-zone': 'top-nav',
          'data-track-label': '06 認識我們',
          textContent: '06 認識我們',
          onClick: function () { navigate('about'); }
        })
      ]));
    }

    function renderHome() {
      mainEl.innerHTML = '';

      var hero = el('section', { className: 'wf-surface stack-md' }, [
        el('h1', { textContent: '依主題或需求快速查詢臺中青年資源' }),
        el('p', { textContent: '你可從上方四大主題模組瀏覽，或直接使用下方「核心任務快搜」與「純粹身分快篩」跨局處直達目標資源。' })
      ]);

      var sForm = el('form', {
        className: 'search-bar',
        onSubmit: function (e) {
          e.preventDefault();
          navigate('quick', { quickTask: null, quickIdentity: null, query: sInput.value.trim() });
        }
      });
      var sLabel = el('label', { className: 'visually-hidden', for: 'd-search-input', textContent: '搜尋全站資源關鍵字' });
      var sInput = el('input', {
        type: 'search',
        id: 'd-search-input',
        value: state.searchQuery,
        placeholder: '輸入關鍵字（例如：青創貸款、租金補貼、熱舞社場地、心理諮商）'
      });
      var sBtn = el('button', {
        type: 'submit',
        className: 'btn-primary',
        'data-track-zone': 'search-input',
        'data-track-label': '首頁搜尋',
        textContent: '搜尋'
      });
      sForm.appendChild(sLabel);
      sForm.appendChild(sInput);
      sForm.appendChild(sBtn);
      hero.appendChild(el('search', null, [sForm]));

      // 核心任務快搜
      var taskAxis = el('div', { className: 'wf-box stack-sm' }, [
        el('h2', { textContent: '依「想辦的事」快速查詢（已區分需還款貸款與免還款補助）' })
      ]);
      var taskRow = el('div', { className: 'chip-row' });
      QUICK_TASKS.forEach(function (t) {
        var count = state.resources.filter(function (r) {
          return r.ia.archD && (r.ia.archD.tasks || []).indexOf(t.key) !== -1;
        }).length;
        taskRow.appendChild(el('button', {
          type: 'button',
          className: t.key === '找資金(貸款)' || t.key === '領補助(免還款)' ? 'btn-primary' : '',
          'data-track-zone': 'quick-task-axis',
          'data-track-label': '快搜任務：' + t.label,
          textContent: t.label + ' (' + count + ')',
          onClick: function () {
            tracker.trackFilterCombo({ quickTask: t.key });
            navigate('quick', { quickTask: t.key, quickIdentity: null, query: '' });
          }
        }));
      });
      taskAxis.appendChild(taskRow);
      hero.appendChild(taskAxis);

      // 純粹身分快篩
      var idAxis = el('div', { className: 'wf-box stack-sm' }, [
        el('h2', { textContent: '依「目前身分」快速篩選' })
      ]);
      var idRow = el('div', { className: 'chip-row' });
      QUICK_IDENTITIES.forEach(function (idObj) {
        idRow.appendChild(el('button', {
          type: 'button',
          'data-track-zone': 'quick-identity-axis',
          'data-track-label': '純粹身分：' + idObj.label,
          textContent: idObj.label,
          onClick: function () {
            tracker.trackFilterCombo({ quickIdentity: idObj.label });
            navigate('quick', { quickTask: null, quickIdentity: idObj.label, query: '' });
          }
        }));
      });
      idAxis.appendChild(idRow);
      hero.appendChild(idAxis);

      mainEl.appendChild(hero);

      // 重複請領檢查入口 + 年度徵件與近期開放看板
      var bottomGrid = el('section', { className: 'grid-2' }, [
        el('div', { className: 'wf-notice stack-sm' }, [
          el('h2', { textContent: '05 補助攻略與重複請領檢查' }),
          el('p', { textContent: '涵蓋創業、就業與租屋領域：申請前先確認地方與中央補助能否同時領取，避免重複請領遭追繳。' }),
          el('button', {
            type: 'button',
            className: 'btn-primary',
            'data-track-zone': 'home-stacking-card',
            'data-track-label': '首頁進入 05 重複請領檢查',
            textContent: '進入補助重複請領檢查',
            onClick: function () { navigate('stacking'); }
          })
        ]),
        el('div', { className: 'wf-box stack-sm' }, [
          el('h2', { textContent: '年度徵件與近期開放項目' }),
          el('ul', { className: 'stack-sm' }, state.resources.filter(function (r) {
            return r.ia.availability === '年度徵件／需留意截止期';
          }).map(function (r) {
            return el('li', null, [
              el('button', {
                type: 'button',
                'data-track-zone': 'deadline-board',
                'data-track-label': '徵件看板：' + r.title,
                textContent: '[' + r.ia.availability + '] ' + r.title + '（' + r.bureau + '）',
                onClick: function () { openDetail(r); }
              })
            ]);
          }))
        ])
      ]);
      mainEl.appendChild(bottomGrid);
    }

    function renderModuleView() {
      var mod = MODULES.filter(function (m) { return m.id === state.activeModuleId; })[0] || MODULES[0];
      mainEl.innerHTML = '';

      mainEl.appendChild(el('div', { className: 'breadcrumb' }, [
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '麵包屑回首頁',
          textContent: '回首頁',
          onClick: function () { navigate('home'); }
        }),
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '返回上一頁',
          textContent: '返回上一頁',
          onClick: goBack
        }),
        el('span', { textContent: '主題模組：' + mod.label })
      ]));

      mainEl.appendChild(el('section', { className: 'wf-surface stack-sm' }, [
        el('h1', { textContent: mod.label }),
        el('p', { textContent: mod.desc }),
        el('p', {
          className: 'resource-card-meta',
          textContent: '名詞提醒：「融資貸款」須償還本金；「補助／津貼」為免還款給付，申請前請確認各卡片標記。'
        })
      ]));

      var subStrip = el('div', { className: 'tab-strip', role: 'navigation', 'aria-label': '模組子頁籤' });
      mod.subs.forEach(function (sub) {
        subStrip.appendChild(el('button', {
          type: 'button',
          'aria-pressed': state.activeSub === sub ? 'true' : 'false',
          'data-track-zone': 'module-sub-tabs',
          'data-track-label': '模組子頁籤：' + sub,
          textContent: sub,
          onClick: function () {
            state.activeSub = sub;
            render();
          }
        }));
      });
      mainEl.appendChild(subStrip);

      // 模組內次級篩選（性質 × 主辦層級）
      var modFilterBar = el('div', { className: 'wf-box stack-sm' }, [
        el('strong', { textContent: '模組內快速過濾' })
      ]);
      var fRow = el('div', { className: 'chip-row' });

      var natureSel = el('select', {
        'aria-label': '篩選資源性質',
        onChange: function () {
          state.modFilter.nature = natureSel.value;
          tracker.trackFilterCombo(state.modFilter);
          render();
        }
      });
      ['全部', '融資貸款', '免還款補助', '空間進駐與借用', '課程培訓', '諮詢服務', '公共參與'].forEach(function (optVal) {
        var opt = el('option', { value: optVal, textContent: '資源性質：' + optVal });
        if (state.modFilter.nature === optVal) opt.selected = true;
        natureSel.appendChild(opt);
      });

      var levelSel = el('select', {
        'aria-label': '篩選主辦層級',
        onChange: function () {
          state.modFilter.level = levelSel.value;
          tracker.trackFilterCombo(state.modFilter);
          render();
        }
      });
      ['全部', '臺中市政府', '中央部會'].forEach(function (optVal) {
        var opt = el('option', { value: optVal, textContent: '主辦層級：' + optVal });
        if (state.modFilter.level === optVal) opt.selected = true;
        levelSel.appendChild(opt);
      });

      fRow.appendChild(natureSel);
      fRow.appendChild(levelSel);
      modFilterBar.appendChild(fRow);
      mainEl.appendChild(modFilterBar);

      var list = state.resources.filter(function (r) {
        if (!r.ia.archD || r.ia.archD.module !== mod.id) return false;
        if (state.activeSub !== '全部' && r.ia.archD.sub !== state.activeSub) return false;
        if (state.modFilter.nature !== '全部' && r.resourceType !== state.modFilter.nature) return false;
        if (state.modFilter.level !== '全部' && r.ia.level !== state.modFilter.level) return false;
        return true;
      });

      mainEl.appendChild(el('p', { 'aria-live': 'polite', textContent: '共顯示 ' + list.length + ' 筆資源' }));
      if (list.length === 0) {
        mainEl.appendChild(ui.renderEmptyState({
          title: '目前篩選條件沒有符合項目',
          message: '建議調整上方子分類或篩選條件，或一鍵重置瀏覽本模組全部資源。',
          resetLabel: '重置模組篩選條件',
          trackZone: 'module-empty-state',
          onReset: function () {
            state.activeSub = '全部';
            state.modFilter = { nature: '全部', level: '全部' };
            render();
          }
        }));
      } else {
        mainEl.appendChild(el('div', { className: 'stack-md' }, list.map(function (item) {
          return ui.createResourceCard(item, {
            compareIds: state.compareIds,
            trackZone: 'module-card',
            onOpenDetail: openDetail,
            onToggleCompare: toggleCompare
          });
        })));
      }
    }

    function renderQuickView() {
      mainEl.innerHTML = '';
      mainEl.appendChild(el('div', { className: 'breadcrumb' }, [
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '快搜結果回首頁',
          textContent: '回首頁',
          onClick: function () { navigate('home'); }
        }),
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '返回上一頁',
          textContent: '返回上一頁',
          onClick: goBack
        })
      ]));

      // 允許在快搜結果頁同時交集「想辦的事 × 目前身分」
      var ctrlBox = el('section', { className: 'wf-surface stack-md' }, [
        el('h1', { textContent: '跨局處快速篩選結果' }),
        el('p', { textContent: '以下依你選擇的「想辦的事」與「目前身分」，直接跨局處整理可申請的資源。' })
      ]);

      var tRow = el('div', { className: 'chip-row' });
      QUICK_TASKS.forEach(function (t) {
        tRow.appendChild(el('button', {
          type: 'button',
          'aria-pressed': state.quickTask === t.key ? 'true' : 'false',
          'data-track-zone': 'quick-cross-filter',
          'data-track-label': '交集任務：' + t.label,
          textContent: t.label,
          onClick: function () {
            state.quickTask = state.quickTask === t.key ? null : t.key;
            tracker.trackFilterCombo({ quickTask: state.quickTask || '', quickIdentity: state.quickIdentity || '' });
            render();
          }
        }));
      });
      ctrlBox.appendChild(tRow);

      var iRow = el('div', { className: 'chip-row' });
      QUICK_IDENTITIES.forEach(function (idObj) {
        iRow.appendChild(el('button', {
          type: 'button',
          'aria-pressed': state.quickIdentity === idObj.label ? 'true' : 'false',
          'data-track-zone': 'quick-cross-filter',
          'data-track-label': '交集身分：' + idObj.label,
          textContent: idObj.label,
          onClick: function () {
            state.quickIdentity = state.quickIdentity === idObj.label ? null : idObj.label;
            tracker.trackFilterCombo({ quickTask: state.quickTask || '', quickIdentity: state.quickIdentity || '' });
            render();
          }
        }));
      });
      ctrlBox.appendChild(iRow);
      var aRow = el('div', { className: 'chip-row', role: 'group', 'aria-label': '受理狀態篩選' });
      [
        { key: null, label: '全部狀態' },
        { key: 'active', label: '受理中與年度徵件' }
      ].forEach(function (av) {
        aRow.appendChild(el('button', {
          type: 'button',
          'aria-pressed': state.quickAvailability === av.key ? 'true' : 'false',
          'data-track-zone': 'quick-cross-filter',
          'data-track-label': '受理狀態：' + av.label,
          textContent: av.label,
          onClick: function () {
            state.quickAvailability = av.key;
            tracker.trackFilterCombo({
              quickTask: state.quickTask || '',
              quickIdentity: state.quickIdentity || '',
              quickAvailability: state.quickAvailability || ''
            });
            render();
          }
        }));
      });
      ctrlBox.appendChild(aRow);
      mainEl.appendChild(ctrlBox);

      var selectedIdObj = QUICK_IDENTITIES.filter(function (x) { return x.label === state.quickIdentity; })[0];
      var q = state.searchQuery.trim();
      var baseMatches = window.TCYouthData.searchResources(state.resources, q);

      var list = baseMatches.filter(function (r) {
        if (state.quickTask) {
          if (!r.ia.archD || (r.ia.archD.tasks || []).indexOf(state.quickTask) === -1) return false;
        }
        if (selectedIdObj) {
          var ok = (r.lifeStage || []).some(function (s) { return selectedIdObj.stages.indexOf(s) !== -1; });
          if (!ok) return false;
        }
        if (state.quickAvailability === 'active') {
          if (r.ia.availability !== '受理中' && r.ia.availability !== '年度徵件／需留意截止期') return false;
        }
        return true;
      });

      mainEl.appendChild(el('p', {
        'aria-live': 'polite',
        textContent: '篩選結果：共 ' + list.length + ' 筆資源'
      }));
      if (list.length === 0) {
        mainEl.appendChild(ui.renderEmptyState({
          title: '此條件組合目前沒有符合項目',
          message: '請取消部分條件，或改用常用關鍵字重新查詢。',
          suggestedTerms: ['貸款', '租屋', '心理諮商', '排練'],
          resetLabel: '清除全部快篩條件',
          trackZone: 'quick-empty-state',
          onSelectTerm: function (term) {
            navigate('quick', { quickTask: null, quickIdentity: null, quickAvailability: null, query: term });
          },
          onReset: function () {
            navigate('quick', { quickTask: null, quickIdentity: null, quickAvailability: null, query: '' });
          }
        }));
      } else {
        mainEl.appendChild(el('div', { className: 'stack-md' }, list.map(function (item) {
          return ui.createResourceCard(item, {
            compareIds: state.compareIds,
            trackZone: 'quick-result-card',
            onOpenDetail: openDetail,
            onToggleCompare: toggleCompare
          });
        })));
      }
    }

    function renderStackingView() {
      mainEl.innerHTML = '';
      mainEl.appendChild(el('div', { className: 'breadcrumb' }, [
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '比對頁返回上一頁',
          textContent: '返回上一頁',
          onClick: goBack
        })
      ]));
      var box = el('div', { className: 'stack-md' });
      ui.renderStackingChecker(
        box,
        state.resources,
        state.compareIds,
        function (id) {
          var idx = state.compareIds.indexOf(id);
          if (idx === -1) state.compareIds.push(id);
          else state.compareIds.splice(idx, 1);
          render();
        },
        function (newIds) {
          state.compareIds = newIds;
          render();
        },
        tracker
      );
      mainEl.appendChild(box);
    }

    function renderAboutView() {
      mainEl.innerHTML = '';
      mainEl.appendChild(el('div', { className: 'breadcrumb' }, [
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '認識我們返回首頁',
          textContent: '回首頁',
          onClick: function () { navigate('home'); }
        })
      ]));
      var box = el('div', { className: 'stack-md' });
      ui.renderAboutSection(box, state.resources, openDetail);
      mainEl.appendChild(box);
    }

    function renderCompareDock() {
      dockMount.innerHTML = '';
      if (state.view === 'stacking') return;
      var selectedItems = state.resources.filter(function (r) { return state.compareIds.indexOf(r.id) !== -1; });
      if (selectedItems.length === 0) return;

      var analysis = window.TCYouthData.analyzeStacking(selectedItems);
      dockMount.appendChild(el('aside', { className: 'compare-dock', 'aria-label': '同時申請比對暫存列' }, [
        el('div', { className: 'container compare-dock-inner' }, [
          el('div', null, [
            el('strong', { textContent: '同時申請比對清單：已選 ' + selectedItems.length + ' 項' }),
            el('span', { textContent: analysis.warnings.length > 0 ? ' ｜ [!] 偵測到不能同時領或申請限制提醒' : ' ｜ 點擊檢視完整比對結果' })
          ]),
          el('div', { className: 'chip-row' }, [
            el('button', {
              type: 'button',
              className: 'btn-primary',
              'data-track-zone': 'compare-dock',
              'data-track-label': '浮動列開啟同時申請比對',
              textContent: '開啟重複請領比對結果',
              onClick: function () { navigate('stacking'); }
            }),
            el('button', {
              type: 'button',
              textContent: '清空',
              onClick: function () { state.compareIds = []; render(); }
            })
          ])
        ])
      ]));
    }

    function render() {
      renderNav();
      if (state.view === 'home') renderHome();
      else if (state.view === 'module') renderModuleView();
      else if (state.view === 'quick') renderQuickView();
      else if (state.view === 'stacking') renderStackingView();
      else if (state.view === 'about') renderAboutView();
      renderCompareDock();
    }

    document.querySelector('[data-nav-home]').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('home');
    });
    document.querySelector('[data-nav-about]').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('about');
    });
    document.getElementById('util-deadlines').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('quick', { quickTask: null, quickIdentity: null, quickAvailability: 'active', query: '' });
    });
    document.getElementById('util-stacking').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('stacking');
    });
    document.getElementById('util-about').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('about');
    });

    window.addEventListener('tcyouth:taskstart', function () {
      state.compareIds = [];
      state.historyStack = [];
      state.searchQuery = '';
      state.quickTask = null;
      state.quickIdentity = null;
      state.quickAvailability = null;
      navigate('home', { skipHistory: true, resetModFilter: true });
    });

    window.TCYouthData.loadSSOT('../taichung_youth_resources_ssot.json')
      .then(function (data) {
        state.resources = data.resources;
        render();
      });
  });
})();
