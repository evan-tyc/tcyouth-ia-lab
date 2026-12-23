/**
 * 方案 A｜核心任務驅動型（Top-Tasks & Action-First Architecture）
 */
(function () {
  'use strict';

  var NAV_ITEMS = [
    {
      id: '01-funds',
      label: '01 找資金（需還款）',
      desc: '青創貸款、利息補貼與地方創生低利融資（須償還本金之融資專案）',
      subs: ['全部', '01-1 青年創業貸款', '01-2 貸款利息補貼', '01-3 特定產業與身分融資']
    },
    {
      id: '02-subsidy',
      label: '02 領補助（免還款）',
      desc: '研發補助、租屋補貼、生育津貼、文化幣與重複請領檢查（無須償還）',
      subs: ['全部', '02-1 創業研發與競賽補助', '02-2 居住與租金補貼', '02-3 藝文與運動點數', '02-4 成家育兒與弱勢生活津貼', '02-5 重複請領檢查與比對']
    },
    {
      id: '03-career',
      label: '03 找工作與職訓',
      desc: '就業獎勵金、產業新尖兵免費職前訓練、大專生公部門見習與職涯諮詢',
      subs: ['全部', '03-1 就業獎勵金與津貼', '03-2 免費職前訓練與進修', '03-3 實習、公部門見習與工讀體驗']
    },
    {
      id: '04-space',
      label: '04 找空間與場地',
      desc: '摘星青創進駐基地、學生社團免費室內排練空間與共好社會住宅資訊',
      subs: ['全部', '04-1 青創進駐基地', '04-2 青少年與學生社團免費場地借用', '04-3 社會住宅資訊']
    },
    {
      id: '05-advisor',
      label: '05 找顧問與進修',
      desc: '免費創業業師一對一諮詢、時數抵免課程與 15–45 歲免費心理諮商',
      subs: ['全部', '05-1 免費創業業師一對一預約', '05-2 線上創業與時數抵免課程', '05-3 免費心理諮商與身心支持']
    },
    {
      id: '06-civic',
      label: '06 提案參與與地方創生',
      desc: '臺中市青諮會委員遴選、市政提案與青年社區參與行動計畫',
      subs: ['全部', '06-1 市政建言與青諮會', '06-2 社區營造與地方創生補助']
    }
  ];

  document.addEventListener('DOMContentLoaded', function () {
    var ui = window.TCYouthUI;
    var el = ui.el;
    var mainEl = document.getElementById('main-content');
    var navListEl = document.getElementById('primary-nav-list');
    var dockMount = document.getElementById('compare-dock-mount');

    ui.setupResponsiveNav(document.getElementById('nav-toggle-btn'), navListEl);

    var tracker = window.TCYouthTelemetry.createRunner({
      prototype: 'A',
      mountEl: document.getElementById('exp-runner-mount'),
      rootEl: document.getElementById('prototype-root')
    });

    var state = {
      view: 'home', // 'home' | 'task' | 'search' | 'stacking' | 'about'
      activeTaskId: '01-funds',
      activeSub: '全部',
      searchQuery: '',
      facets: { lifeStage: [], level: [], availability: [], stackable: [] },
      compareIds: [],
      historyStack: [],
      resources: [],
      meceEnums: {}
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
          activeTaskId: state.activeTaskId,
          activeSub: state.activeSub,
          searchQuery: state.searchQuery
        });
      }
      state.view = nextView;
      if (opts.taskId) state.activeTaskId = opts.taskId;
      if (opts.sub !== undefined) state.activeSub = opts.sub;
      if (opts.query !== undefined) state.searchQuery = opts.query;
      if (opts.resetFacets) {
        state.facets = { lifeStage: [], level: [], availability: [], stackable: [] };
      }
      navListEl.classList.remove('is-open');
      document.getElementById('nav-toggle-btn').setAttribute('aria-expanded', 'false');
      render();
      mainEl.focus();
    }

    function goBack() {
      var prev = state.historyStack.pop();
      if (!prev) {
        navigate('home', { skipHistory: true, resetFacets: true });
        return;
      }
      state.view = prev.view;
      state.activeTaskId = prev.activeTaskId;
      state.activeSub = prev.activeSub;
      state.searchQuery = prev.searchQuery;
      render();
    }

    function itemsForTask(taskId) {
      return state.resources.filter(function (r) {
        if (r.ia && r.ia.archA && r.ia.archA.l1 === taskId) return true;
        // 多重掛載：社會住宅亦出現於 04-3
        if (taskId === '04-space' && r.id === 'TC-YOUTH-014') return true;
        return false;
      });
    }

    function applyFacets(list) {
      var f = state.facets;
      return list.filter(function (r) {
        if (f.lifeStage.length > 0) {
          var matchStage = (r.lifeStage || []).some(function (ls) { return f.lifeStage.indexOf(ls) !== -1; });
          if (!matchStage) return false;
        }
        if (f.level.length > 0 && f.level.indexOf(r.ia.level) === -1) return false;
        if (f.availability.length > 0 && f.availability.indexOf(r.ia.availability) === -1) return false;
        if (f.stackable.length > 0) {
          var isFree = r.stackable && r.stackable.allowed === true;
          var key = isFree ? '可同時申請' : '有同時申請限制';
          if (f.stackable.indexOf(key) === -1) return false;
        }
        return true;
      });
    }

    function renderNav() {
      navListEl.innerHTML = '';
      NAV_ITEMS.forEach(function (item) {
        var isCurr = state.view === 'task' && state.activeTaskId === item.id;
        var btn = el('button', {
          type: 'button',
          className: 'nav-link-btn' + (isCurr ? ' is-current' : ''),
          'aria-current': isCurr ? 'page' : null,
          'data-track-zone': 'top-nav',
          'data-track-label': item.label,
          textContent: item.label,
          onClick: function () {
            navigate('task', { taskId: item.id, sub: '全部', resetFacets: true });
          }
        });
        navListEl.appendChild(el('li', null, [btn]));
      });

      var aboutCurr = state.view === 'about';
      navListEl.appendChild(el('li', null, [
        el('button', {
          type: 'button',
          className: 'nav-link-btn' + (aboutCurr ? ' is-current' : ''),
          'aria-current': aboutCurr ? 'page' : null,
          'data-track-zone': 'top-nav',
          'data-track-label': '07 公告與認識我們',
          textContent: '07 公告與認識我們',
          onClick: function () { navigate('about'); }
        })
      ]));
    }

    function renderSearchBox(zone) {
      var form = el('form', {
        className: 'search-bar',
        onSubmit: function (e) {
          e.preventDefault();
          var val = input.value.trim();
          navigate('search', { query: val });
        }
      });
      var label = el('label', { className: 'visually-hidden', for: 'a-search-input', textContent: '搜尋臺中市青年資源關鍵字' });
      var input = el('input', {
        type: 'search',
        id: 'a-search-input',
        value: state.searchQuery,
        placeholder: '輸入需求關鍵字（例如：借錢、房租補貼、免費心理諮商、熱舞社場地）'
      });
      var btn = el('button', {
        type: 'submit',
        className: 'btn-primary',
        'data-track-zone': zone || 'search-input',
        'data-track-label': '搜尋資源',
        textContent: '搜尋'
      });
      form.appendChild(label);
      form.appendChild(input);
      form.appendChild(btn);
      return el('search', null, [form]);
    }

    function renderHome() {
      mainEl.innerHTML = '';
      var hero = el('section', { className: 'wf-surface stack-md' }, [
        el('h1', { textContent: '你想完成什麼目標？依行動任務找臺中青年資源' }),
        el('p', { textContent: '整合臺中市政府各局處與中央部會服務，直接依你要辦理的事情挑選入口，已區分「需還款貸款」與「免還款補助」。' }),
        renderSearchBox('hero-search')
      ]);
      mainEl.appendChild(hero);

      var tasksSec = el('section', { className: 'stack-md', 'aria-labelledby': 'a-top-tasks-h' }, [
        el('h2', { id: 'a-top-tasks-h', textContent: '六大核心行動入口（依需求急迫度排列）' })
      ]);
      var grid = el('div', { className: 'grid-3' });
      NAV_ITEMS.forEach(function (item) {
        var count = itemsForTask(item.id).length;
        grid.appendChild(el('article', { className: 'resource-card' }, [
          el('div', { className: 'resource-card-header' }, [
            el('h3', { textContent: item.label }),
            el('span', { className: 'tag', textContent: count + ' 項資源' })
          ]),
          el('p', { textContent: item.desc }),
          el('div', { className: 'resource-card-actions' }, [
            el('button', {
              type: 'button',
              className: 'btn-primary',
              'data-track-zone': 'hero-task-card',
              'data-track-label': '任務卡：' + item.label,
              textContent: '進入「' + item.label + '」',
              onClick: function () {
                navigate('task', { taskId: item.id, sub: '全部', resetFacets: true });
              }
            })
          ])
        ]));
      });
      tasksSec.appendChild(grid);
      mainEl.appendChild(tasksSec);

      // 補助併領快速入口與年度徵件資源清單
      var utilityRow = el('section', { className: 'grid-2' }, [
        el('div', { className: 'wf-notice stack-sm' }, [
          el('h2', { textContent: '補助「不能同時領」重複請領檢查' }),
          el('p', { textContent: '擔心同時申請租金補貼、就業獎勵或創業補助會重複請領？立即勾選項目比對確認。' }),
          el('button', {
            type: 'button',
            className: 'btn-primary',
            'data-track-zone': 'stacking-tool',
            'data-track-label': '首頁開啟重複請領檢查',
            textContent: '前往補助重複請領檢查',
            onClick: function () { navigate('stacking'); }
          })
        ]),
        el('div', { className: 'wf-box stack-sm' }, [
          el('h2', { textContent: '年度徵件與近期受理關注項目' }),
          el('ul', { className: 'stack-sm' }, state.resources.filter(function (r) {
            return r.ia.availability === '年度徵件／需留意截止期';
          }).map(function (r) {
            return el('li', null, [
              el('button', {
                type: 'button',
                'data-track-zone': 'deadline-board',
                'data-track-label': '徵件項目：' + r.title,
                textContent: '[' + r.ia.availability + '] ' + r.title + '（' + r.bureau + '）',
                onClick: function () { openDetail(r); }
              })
            ]);
          }))
        ])
      ]);
      mainEl.appendChild(utilityRow);
    }

    function renderFacetSidebar(baseList) {
      var aside = el('aside', { className: 'filter-panel stack-sm', 'aria-label': '細部條件篩選' });
      aside.appendChild(el('h2', { textContent: '條件篩選' }));

      var groups = [
        { key: 'lifeStage', title: '適用身分', values: state.meceEnums.lifeStage || [], getter: function (r) { return r.lifeStage || []; } },
        { key: 'level', title: '主辦層級', values: ['臺中市政府', '中央部會'], getter: function (r) { return [r.ia.level]; } },
        { key: 'availability', title: '受理狀態', values: ['受理中', '年度徵件／需留意截止期', '常態開放'], getter: function (r) { return [r.ia.availability]; } },
        { key: 'stackable', title: '能否同時申請', values: ['可同時申請', '有同時申請限制'], getter: function (r) { return [r.stackable && r.stackable.allowed === true ? '可同時申請' : '有同時申請限制']; } }
      ];

      groups.forEach(function (g) {
        var fs = el('fieldset', { className: 'filter-group' }, [
          el('legend', { textContent: g.title })
        ]);
        g.values.forEach(function (val) {
          var cid = 'a-f-' + g.key + '-' + val;
          var count = baseList.filter(function (r) { return g.getter(r).indexOf(val) !== -1; }).length;
          var checked = state.facets[g.key].indexOf(val) !== -1;
          var cb = el('input', {
            type: 'checkbox',
            id: cid,
            checked: checked,
            'data-track-zone': 'facet-sidebar',
            'data-track-label': g.title + '：' + val,
            onChange: function () {
              var arr = state.facets[g.key];
              var pos = arr.indexOf(val);
              if (pos === -1) arr.push(val);
              else arr.splice(pos, 1);
              tracker.trackFilterCombo(state.facets);
              render();
            }
          });
          fs.appendChild(el('label', { className: 'filter-option', for: cid }, [
            cb,
            el('span', { textContent: val }),
            el('span', { className: 'filter-count', textContent: '(' + count + ')' })
          ]));
        });
        aside.appendChild(fs);
      });

      aside.appendChild(el('button', {
        type: 'button',
        'data-track-zone': 'facet-sidebar',
        'data-track-label': '清除全部篩選',
        textContent: '清除篩選條件',
        onClick: function () {
          state.facets = { lifeStage: [], level: [], availability: [], stackable: [] };
          render();
        }
      }));
      return aside;
    }

    function renderTaskView() {
      var navObj = NAV_ITEMS.filter(function (n) { return n.id === state.activeTaskId; })[0] || NAV_ITEMS[0];
      mainEl.innerHTML = '';

      mainEl.appendChild(el('div', { className: 'breadcrumb' }, [
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '麵包屑回首頁',
          textContent: '回首頁',
          onClick: function () { navigate('home', { resetFacets: true }); }
        }),
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '返回上一頁',
          textContent: '返回上一頁',
          onClick: goBack
        }),
        el('span', { textContent: '目前位置：' + navObj.label })
      ]));

      mainEl.appendChild(el('div', { className: 'wf-surface stack-sm' }, [
        el('h1', { textContent: navObj.label }),
        el('p', { textContent: navObj.desc })
      ]));

      var tabStrip = el('div', { className: 'tab-strip', role: 'navigation', 'aria-label': '子分類切換' });
      navObj.subs.forEach(function (subName) {
        tabStrip.appendChild(el('button', {
          type: 'button',
          'aria-pressed': state.activeSub === subName ? 'true' : 'false',
          'data-track-zone': 'sub-tabs',
          'data-track-label': '子分類：' + subName,
          textContent: subName,
          onClick: function () {
            if (subName.indexOf('02-5') === 0) {
              navigate('stacking');
              return;
            }
            state.activeSub = subName;
            render();
          }
        }));
      });
      mainEl.appendChild(tabStrip);

      var baseList = itemsForTask(navObj.id);
      if (state.activeSub !== '全部') {
        baseList = baseList.filter(function (r) {
          if (navObj.id === '04-space' && state.activeSub === '04-3 社會住宅資訊' && r.id === 'TC-YOUTH-014') return true;
          return r.ia.archA && r.ia.archA.l2 === state.activeSub;
        });
      }
      var filtered = applyFacets(baseList);

      var layout = el('div', { className: 'faceted-layout' }, [
        renderFacetSidebar(baseList),
        el('section', { className: 'stack-md' }, [
          el('p', { 'aria-live': 'polite', textContent: '共找到 ' + filtered.length + ' 筆符合資源（原始分類 ' + baseList.length + ' 筆）' }),
          filtered.length === 0
            ? ui.renderEmptyState({
                title: '目前篩選條件沒有符合項目',
                message: '建議取消部分勾選條件，或一鍵清除篩選重新瀏覽。',
                resetLabel: '清除篩選條件',
                trackZone: 'task-empty-state',
                onReset: function () {
                  state.facets = { lifeStage: [], level: [], availability: [], stackable: [] };
                  render();
                }
              })
            : el('div', { className: 'stack-md' }, filtered.map(function (item) {
                return ui.createResourceCard(item, {
                  compareIds: state.compareIds,
                  trackZone: 'task-list-card',
                  onOpenDetail: openDetail,
                  onToggleCompare: toggleCompare
                });
              }))
        ])
      ]);
      mainEl.appendChild(layout);
    }

    function renderSearchView() {
      mainEl.innerHTML = '';
      var q = state.searchQuery.trim();
      var matches = window.TCYouthData.searchResources(state.resources, q);

      mainEl.appendChild(el('div', { className: 'breadcrumb' }, [
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '搜尋返回首頁',
          textContent: '回首頁',
          onClick: function () { navigate('home'); }
        })
      ]));

      mainEl.appendChild(el('h1', { textContent: '全站關鍵字搜尋結果' }));
      mainEl.appendChild(renderSearchBox('search-page'));
      mainEl.appendChild(el('p', { 'aria-live': 'polite', textContent: '關鍵字「' + (q || '全部') + '」共找到 ' + matches.length + ' 筆資源。' }));

      if (matches.length === 0) {
        mainEl.appendChild(ui.renderEmptyState({
          title: '找不到符合「' + q + '」的資源',
          message: '可以改用較短的常用關鍵字，或返回首頁依任務瀏覽。',
          suggestedTerms: ['貸款', '租屋', '心理諮商', '排練'],
          resetLabel: '清除關鍵字並回首頁',
          trackZone: 'search-empty-state',
          onSelectTerm: function (term) {
            navigate('search', { query: term });
          },
          onReset: function () {
            navigate('home', { query: '', resetFacets: true });
          }
        }));
      } else {
        mainEl.appendChild(el('div', { className: 'stack-md' }, matches.map(function (item) {
          return ui.createResourceCard(item, {
            compareIds: state.compareIds,
            trackZone: 'search-result-card',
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
      var hasConflict = analysis.warnings.length > 0;
      dockMount.appendChild(el('aside', { className: 'compare-dock', 'aria-label': '同時申請比對暫存列' }, [
        el('div', { className: 'container compare-dock-inner' }, [
          el('div', null, [
            el('strong', { textContent: '同時申請比對清單：已選 ' + selectedItems.length + ' 項' }),
            el('span', {
              textContent: hasConflict ? ' ｜ [!] 偵測到不能同時領或申請限制提醒，建議開啟比對明細' : ' ｜ 點擊右側按鈕檢視完整併領規則'
            })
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
      else if (state.view === 'task') renderTaskView();
      else if (state.view === 'search') renderSearchView();
      else if (state.view === 'stacking') renderStackingView();
      else if (state.view === 'about') renderAboutView();
      renderCompareDock();
    }

    document.querySelector('[data-nav-home]').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('home', { resetFacets: true });
    });
    document.querySelector('[data-nav-about]').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('about');
    });

    window.addEventListener('tcyouth:taskstart', function () {
      state.compareIds = [];
      state.historyStack = [];
      state.searchQuery = '';
      navigate('home', { skipHistory: true, resetFacets: true });
    });

    window.TCYouthData.loadSSOT('../taichung_youth_resources_ssot.json')
      .then(function (data) {
        state.resources = data.resources;
        state.meceEnums = data.meceEnums;
        render();
      });
  });
})();
