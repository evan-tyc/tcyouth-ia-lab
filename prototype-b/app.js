/**
 * 方案 B｜生命階段與身分情境型（Life-Stage & Persona-Driven Architecture）
 */
(function () {
  'use strict';

  var PERSONA_HUBS = [
    {
      id: 'student',
      label: '01 在學青年',
      stages: ['在校生'],
      desc: '高中職與大專校院在學學生專屬：公部門見習、校園創業計畫、社團免費場地與文化點數。',
      stackTip: false
    },
    {
      id: 'jobseeker',
      label: '02 求職與轉職',
      stages: ['畢業求職', '在職轉職'],
      desc: '應屆畢業生與求職／轉職青年：就業獎勵金、產業新尖兵職訓、租屋補貼與免費心理諮商。',
      stackTip: true
    },
    {
      id: 'founder',
      label: '03 創業與新創',
      stages: ['創業初期'],
      desc: '創業籌備與新創團隊一條龍：低利貸款、利息補貼、研發補助、青創基地進駐與免費業師。',
      stackTip: false
    },
    {
      id: 'family',
      label: '04 成家與在地生活',
      stages: ['成家育兒'],
      desc: '在臺中租屋、購屋成家與育兒生活：社會住宅、中央與地方租金補貼、生育津貼與身心支持。',
      stackTip: true
    },
    {
      id: 'civic',
      label: '05 公共與創生行動者',
      stages: ['公共參與'],
      desc: '青諮委員遴選、社區營造、地方創生行動補助與振興低利融資專案。',
      stackTip: false
    }
  ];

  var NATURE_VALUES = ['免還款補助', '融資貸款', '空間進駐與借用', '課程培訓', '諮詢服務', '公共參與'];

  document.addEventListener('DOMContentLoaded', function () {
    var ui = window.TCYouthUI;
    var el = ui.el;
    var mainEl = document.getElementById('main-content');
    var navListEl = document.getElementById('primary-nav-list');
    var dockMount = document.getElementById('compare-dock-mount');

    ui.setupResponsiveNav(document.getElementById('nav-toggle-btn'), navListEl);

    var tracker = window.TCYouthTelemetry.createRunner({
      prototype: 'B',
      mountEl: document.getElementById('exp-runner-mount'),
      rootEl: document.getElementById('prototype-root')
    });

    var state = {
      view: 'home', // 'home' | 'hub' | 'search' | 'stacking' | 'about'
      activeHubId: 'student',
      searchQuery: '',
      filters: {
        nature: [],
        level: [],
        availability: []
      },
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
      var checklist = [
        '確認目前身分符合：' + (item.lifeStage || []).join(' 或 '),
        '確認經費／服務性質：' + (item.ia.repayment || item.resourceType),
        '已檢視主責機關（' + item.bureau + '）與併領規則限制'
      ];
      detailCtrl.open(item, state.resources, openDetail, toggleCompare, state.compareIds, {
        checklist: checklist
      });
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
          activeHubId: state.activeHubId,
          searchQuery: state.searchQuery
        });
      }
      state.view = nextView;
      if (opts.hubId) state.activeHubId = opts.hubId;
      if (opts.query !== undefined) state.searchQuery = opts.query;
      if (opts.resetFilters) {
        state.filters = { nature: [], level: [], availability: [] };
      }
      navListEl.classList.remove('is-open');
      document.getElementById('nav-toggle-btn').setAttribute('aria-expanded', 'false');
      render();
      mainEl.focus();
    }

    function goBack() {
      var prev = state.historyStack.pop();
      if (!prev) {
        navigate('home', { skipHistory: true, resetFilters: true });
        return;
      }
      state.view = prev.view;
      state.activeHubId = prev.activeHubId;
      state.searchQuery = prev.searchQuery;
      render();
    }

    function resourcesForHub(hub) {
      return state.resources.filter(function (r) {
        return (r.lifeStage || []).some(function (ls) {
          return hub.stages.indexOf(ls) !== -1;
        });
      });
    }

    function isPolyInHub(r, hub) {
      return r.ia && r.ia.archB && hub.stages.indexOf(r.ia.archB.primary) === -1;
    }

    function applyHubFilters(list) {
      var f = state.filters;
      return list.filter(function (r) {
        if (f.nature.length > 0 && f.nature.indexOf(r.resourceType) === -1) return false;
        if (f.level.length > 0 && f.level.indexOf(r.ia.level) === -1) return false;
        if (f.availability.length > 0 && f.availability.indexOf(r.ia.availability) === -1) return false;
        return true;
      });
    }

    function renderNav() {
      navListEl.innerHTML = '';
      PERSONA_HUBS.forEach(function (hub) {
        var isCurr = state.view === 'hub' && state.activeHubId === hub.id;
        navListEl.appendChild(el('li', null, [
          el('button', {
            type: 'button',
            className: 'nav-link-btn' + (isCurr ? ' is-current' : ''),
            'aria-current': isCurr ? 'page' : null,
            'data-track-zone': 'top-nav',
            'data-track-label': hub.label,
            textContent: hub.label,
            onClick: function () {
              navigate('hub', { hubId: hub.id, resetFilters: true });
            }
          })
        ]));
      });

      var aboutCurr = state.view === 'about';
      navListEl.appendChild(el('li', null, [
        el('button', {
          type: 'button',
          className: 'nav-link-btn' + (aboutCurr ? ' is-current' : ''),
          'aria-current': aboutCurr ? 'page' : null,
          'data-track-zone': 'top-nav',
          'data-track-label': '06 全站資源索引與認識我們',
          textContent: '06 全站索引與認識我們',
          onClick: function () { navigate('about'); }
        })
      ]));
    }

    function renderSearchBox(zone) {
      var form = el('form', {
        className: 'search-bar',
        onSubmit: function (e) {
          e.preventDefault();
          navigate('search', { query: input.value.trim() });
        }
      });
      var label = el('label', { className: 'visually-hidden', for: 'b-search-input', textContent: '搜尋資源關鍵字' });
      var input = el('input', {
        type: 'search',
        id: 'b-search-input',
        value: state.searchQuery,
        placeholder: '直接搜尋資源名稱或需求（例如：心理諮商、青創空間、租屋補貼）'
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
      mainEl.appendChild(el('section', { className: 'wf-surface stack-md' }, [
        el('h1', { textContent: '你現在處於哪個人生階段？依身分一次看懂可申請的跨局處資源' }),
        el('p', { textContent: '不用先背政府局處或補助名稱，選擇你目前的身分階段，即可瀏覽專屬資源與多階段皆可申請的福利。' }),
        renderSearchBox('hero-search')
      ]));

      var hubSection = el('section', { className: 'stack-md', 'aria-labelledby': 'b-stages-h' }, [
        el('h2', { id: 'b-stages-h', textContent: '五大生命階段與身分專區（含代表性資源預覽）' })
      ]);
      var grid = el('div', { className: 'grid-2' });

      PERSONA_HUBS.forEach(function (hub) {
        var list = resourcesForHub(hub);
        var previews = list.slice(0, 3);
        var ul = el('ul', { className: 'stack-sm' });
        previews.forEach(function (p) {
          ul.appendChild(el('li', { className: 'resource-card-meta', textContent: '・' + p.title + '（' + p.resourceType + '）' }));
        });

        grid.appendChild(el('article', { className: 'resource-card' }, [
          el('div', { className: 'resource-card-header' }, [
            el('h3', { textContent: hub.label }),
            el('span', { className: 'tag', textContent: '收錄 ' + list.length + ' 項' })
          ]),
          el('p', { textContent: hub.desc }),
          el('div', { className: 'wf-surface stack-sm' }, [
            el('strong', { className: 'resource-card-meta', textContent: '此階段代表性資源：' }),
            ul
          ]),
          el('div', { className: 'resource-card-actions' }, [
            el('button', {
              type: 'button',
              className: 'btn-primary',
              'data-track-zone': 'life-stage-card',
              'data-track-label': '身分大卡：' + hub.label,
              textContent: '進入「' + hub.label + '」專區',
              onClick: function () {
                navigate('hub', { hubId: hub.id, resetFilters: true });
              }
            })
          ])
        ]));
      });
      hubSection.appendChild(grid);
      mainEl.appendChild(hubSection);

      // 常用快速查詢工具
      var crossTools = el('section', { className: 'wf-notice stack-sm' }, [
        el('h2', { textContent: '常用快速查詢工具' }),
        el('p', { textContent: '不論你目前處於哪個身分階段，以下常用功能皆可直接開啟查詢：' }),
        el('div', { className: 'chip-row' }, [
          el('button', {
            type: 'button',
            className: 'btn-primary',
            'data-track-zone': 'cross-identity-tools',
            'data-track-label': '常用工具：補助重複請領對照表',
            textContent: '補助重複請領對照表',
            onClick: function () { navigate('stacking'); }
          }),
          el('button', {
            type: 'button',
            'data-track-zone': 'cross-identity-tools',
            'data-track-label': '跨身分工具：15–45 歲免費心理諮商',
            textContent: '15–45 歲免費心理諮商（每人 3 次）',
            onClick: function () {
              var mh = state.resources.filter(function (r) { return r.id === 'TC-YOUTH-017'; })[0];
              if (mh) openDetail(mh);
            }
          }),
          el('button', {
            type: 'button',
            'data-track-zone': 'cross-identity-tools',
            'data-track-label': '跨身分工具：300 億中央租屋補貼',
            textContent: '300 億元中央擴大租金補貼（青年加碼）',
            onClick: function () {
              var rent = state.resources.filter(function (r) { return r.id === 'TC-YOUTH-015'; })[0];
              if (rent) openDetail(rent);
            }
          })
        ])
      ]);
      mainEl.appendChild(crossTools);
    }

    function renderHubFilterBar(hubItems) {
      var wrap = el('section', { className: 'filter-panel stack-sm', 'aria-label': '專區內資源性質與條件快篩' });
      wrap.appendChild(el('h2', { textContent: '專區內快速篩選（多選篩選條件）' }));

      var groups = [
        { key: 'nature', title: '資源性質', values: NATURE_VALUES, getter: function (r) { return r.resourceType; } },
        { key: 'level', title: '主辦層級', values: ['臺中市政府', '中央部會'], getter: function (r) { return r.ia.level; } },
        { key: 'availability', title: '受理狀態', values: ['受理中', '年度徵件／需留意截止期', '常態開放'], getter: function (r) { return r.ia.availability; } }
      ];

      groups.forEach(function (g) {
        var fs = el('fieldset', { className: 'filter-group' }, [
          el('legend', { textContent: g.title })
        ]);
        var row = el('div', { className: 'chip-row' });
        g.values.forEach(function (val) {
          var cid = 'b-f-' + g.key + '-' + val;
          var count = hubItems.filter(function (r) { return g.getter(r) === val; }).length;
          if (count === 0) return;
          var checked = state.filters[g.key].indexOf(val) !== -1;
          var cb = el('input', {
            type: 'checkbox',
            id: cid,
            checked: checked,
            'data-track-zone': 'persona-facet-filter',
            'data-track-label': g.title + '：' + val,
            onChange: function () {
              var arr = state.filters[g.key];
              var pos = arr.indexOf(val);
              if (pos === -1) arr.push(val);
              else arr.splice(pos, 1);
              tracker.trackFilterCombo(state.filters);
              render();
            }
          });
          row.appendChild(el('label', { className: 'filter-option', for: cid }, [
            cb,
            el('span', { textContent: val + ' (' + count + ')' })
          ]));
        });
        fs.appendChild(row);
        wrap.appendChild(fs);
      });

      wrap.appendChild(el('button', {
        type: 'button',
        'data-track-zone': 'persona-facet-filter',
        'data-track-label': '重設專區篩選',
        textContent: '清除篩選條件',
        onClick: function () {
          state.filters = { nature: [], level: [], availability: [] };
          render();
        }
      }));
      return wrap;
    }

    function renderHubView() {
      var hub = PERSONA_HUBS.filter(function (h) { return h.id === state.activeHubId; })[0] || PERSONA_HUBS[0];
      var hubItems = resourcesForHub(hub);
      var filtered = applyHubFilters(hubItems);

      mainEl.innerHTML = '';
      mainEl.appendChild(el('div', { className: 'breadcrumb' }, [
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '麵包屑回首頁',
          textContent: '回首頁',
          onClick: function () { navigate('home', { resetFilters: true }); }
        }),
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '返回上一頁',
          textContent: '返回上一頁',
          onClick: goBack
        }),
        el('span', { textContent: '目前階段：' + hub.label })
      ]));

      mainEl.appendChild(el('section', { className: 'wf-surface stack-sm' }, [
        el('h1', { textContent: hub.label + '專區' }),
        el('p', { textContent: hub.desc })
      ]));

      if (hub.stackTip) {
        mainEl.appendChild(el('section', { className: 'wf-notice stack-sm' }, [
          el('h2', { textContent: '申請提醒：補助「能否同時申請」檢查' }),
          el('p', { textContent: '租屋補貼（地方與中央）及就業獎勵金常有不能重複領取的規定，建議先使用比對表確認資格。' }),
          el('button', {
            type: 'button',
            className: 'btn-primary',
            'data-track-zone': 'hub-stack-banner',
            'data-track-label': '專區置頂開啟重複請領檢查',
            textContent: '開啟補助重複請領對照表',
            onClick: function () { navigate('stacking'); }
          })
        ]));
      }

      mainEl.appendChild(renderHubFilterBar(hubItems));
      mainEl.appendChild(el('p', {
        'aria-live': 'polite',
        textContent: '目前顯示 ' + filtered.length + ' 筆適用「' + hub.label + '」的資源（專區共收錄 ' + hubItems.length + ' 筆）'
      }));

      if (filtered.length === 0) {
        mainEl.appendChild(ui.renderEmptyState({
          title: '目前篩選條件沒有符合項目',
          message: '建議調整上方勾選條件，或一鍵清除專區篩選重新瀏覽。',
          resetLabel: '清除篩選條件',
          trackZone: 'hub-empty-state',
          onReset: function () {
            state.filters = { nature: [], level: [], availability: [] };
            render();
          }
        }));
        return;
      }

      // 依手冊 B 權重順序分組（強制明確切分「需還款貸款」與「免還款補助」）
      var buckets = [
        { title: '第一順位｜免還款補助與津貼（無須償還）', items: [] },
        { title: '第二順位｜融資貸款與利息減輕（須留意還款或前置核貸條件）', items: [] },
        { title: '第三順位｜實體空間進駐、免費場地與職訓實習', items: [] },
        { title: '第四順位｜免費顧問諮詢、心理支持與公共參與', items: [] }
      ];

      filtered.forEach(function (r) {
        if (r.resourceType === '融資貸款' || r.id === 'TC-YOUTH-002') {
          buckets[1].items.push(r);
        } else if (r.resourceType === '免還款補助') {
          buckets[0].items.push(r);
        } else if (r.resourceType === '空間進駐與借用' || r.resourceType === '課程培訓') {
          buckets[2].items.push(r);
        } else {
          buckets[3].items.push(r);
        }
      });

      buckets.forEach(function (b) {
        if (b.items.length === 0) return;
        var sec = el('section', { className: 'stack-md' }, [
          el('h2', { textContent: b.title + '（' + b.items.length + ' 項）' })
        ]);
        b.items.forEach(function (item) {
          var card = ui.createResourceCard(item, {
            compareIds: state.compareIds,
            trackZone: 'persona-list-card',
            onOpenDetail: openDetail,
            onToggleCompare: toggleCompare
          });
          if (isPolyInHub(item, hub)) {
            card.insertBefore(
              el('p', { className: 'resource-card-meta', textContent: '[多階段皆可申請] 此項目同時適用於：' + (item.lifeStage || []).join('、') }),
              card.firstChild.nextSibling
            );
          }
          sec.appendChild(card);
        });
        mainEl.appendChild(sec);
      });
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
      mainEl.appendChild(el('p', { 'aria-live': 'polite', textContent: '搜尋「' + (q || '全部') + '」共找到 ' + matches.length + ' 筆資源。' }));
      if (matches.length === 0) {
        mainEl.appendChild(ui.renderEmptyState({
          title: '找不到符合「' + q + '」的資源',
          message: '可以改用較短的常用關鍵字，或返回首頁依生命階段瀏覽。',
          suggestedTerms: ['貸款', '租屋', '心理諮商', '排練'],
          resetLabel: '清除關鍵字並回首頁',
          trackZone: 'search-empty-state',
          onSelectTerm: function (term) {
            navigate('search', { query: term });
          },
          onReset: function () {
            navigate('home', { query: '', resetFilters: true });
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
          'data-track-label': '全站索引返回首頁',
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
      else if (state.view === 'hub') renderHubView();
      else if (state.view === 'search') renderSearchView();
      else if (state.view === 'stacking') renderStackingView();
      else if (state.view === 'about') renderAboutView();
      renderCompareDock();
    }

    document.querySelector('[data-nav-home]').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('home', { resetFilters: true });
    });
    document.querySelector('[data-nav-about]').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('about');
    });

    window.addEventListener('tcyouth:taskstart', function () {
      state.compareIds = [];
      state.historyStack = [];
      state.searchQuery = '';
      navigate('home', { skipHistory: true, resetFilters: true });
    });

    window.TCYouthData.loadSSOT('../taichung_youth_resources_ssot.json')
      .then(function (data) {
        state.resources = data.resources;
        render();
      });
  });
})();
