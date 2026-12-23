/**
 * 臺中市青年資源導流平台｜共用無障礙 UI 元件庫
 * 全面使用 DOM API（createElement / textContent），支援原生 <dialog> 詳情檢視、併領收藏比對列與 RWD 導覽。
 */
(function (global) {
  'use strict';

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'className') node.className = attrs[k];
        else if (k === 'textContent') node.textContent = attrs[k];
        else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        } else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) {
          node.setAttribute(k, attrs[k] === true ? '' : String(attrs[k]));
        }
      });
    }
    if (Array.isArray(children)) {
      children.forEach(function (c) {
        if (c === null || c === undefined) return;
        if (typeof c === 'string') node.appendChild(document.createTextNode(c));
        else node.appendChild(c);
      });
    }
    return node;
  }

  /**
   * 確保原生 <dialog closedby="any"> 在 Safari / 舊版瀏覽器亦有 pointer 外側關閉降級處理
   */
  function setupDialogLightDismiss(dialog) {
    if (!dialog || dialog.dataset.lightDismissBound) return;
    dialog.dataset.lightDismissBound = '1';
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      var outside = function (e) {
        var r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      var pressedOutside = false;
      dialog.addEventListener('pointerdown', function (e) {
        pressedOutside = outside(e);
      });
      dialog.addEventListener('pointerup', function (e) {
        if (pressedOutside && outside(e)) dialog.close();
      });
    }
  }

  function createResourceCard(item, opts) {
    opts = opts || {};
    var inCompare = (opts.compareIds || []).indexOf(item.id) !== -1;
    var stackBadgeText = item.stackable && item.stackable.allowed === false
      ? '[!] 不可重複請領'
      : item.stackable && item.stackable.allowed === 'conditional'
        ? '[?] 需符合條件才可併領'
        : '[+] 可同時申請';

    var tags = el('div', { className: 'chip-row' }, [
      el('span', { className: 'tag tag-inverse', textContent: item.resourceType }),
      (item.ia && item.ia.level) ? el('span', { className: 'tag', textContent: item.ia.level }) : null,
      el('span', { className: 'tag', textContent: item.ia.repayment || item.resourceType }),
      el('span', { className: 'tag tag-dashed', textContent: stackBadgeText })
    ]);

    var lifeText = (item.lifeStage || []).join('、');
    var metaLine = el('p', {
      className: 'resource-card-meta',
      textContent: '主責機關：' + item.bureau + '（' + (item.ia.level || '') + '）｜適用：' + lifeText + '｜狀態：' + (item.ia.availability || '常態開放')
    });

    var detailBtn = el('button', {
      type: 'button',
      className: 'btn-primary',
      'data-track-zone': opts.trackZone || 'resource-card',
      'data-track-label': '查看詳情：' + item.title,
      textContent: '查看申請資訊與規則',
      onClick: function () {
        if (typeof opts.onOpenDetail === 'function') opts.onOpenDetail(item);
      }
    });

    var compareBtn = el('button', {
      type: 'button',
      'aria-pressed': inCompare ? 'true' : 'false',
      'data-track-zone': opts.trackZone || 'resource-card',
      'data-track-label': (inCompare ? '移出比對：' : '加入同時申請比對：') + item.title,
      textContent: inCompare ? '已加入比對' : '+ 加入同時申請比對',
      onClick: function () {
        if (typeof opts.onToggleCompare === 'function') opts.onToggleCompare(item);
      }
    });

    return el('article', { className: 'resource-card', 'data-resource-id': item.id }, [
      el('div', { className: 'resource-card-header' }, [
        el('h3', { textContent: item.title }),
        tags
      ]),
      metaLine,
      el('p', { textContent: item.summary }),
      el('div', { className: 'resource-card-actions' }, [
        detailBtn,
        compareBtn,
        el('a', {
          href: item.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          'data-track-zone': opts.trackZone || 'resource-card',
          'data-track-label': '外連原局處：' + item.title,
          textContent: '前往原主責局處網站（另開新頁）'
        })
      ])
    ]);
  }

  /**
   * 建置並管理資源詳情 <dialog>（符合 native dialog 無障礙規範）
   */
  function createDetailDialogController(opts) {
    var dialog = el('dialog', {
      id: 'resource-detail-dialog',
      className: 'wf-dialog',
      closedby: 'any',
      'aria-labelledby': 'detail-dialog-title'
    });
    setupDialogLightDismiss(dialog);
    document.body.appendChild(dialog);

    function open(item, allResources, onOpenOther, onToggleCompare, compareIds, extraContext) {
      dialog.innerHTML = '';
      var isCompared = (compareIds || []).indexOf(item.id) !== -1;

      var head = el('div', { className: 'dialog-head' }, [
        el('div', null, [
          el('p', { className: 'resource-card-meta', textContent: '資源代碼：' + item.id + ' ｜ 主責機關：' + item.bureau }),
          el('h1', { id: 'detail-dialog-title', textContent: item.title })
        ]),
        el('button', {
          type: 'button',
          'data-track-zone': 'detail-dialog',
          'data-track-label': '關閉資源詳情',
          textContent: '關閉',
          onClick: function () { dialog.close(); }
        })
      ]);

      var body = el('div', { className: 'dialog-body stack-md' }, [
        el('div', { className: 'chip-row' }, [
          el('span', { className: 'tag tag-inverse', textContent: item.resourceType }),
          el('span', { className: 'tag', textContent: item.ia.repayment || item.resourceType }),
          el('span', { className: 'tag', textContent: item.ia.level || '' }),
          el('span', { className: 'tag', textContent: item.ia.availability || '常態開放' })
        ]),
        el('section', { className: 'stack-sm' }, [
          el('h2', { textContent: '計畫摘要與適用對象' }),
          el('p', { textContent: item.summary }),
          el('p', { className: 'resource-card-meta', textContent: '適用身分階段：' + (item.lifeStage || []).join('、') + ' ｜ 適用範圍／據點：' + (item.ia.location || '全臺中市適用') })
        ]),
        el('section', { className: 'wf-notice stack-sm' }, [
          el('h2', { textContent: '能否同時申請其他補助' }),
          el('p', null, [
            el('strong', { textContent: item.stackLabel + '：' }),
            document.createTextNode(item.stackable ? item.stackable.note : '')
          ]),
          el('p', {
            className: 'resource-card-meta',
            textContent: '免責說明：本平台為跨局處資源整合導流入口，不具核定權限；實際申請資格與併領限制，依各主責局處當年度最新公告簡章為準。'
          })
        ])
      ]);

      if (extraContext && extraContext.checklist) {
        var checkBox = el('section', { className: 'wf-surface stack-sm' }, [
          el('h2', { textContent: '申請前自我檢核項目' })
        ]);
        var ul = el('ul', { className: 'stack-sm' });
        extraContext.checklist.forEach(function (line, idx) {
          var cid = 'self-check-' + idx;
          var cb = el('input', { type: 'checkbox', id: cid });
          var lb = el('label', { for: cid, textContent: line });
          ul.appendChild(el('li', { className: 'filter-option' }, [cb, lb]));
        });
        checkBox.appendChild(ul);
        body.appendChild(checkBox);
      }

      if (extraContext && typeof extraContext.onTagClick === 'function') {
        var tagSection = el('section', { className: 'wf-surface stack-sm' }, [
          el('h2', { textContent: '點擊屬性標籤橫向探索同類資源' })
        ]);
        var tagRow = el('div', { className: 'chip-row' });
        [
          { facet: 'nature', value: item.resourceType, label: '資源性質：' + item.resourceType },
          { facet: 'theme', value: item.ia.theme, label: '主題領域：' + item.ia.theme },
          { facet: 'level', value: item.ia.level, label: '主辦層級：' + item.ia.level }
        ].forEach(function (t) {
          tagRow.appendChild(el('button', {
            type: 'button',
            'data-track-zone': 'detail-lateral',
            'data-track-label': '橫向標籤：' + t.label,
            textContent: t.label,
            onClick: function () {
              dialog.close();
              extraContext.onTagClick(t.facet, t.value);
            }
          }));
        });
        tagSection.appendChild(tagRow);
        body.appendChild(tagSection);
      }

      // 關聯延伸資源橋接
      var relatedIds = (item.ia && item.ia.pairsWith) || [];
      var related = (allResources || []).filter(function (r) {
        return relatedIds.indexOf(r.id) !== -1;
      });
      if (related.length > 0) {
        var relSec = el('section', { className: 'wf-box stack-sm' }, [
          el('h2', { textContent: '同情境延伸資源（跨局處推薦）' })
        ]);
        var relList = el('div', { className: 'chip-row' });
        related.forEach(function (rel) {
          relList.appendChild(el('button', {
            type: 'button',
            'data-track-zone': 'detail-related',
            'data-track-label': '延伸資源：' + rel.title,
            textContent: rel.title + '（' + rel.bureau + '）',
            onClick: function () {
              if (typeof onOpenOther === 'function') onOpenOther(rel);
            }
          }));
        });
        relSec.appendChild(relList);
        body.appendChild(relSec);
      }

      var activeRunner = global.__TC_YOUTH_ACTIVE_RUNNER__;
      var isTesting = activeRunner && typeof activeRunner.isFormalTaskActive === 'function' && activeRunner.isFormalTaskActive();

      var footButtons = [];
      if (isTesting) {
        footButtons.push(el('button', {
          type: 'button',
          className: 'btn-primary',
          'data-track-zone': 'detail-dialog',
          'data-track-label': '詳情頁確認就是這個資源：' + item.title,
          textContent: '就是這個資源（完成本題）',
          onClick: function () {
            dialog.close();
            activeRunner.completeCurrentTask(item.id);
          }
        }));
      }
      footButtons.push(el('button', {
        type: 'button',
        'aria-pressed': isCompared ? 'true' : 'false',
        'data-track-zone': 'detail-dialog',
        'data-track-label': '詳情頁加入比對：' + item.title,
        textContent: isCompared ? '已加入同時申請比對清單' : '+ 加入同時申請比對清單',
        onClick: function () {
          if (typeof onToggleCompare === 'function') {
            onToggleCompare(item);
            dialog.close();
          }
        }
      }));
      footButtons.push(el('a', {
        href: item.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        'data-track-zone': 'detail-dialog',
        'data-track-label': '詳情頁前往官方網站：' + item.title,
        textContent: '前往原主責局處官方申辦頁（另開新頁）'
      }));

      body.appendChild(el('p', {
        className: 'resource-card-meta',
        textContent: '外連提示：點擊官方申辦頁將另開原主責機關網站，部分服務可能需於該站註冊登入或填寫線上表單。'
      }));

      var foot = el('div', { className: 'dialog-foot' }, footButtons);

      dialog.appendChild(head);
      dialog.appendChild(body);
      dialog.appendChild(foot);
      dialog.showModal();
      if (opts && typeof opts.onOpen === 'function') opts.onOpen(item);
    }

    return { open: open };
  }

  /**
   * 建置共用零結果復原區塊（提供建議關鍵字與一鍵重設／返回）
   */
  function renderEmptyState(opts) {
    opts = opts || {};
    var children = [
      el('h2', { textContent: opts.title || '找不到符合條件的資源' }),
      el('p', { textContent: opts.message || '目前條件沒有符合項目，請試著取消部分篩選或改用其他關鍵字。' })
    ];

    if (Array.isArray(opts.suggestedTerms) && opts.suggestedTerms.length > 0 && typeof opts.onSelectTerm === 'function') {
      var sugRow = el('div', { className: 'chip-row' });
      opts.suggestedTerms.forEach(function (term) {
        sugRow.appendChild(el('button', {
          type: 'button',
          'data-track-zone': opts.trackZone || 'empty-state',
          'data-track-label': '建議關鍵字：' + term,
          textContent: term,
          onClick: function () { opts.onSelectTerm(term); }
        }));
      });
      children.push(el('div', { className: 'stack-sm' }, [
        el('p', { className: 'resource-card-meta', textContent: '可以試試以下常用關鍵字：' }),
        sugRow
      ]));
    }

    if (typeof opts.onReset === 'function') {
      children.push(el('div', { className: 'chip-row' }, [
        el('button', {
          type: 'button',
          className: 'btn-primary',
          'data-backtrack': '',
          'data-track-zone': opts.trackZone || 'empty-state',
          'data-track-label': opts.resetLabel || '重設全部條件',
          textContent: opts.resetLabel || '清除篩選條件',
          onClick: opts.onReset
        })
      ]));
    }

    return el('div', { className: 'wf-notice stack-sm', role: 'status', 'aria-live': 'polite' }, children);
  }

  /**
   * 建置共用「補助重複請領檢查與比對」區塊
   */
  function renderStackingChecker(container, allResources, selectedIds, onToggleId, onClear, tracker) {
    container.innerHTML = '';
    var selectedItems = allResources.filter(function (r) {
      return selectedIds.indexOf(r.id) !== -1;
    });

    container.appendChild(el('h1', { textContent: '補助同時申請檢查與衝突提醒' }));
    container.appendChild(el('p', {
      textContent: '請勾選 2 項以上想同時申請的資源，系統會幫你檢查是否有重複請領限制或需要先申請的前置條件。'
    }));

    var pickerWrap = el('fieldset', { className: 'wf-surface stack-sm' }, [
      el('legend', { textContent: '勾選欲比對的跨局處資源（目前選取 ' + selectedItems.length + ' 項）' })
    ]);

    var grid = el('div', { className: 'grid-2' });
    allResources.forEach(function (item) {
      var cid = 'cmp-item-' + item.id;
      var checked = selectedIds.indexOf(item.id) !== -1;
      var cb = el('input', {
        type: 'checkbox',
        id: cid,
        checked: checked,
        'data-track-zone': 'stacking-checker',
        'data-track-label': '比對勾選：' + item.title,
        onChange: function () {
          onToggleId(item.id);
        }
      });
      var label = el('label', { className: 'filter-option', for: cid }, [
        cb,
        el('span', { textContent: item.title + '（' + item.bureau + '｜' + item.resourceType + '）' })
      ]);
      grid.appendChild(label);
    });
    pickerWrap.appendChild(grid);

    var quickActions = el('div', { className: 'chip-row', style: 'margin-top:12px;' }, [
      el('button', {
        type: 'button',
        'data-track-zone': 'stacking-checker',
        'data-track-label': '快速套用：租屋補貼 vs 就業獎勵',
        textContent: '帶入常見情境：中央租屋補貼 ＋ 臺中就業獎勵',
        onClick: function () {
          onClear(['TC-YOUTH-015', 'TC-YOUTH-008']);
        }
      }),
      el('button', {
        type: 'button',
        'data-track-zone': 'stacking-checker',
        'data-track-label': '快速套用：地方 vs 中央租屋補貼',
        textContent: '帶入常見情境：臺中地方租補 ＋ 中央 300 億租補',
        onClick: function () {
          onClear(['TC-YOUTH-014', 'TC-YOUTH-015']);
        }
      }),
      el('button', {
        type: 'button',
        'data-track-zone': 'stacking-checker',
        'data-track-label': '清空比對清單',
        textContent: '清空全部勾選',
        onClick: function () {
          onClear([]);
        }
      })
    ]);
    pickerWrap.appendChild(quickActions);

    var pickerDetails = el('details', {
      className: 'wf-details',
      open: selectedItems.length === 0 ? true : false
    }, [
      el('summary', {
        textContent: '追加或修改比對項目（目前已選 ' + selectedItems.length + ' 項）'
      }),
      el('div', { className: 'wf-details-body stack-sm' }, [pickerWrap])
    ]);

    var resultRegion = el('section', { className: 'stack-md', 'aria-live': 'polite' });
    if (selectedItems.length === 0) {
      resultRegion.appendChild(el('p', { className: 'wf-box', textContent: '尚未勾選任何資源，請由上方勾選或於各資源卡片點擊「+ 加入同時申請比對」。' }));
      container.appendChild(pickerDetails);
      container.appendChild(resultRegion);
    } else {
      var analysis = global.TCYouthData.analyzeStacking(selectedItems);
      if (tracker) tracker.trackStackingCompare(selectedIds);

      if (analysis.warnings.length > 0) {
        analysis.warnings.forEach(function (w) {
          resultRegion.appendChild(el('div', { className: 'wf-notice stack-sm', role: 'alert' }, [
            el('h2', { textContent: w.title }),
            el('p', { textContent: w.detail })
          ]));
        });
      }

      var tableWrap = el('div', { className: 'table-wrapper', tabindex: '0', role: 'region', 'aria-label': '已選資源同時申請對照表' });
      var tbl = el('table', { className: 'wf-table stack-mobile' }, [
        el('caption', { textContent: '已勾選項目同時申請條件明細（共 ' + selectedItems.length + ' 項）' }),
        el('thead', null, [
          el('tr', null, [
            el('th', { scope: 'col', textContent: '資源名稱' }),
            el('th', { scope: 'col', textContent: '主責機關' }),
            el('th', { scope: 'col', textContent: '性質與還款屬性' }),
            el('th', { scope: 'col', textContent: '同時申請說明' }),
            el('th', { scope: 'col', textContent: '規則備註' })
          ])
        ])
      ]);
      var tbody = el('tbody');
      selectedItems.forEach(function (item) {
        tbody.appendChild(el('tr', null, [
          el('th', { scope: 'row', textContent: item.title }),
          el('td', { 'data-label': '主責機關', textContent: item.bureau }),
          el('td', { 'data-label': '性質', textContent: item.ia.repayment || item.resourceType }),
          el('td', { 'data-label': '同時申請說明', textContent: item.stackLabel }),
          el('td', { 'data-label': '規則備註', textContent: item.stackable ? item.stackable.note : '' })
        ]));
      });
      tbl.appendChild(tbody);
      tableWrap.appendChild(tbl);
      resultRegion.appendChild(tableWrap);

      analysis.notes.forEach(function (n) {
        resultRegion.appendChild(el('div', { className: 'wf-surface stack-sm' }, [
          el('strong', { textContent: n.title }),
          el('p', { textContent: n.detail })
        ]));
      });

      resultRegion.appendChild(el('p', { className: 'wf-box resource-card-meta', textContent: analysis.disclaimer }));

      container.appendChild(resultRegion);
      container.appendChild(pickerDetails);
    }
  }

  function renderAboutSection(container, allResources, onOpenDetail) {
    container.innerHTML = '';
    container.appendChild(el('h1', { textContent: '平台說明、跨局處窗口與常見問答' }));
    container.appendChild(el('div', { className: 'wf-notice stack-sm' }, [
      el('h2', { textContent: '跨局處整合定位與權責邊界' }),
      el('p', { textContent: '臺中市青年資源整合導流平台彙整勞工局、經濟發展局、住宅發展工程處、社會局、衛生局及中央各部會與青年相關之補助、貸款、進駐空間、職訓與諮商服務。本平台僅提供跨局處導流與條件檢視，實際受理申請、資格審查與經費核發，均由各原主責機關依當年度公告簡章辦理。' })
    ]));

    var bureaus = {};
    allResources.forEach(function (r) {
      bureaus[r.bureau] = (bureaus[r.bureau] || 0) + 1;
    });
    var tblWrap = el('div', { className: 'table-wrapper', tabindex: '0', role: 'region', 'aria-label': '跨局處與中央機關資源總覽' });
    var tbl = el('table', { className: 'wf-table stack-mobile' }, [
      el('caption', { textContent: '各主責機關收錄資源清單（A–Z／機關對照表）' }),
      el('thead', null, [
        el('tr', null, [
          el('th', { scope: 'col', textContent: '資源名稱' }),
          el('th', { scope: 'col', textContent: '主責機關' }),
          el('th', { scope: 'col', textContent: '資源型態' }),
          el('th', { scope: 'col', textContent: '操作' })
        ])
      ])
    ]);
    var tbody = el('tbody');
    allResources.slice().sort(function (a, b) {
      return a.bureau.localeCompare(b.bureau, 'zh-Hant');
    }).forEach(function (r) {
      tbody.appendChild(el('tr', null, [
        el('th', { scope: 'row', textContent: r.title }),
        el('td', { 'data-label': '主責機關', textContent: r.bureau }),
        el('td', { 'data-label': '資源型態', textContent: r.resourceType }),
        el('td', { 'data-label': '操作' }, [
          el('button', {
            type: 'button',
            textContent: '查看詳情',
            onClick: function () { onOpenDetail(r); }
          })
        ])
      ]));
    });
    tbl.appendChild(tbody);
    tblWrap.appendChild(tbl);
    container.appendChild(tblWrap);
  }

  function setupResponsiveNav(toggleBtn, navList) {
    if (!toggleBtn || !navList) return;
    toggleBtn.addEventListener('click', function () {
      var expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      toggleBtn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      navList.classList.toggle('is-open', !expanded);
    });
  }

  global.TCYouthUI = {
    el: el,
    createResourceCard: createResourceCard,
    createDetailDialogController: createDetailDialogController,
    renderEmptyState: renderEmptyState,
    renderStackingChecker: renderStackingChecker,
    renderAboutSection: renderAboutSection,
    setupResponsiveNav: setupResponsiveNav
  };
})(window);
