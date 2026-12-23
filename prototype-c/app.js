/**
 * 方案 C｜分面篩選資料庫型（Faceted Classification & Multi-Dimensional Hub）
 */
(function () {
  'use strict';

  var NAV_ITEMS = [
    { id: 'hub', label: '01 全部資源查詢' },
    { id: 'compare', label: '02 補助重複請領檢查' },
    { id: 'guide', label: '03 補助攻略與性質總覽' },
    { id: 'about', label: '04 公告申辦與認識我們' }
  ];

  var PRESETS = [
    {
      id: 'preset-loan',
      label: '創業找低利貸款與息補',
      facets: { nature: ['融資貸款（需還款）'], theme: ['創業與商業'] }
    },
    {
      id: 'preset-rent',
      label: '租屋與育兒免還款補助',
      facets: { nature: ['免還款補助'], theme: ['生活居住與身心健康'] }
    },
    {
      id: 'preset-job',
      label: '待業職訓與就業獎勵金',
      facets: { lifeStage: ['畢業求職', '在職轉職'], theme: ['就業與職能'] }
    },
    {
      id: 'preset-space',
      label: '免費青創基地與社團場地',
      facets: { nature: ['空間進駐與借用'] }
    },
    {
      id: 'preset-deadline',
      label: '年度徵件／需留意截止期項目',
      facets: { availability: ['年度徵件／需留意截止期'] }
    }
  ];

  function emptyFacets() {
    return {
      nature: [],
      lifeStage: [],
      theme: [],
      level: [],
      availability: [],
      stacking: []
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    var ui = window.TCYouthUI;
    var el = ui.el;
    var mainEl = document.getElementById('main-content');
    var navListEl = document.getElementById('primary-nav-list');
    var dockMount = document.getElementById('compare-dock-mount');

    ui.setupResponsiveNav(document.getElementById('nav-toggle-btn'), navListEl);

    var tracker = window.TCYouthTelemetry.createRunner({
      prototype: 'C',
      mountEl: document.getElementById('exp-runner-mount'),
      rootEl: document.getElementById('prototype-root')
    });

    var state = {
      view: 'hub', // 'hub' | 'compare' | 'guide' | 'about'
      displayMode: 'cards', // 'cards' | 'table' | 'location'
      searchQuery: '',
      activePreset: null,
      facets: emptyFacets(),
      filtersExpanded: window.innerWidth >= 960,
      compareIds: [],
      resources: [],
      meceEnums: {}
    };

    var detailCtrl = ui.createDetailDialogController({
      onOpen: function (item) {
        tracker.trackResourceView(item.id, item.title);
      }
    });

    function openDetail(item) {
      detailCtrl.open(item, state.resources, openDetail, toggleCompare, state.compareIds, {
        onTagClick: function (facetKey, value) {
          state.view = 'hub';
          state.facets = emptyFacets();
          if (facetKey === 'nature') {
            var nVal = value === '融資貸款' ? '融資貸款（需還款）' : value;
            state.facets.nature = [nVal];
          } else if (facetKey === 'theme') {
            state.facets.theme = [value];
          } else if (facetKey === 'level') {
            state.facets.level = [value];
          }
          tracker.trackFilterCombo(state.facets);
          render();
        }
      });
    }

    function toggleCompare(item) {
      var idx = state.compareIds.indexOf(item.id);
      if (idx === -1) state.compareIds.push(item.id);
      else state.compareIds.splice(idx, 1);
      render();
    }

    function navigate(nextView) {
      state.view = nextView;
      navListEl.classList.remove('is-open');
      document.getElementById('nav-toggle-btn').setAttribute('aria-expanded', 'false');
      render();
      mainEl.focus();
    }

    function getNatureBucket(r) {
      if (r.resourceType === '融資貸款' || r.id === 'TC-YOUTH-002') return '融資貸款（需還款）';
      return r.resourceType;
    }

    function getStackBucket(r) {
      if (r.stackable && r.stackable.allowed === true) return '可同時申請';
      if (r.stackable && r.stackable.allowed === false) return '不可重複請領';
      return '需符合條件才可併領';
    }

    function matchesFacets(r, facets, excludeKey) {
      if (excludeKey !== 'nature' && facets.nature.length > 0) {
        if (facets.nature.indexOf(getNatureBucket(r)) === -1) return false;
      }
      if (excludeKey !== 'lifeStage' && facets.lifeStage.length > 0) {
        var okStage = (r.lifeStage || []).some(function (s) { return facets.lifeStage.indexOf(s) !== -1; });
        if (!okStage) return false;
      }
      if (excludeKey !== 'theme' && facets.theme.length > 0) {
        if (facets.theme.indexOf(r.ia.theme) === -1) return false;
      }
      if (excludeKey !== 'level' && facets.level.length > 0) {
        if (facets.level.indexOf(r.ia.level) === -1) return false;
      }
      if (excludeKey !== 'availability' && facets.availability.length > 0) {
        if (facets.availability.indexOf(r.ia.availability) === -1) return false;
      }
      if (excludeKey !== 'stacking' && facets.stacking.length > 0) {
        if (facets.stacking.indexOf(getStackBucket(r)) === -1) return false;
      }
      return true;
    }

    function matchesQuery(r, q) {
      if (!q) return true;
      var hay = [r.title, r.bureau, r.summary, r.resourceType, (r.lifeStage || []).join(' '), (r.ia.keywords || []).join(' '), r.ia.location || ''].join(' ').toLowerCase();
      return hay.indexOf(q.toLowerCase()) !== -1;
    }

    function renderNav() {
      navListEl.innerHTML = '';
      NAV_ITEMS.forEach(function (item) {
        var isCurr = state.view === item.id;
        navListEl.appendChild(el('li', null, [
          el('button', {
            type: 'button',
            className: 'nav-link-btn' + (isCurr ? ' is-current' : ''),
            'aria-current': isCurr ? 'page' : null,
            'data-track-zone': 'top-nav',
            'data-track-label': item.label,
            textContent: item.label,
            onClick: function () { navigate(item.id); }
          })
        ]));
      });
    }

    function countSelectedFacets(facets) {
      return Object.keys(facets).reduce(function (sum, key) {
        return sum + (Array.isArray(facets[key]) ? facets[key].length : 0);
      }, 0);
    }

    function renderHub() {
      mainEl.innerHTML = '';
      var q = state.searchQuery.trim();
      var queryFiltered = window.TCYouthData.searchResources(state.resources, q);

      var topBox = el('section', { className: 'wf-surface stack-md' }, [
        el('h1', { textContent: '全站青年資源查詢（多條件即時篩選）' }),
        el('p', { textContent: '可輸入關鍵字、點選熱門快速篩選組合，或於左側勾選多個條件交集查詢。' })
      ]);

      var searchForm = el('form', {
        className: 'search-bar',
        onSubmit: function (e) { e.preventDefault(); render(); }
      });
      var sLabel = el('label', { className: 'visually-hidden', for: 'c-search-input', textContent: '即時篩選關鍵字' });
      var sInput = el('input', {
        type: 'search',
        id: 'c-search-input',
        value: state.searchQuery,
        placeholder: '即時篩選關鍵字（例如：租金、心理諮商、排練、地方創生融資）',
        onInput: function () {
          state.searchQuery = sInput.value;
          renderResultsOnly();
        }
      });
      var sBtn = el('button', {
        type: 'submit',
        className: 'btn-primary',
        'data-track-zone': 'search-input',
        'data-track-label': '探索庫搜尋',
        textContent: '套用關鍵字'
      });
      searchForm.appendChild(sLabel);
      searchForm.appendChild(sInput);
      searchForm.appendChild(sBtn);
      topBox.appendChild(el('search', null, [searchForm]));

      var presetWrap = el('div', { className: 'stack-sm' }, [
        el('strong', { className: 'resource-card-meta', textContent: '熱門快速篩選組合：' })
      ]);
      var presetRow = el('div', { className: 'chip-row' });
      PRESETS.forEach(function (p) {
        presetRow.appendChild(el('button', {
          type: 'button',
          'aria-pressed': state.activePreset === p.id ? 'true' : 'false',
          'data-track-zone': 'preset-chip',
          'data-track-label': '預設組合：' + p.label,
          textContent: p.label,
          onClick: function () {
            if (state.activePreset === p.id) {
              state.activePreset = null;
              state.facets = emptyFacets();
            } else {
              state.activePreset = p.id;
              state.facets = Object.assign(emptyFacets(), JSON.parse(JSON.stringify(p.facets)));
              tracker.trackFilterCombo(state.facets);
            }
            render();
          }
        }));
      });
      presetRow.appendChild(el('button', {
        type: 'button',
        'data-backtrack': '',
        'data-track-zone': 'preset-chip',
        'data-track-label': '清除全部條件',
        textContent: '清除全部篩選',
        onClick: function () {
          state.activePreset = null;
          state.searchQuery = '';
          state.facets = emptyFacets();
          render();
        }
      }));
      presetWrap.appendChild(presetRow);
      topBox.appendChild(presetWrap);
      mainEl.appendChild(topBox);

      // 雙欄主探索區（行動／平板斷點預設折疊多條件篩選，桌機預設展開）
      var layout = el('div', { className: 'faceted-layout' });
      var selectedCount = countSelectedFacets(state.facets);
      var aside = el('details', {
        className: 'wf-details',
        'aria-label': '多條件篩選',
        open: state.filtersExpanded ? true : false,
        onToggle: function () {
          state.filtersExpanded = aside.open;
        }
      }, [
        el('summary', {
          textContent: '多條件篩選（已套用 ' + selectedCount + ' 項條件）'
        })
      ]);
      var asideBody = el('div', { className: 'wf-details-body stack-sm' });

      var facetDefs = [
        {
          key: 'nature',
          title: '資源性質',
          values: ['融資貸款（需還款）', '免還款補助', '空間進駐與借用', '課程培訓', '諮詢服務', '公共參與'],
          getter: function (r) { return [getNatureBucket(r)]; }
        },
        {
          key: 'lifeStage',
          title: '適用身分',
          values: state.meceEnums.lifeStage || [],
          getter: function (r) { return r.lifeStage || []; }
        },
        {
          key: 'theme',
          title: '主題領域',
          values: ['創業與商業', '就業與職能', '公共參與與地方創生', '生活居住與身心健康'],
          getter: function (r) { return [r.ia.theme]; }
        },
        {
          key: 'level',
          title: '主辦單位層級',
          values: ['臺中市政府', '中央部會'],
          getter: function (r) { return [r.ia.level]; }
        },
        {
          key: 'availability',
          title: '受理狀態',
          values: ['受理中', '年度徵件／需留意截止期', '常態開放'],
          getter: function (r) { return [r.ia.availability]; }
        },
        {
          key: 'stacking',
          title: '同時申請限制',
          values: ['可同時申請', '需符合條件才可併領', '不可重複請領'],
          getter: function (r) { return [getStackBucket(r)]; }
        }
      ];

      facetDefs.forEach(function (fd) {
        var fs = el('fieldset', { className: 'filter-group' }, [
          el('legend', { textContent: fd.title })
        ]);
        fd.values.forEach(function (val) {
          var cid = 'c-f-' + fd.key + '-' + val;
          // 動態即時件數：計算套用「其他 5 個分面」後此選項有多少項目
          var count = queryFiltered.filter(function (r) {
            return matchesFacets(r, state.facets, fd.key) && fd.getter(r).indexOf(val) !== -1;
          }).length;
          var checked = state.facets[fd.key].indexOf(val) !== -1;
          var cb = el('input', {
            type: 'checkbox',
            id: cid,
            checked: checked,
            'data-track-zone': 'facet-sidebar',
            'data-track-label': fd.title + '：' + val,
            onChange: function () {
              state.activePreset = null;
              var arr = state.facets[fd.key];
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
        asideBody.appendChild(fs);
      });
      aside.appendChild(asideBody);

      var rightCol = el('section', { id: 'c-results-col', className: 'stack-md' });
      layout.appendChild(aside);
      layout.appendChild(rightCol);
      mainEl.appendChild(layout);
      renderResultsOnly();
    }

    function renderResultsOnly() {
      var rightCol = document.getElementById('c-results-col');
      if (!rightCol) return;
      rightCol.innerHTML = '';

      var q = state.searchQuery.trim();
      var finalItems = window.TCYouthData.searchResources(state.resources, q)
        .filter(function (r) { return matchesFacets(r, state.facets, null); });

      var toolbar = el('div', { style: 'display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;' }, [
        el('p', { 'aria-live': 'polite', textContent: '篩選結果：共 ' + finalItems.length + ' 筆（總資料庫 ' + state.resources.length + ' 筆）' }),
        el('div', { className: 'chip-row', role: 'group', 'aria-label': '切換檢視方式' }, [
          el('button', {
            type: 'button',
            'aria-pressed': state.displayMode === 'cards' ? 'true' : 'false',
            'data-track-zone': 'view-switcher',
            'data-track-label': '切換卡片清單',
            textContent: '卡片清單',
            onClick: function () { state.displayMode = 'cards'; renderResultsOnly(); }
          }),
          el('button', {
            type: 'button',
            'aria-pressed': state.displayMode === 'table' ? 'true' : 'false',
            'data-track-zone': 'view-switcher',
            'data-track-label': '切換表格比較',
            textContent: '表格比較',
            onClick: function () { state.displayMode = 'table'; renderResultsOnly(); }
          }),
          el('button', {
            type: 'button',
            'aria-pressed': state.displayMode === 'location' ? 'true' : 'false',
            'data-track-zone': 'view-switcher',
            'data-track-label': '切換據點區域檢視',
            textContent: '據點與區域檢視',
            onClick: function () { state.displayMode = 'location'; renderResultsOnly(); }
          })
        ])
      ]);
      rightCol.appendChild(toolbar);

      if (finalItems.length === 0) {
        rightCol.appendChild(ui.renderEmptyState({
          title: '目前條件交集為 0 筆結果',
          message: '你勾選的條件組合或關鍵字沒有同時符合的計畫，建議改用常用關鍵字或重設條件重試。',
          suggestedTerms: ['貸款', '租屋', '心理諮商', '排練'],
          resetLabel: '重設全部篩選條件',
          trackZone: 'zero-result-reset',
          onSelectTerm: function (term) {
            state.activePreset = null;
            state.facets = emptyFacets();
            state.searchQuery = term;
            render();
          },
          onReset: function () {
            state.activePreset = null;
            state.searchQuery = '';
            state.facets = emptyFacets();
            render();
          }
        }));
        return;
      }

      if (state.displayMode === 'cards') {
        rightCol.appendChild(el('div', { className: 'stack-md' }, finalItems.map(function (item) {
          return ui.createResourceCard(item, {
            compareIds: state.compareIds,
            trackZone: 'faceted-card',
            onOpenDetail: openDetail,
            onToggleCompare: toggleCompare
          });
        })));
      } else if (state.displayMode === 'table') {
        var wrap = el('div', { className: 'table-wrapper', tabindex: '0', role: 'region', 'aria-label': '資源條件比較表' });
        var tbl = el('table', { className: 'wf-table stack-mobile' }, [
          el('caption', { textContent: '篩選結果結構化比較（共 ' + finalItems.length + ' 筆）' }),
          el('thead', null, [
            el('tr', null, [
              el('th', { scope: 'col', textContent: '資源名稱' }),
              el('th', { scope: 'col', textContent: '主責機關' }),
              el('th', { scope: 'col', textContent: '性質與還款' }),
              el('th', { scope: 'col', textContent: '同時申請說明' }),
              el('th', { scope: 'col', textContent: '操作' })
            ])
          ])
        ]);
        var tb = el('tbody');
        finalItems.forEach(function (item) {
          tb.appendChild(el('tr', null, [
            el('th', { scope: 'row', textContent: item.title }),
            el('td', { 'data-label': '主責機關', textContent: item.bureau }),
            el('td', { 'data-label': '性質', textContent: item.ia.repayment || item.resourceType }),
            el('td', { 'data-label': '同時申請說明', textContent: item.stackLabel }),
            el('td', { 'data-label': '操作' }, [
              el('button', {
                type: 'button',
                textContent: '詳情',
                onClick: function () { openDetail(item); }
              })
            ])
          ]));
        });
        tbl.appendChild(tb);
        wrap.appendChild(tbl);
        rightCol.appendChild(wrap);
      } else {
        // 據點與區域檢視
        var locGroups = {};
        finalItems.forEach(function (item) {
          var loc = item.ia.location || '全臺中市適用';
          if (!locGroups[loc]) locGroups[loc] = [];
          locGroups[loc].push(item);
        });
        Object.keys(locGroups).forEach(function (locName) {
          var sec = el('section', { className: 'wf-box stack-sm' }, [
            el('h2', { textContent: '場域／適用區域：' + locName + '（' + locGroups[locName].length + ' 項）' })
          ]);
          locGroups[locName].forEach(function (item) {
            sec.appendChild(ui.createResourceCard(item, {
              compareIds: state.compareIds,
              trackZone: 'location-card',
              onOpenDetail: openDetail,
              onToggleCompare: toggleCompare
            }));
          });
          rightCol.appendChild(sec);
        });
      }
    }

    function renderCompareView() {
      mainEl.innerHTML = '';
      mainEl.appendChild(el('div', { className: 'breadcrumb' }, [
        el('button', {
          type: 'button',
          'data-backtrack': '',
          'data-track-zone': 'breadcrumb',
          'data-track-label': '比對頁回全站查詢',
          textContent: '回到全站資源查詢',
          onClick: function () { navigate('hub'); }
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

    function renderGuideView() {
      mainEl.innerHTML = '';
      mainEl.appendChild(el('h1', { textContent: '補助攻略與「貸款 vs. 免還款補助」詞彙對照' }));
      mainEl.appendChild(el('div', { className: 'grid-2' }, [
        el('article', { className: 'wf-surface stack-sm' }, [
          el('h2', { textContent: '一、需還款融資貸款 vs. 免還款補助' }),
          el('p', { textContent: '「青年創業貸款」與「國發基金地方創生振興融資」均屬於低利融資貸款（需償還本金），請勿與 SBIR 研發補助、租屋補貼或就業獎勵金等免還款項目混淆。' })
        ]),
        el('article', { className: 'wf-surface stack-sm' }, [
          el('h2', { textContent: '二、中央與地方同性質補助常不能同時領' }),
          el('p', { textContent: '臺中市地方租金補貼／社會住宅承租與中央 300 億元擴大租金補貼不能同時領取；臺中市青年就業獎勵金也不能與中央同性質獎勵金重複申請，申請前請先使用比對檢查。' })
        ])
      ]));
      mainEl.appendChild(el('button', {
        type: 'button',
        className: 'btn-primary',
        'data-track-zone': 'guide-page',
        'data-track-label': '攻略頁開啟重複請領檢查',
        textContent: '立即使用補助重複請領檢查',
        onClick: function () { navigate('compare'); }
      }));
    }

    function renderAboutView() {
      mainEl.innerHTML = '';
      var box = el('div', { className: 'stack-md' });
      ui.renderAboutSection(box, state.resources, openDetail);
      mainEl.appendChild(box);
    }

    function renderCompareDock() {
      dockMount.innerHTML = '';
      if (state.view === 'compare') return;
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
              onClick: function () { navigate('compare'); }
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
      if (state.view === 'hub') renderHub();
      else if (state.view === 'compare') renderCompareView();
      else if (state.view === 'guide') renderGuideView();
      else if (state.view === 'about') renderAboutView();
      renderCompareDock();
    }

    document.querySelector('[data-nav-home]').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('hub');
    });
    document.querySelector('[data-nav-about]').addEventListener('click', function (e) {
      e.preventDefault();
      navigate('about');
    });

    window.addEventListener('tcyouth:taskstart', function () {
      state.compareIds = [];
      state.activePreset = null;
      state.searchQuery = '';
      state.displayMode = 'cards';
      state.facets = emptyFacets();
      navigate('hub');
    });

    window.TCYouthData.loadSSOT('../taichung_youth_resources_ssot.json')
      .then(function (data) {
        state.resources = data.resources;
        state.meceEnums = data.meceEnums;
        render();
      });
  });
})();
