/* ==========================================================================
   AI Coding CLI Reference — Interactive App Controller
   Focused tabbed reference, paginated command explorer, MCP config builder,
   Trivia-compatible HisatorNotebook ad modal (30 min), and daily visitor counter
   ========================================================================== */

(() => {
  'use strict';

  const { CATEGORIES, SLASH_COMMANDS, ROSETTA_MATRIX } = window.CLI_GUIDE_COMMANDS;
  const {
    COMPARISON_MATRIX,
    MCP_PRESETS,
    MCP_CLI_COMMANDS,
    BUILTIN_TOOLS,
    HOOK_EVENTS,
    SKILLS_PATHS,
    CLI_SUBCOMMANDS,
    KEYBOARD_SHORTCUTS
  } = window.CLI_GUIDE_EXT;

  const licenseApi = window.hisatorLicense || null;

  /* Footer visitor counter (same Abacus API pattern as Trivia) */
  const VISITOR_API = 'https://abacus.jasoncameron.dev';
  const VISITOR_COUNTER = 'ai-coding-cli-guide-hisator-notebook/visitors';
  const VISITOR_COUNT_OFFSET = 0;
  const VISITOR_DAY_KEY = 'ai-cli-guide.visitor-day';

  const TOOL_META = {
    codex: { label: 'Codex', dotClass: 'platform-dot--codex', tagClass: 'tool-tag--codex' },
    claude: { label: 'Claude Code', dotClass: 'platform-dot--claude', tagClass: 'tool-tag--claude' },
    agy: { label: 'Antigravity', dotClass: 'platform-dot--agy', tagClass: 'tool-tag--agy' }
  };

  const VALID_SECTIONS = new Set(['compare', 'commands', 'mcp', 'architecture', 'cli', 'migration']);
  const PAGE_SIZE_CARDS = 24;
  const PAGE_SIZE_TABLE = 30;

  const state = {
    activeSection: 'compare',
    cmdTool: 'all',
    cmdCategory: 'all',
    cmdQuery: '',
    cmdView: 'cards',
    cmdPage: 1,
    cmdShowAll: false,
    toolFilter: 'all',
    toolQuery: '',
    cliFilter: 'all',
    activePresetId: 'context7',
    mcpOutView: 'codex',
    mcp: { ...MCP_PRESETS[0] }
  };

  /* -------------------- Utilities -------------------- */
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInlineCode(text) {
    const escaped = escapeHtml(text);
    return escaped.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
  }

  const COPY_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('copy-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2000);
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(label ? `「${label}」をコピーしました` : 'クリップボードにコピーしました');
    } catch {
      showToast('コピーに失敗しました（手動で選択してください）');
    }
  }

  /* -------------------- Theme Toggle -------------------- */
  function initTheme() {
    const root = document.documentElement;
    const saved = localStorage.getItem('ai-cli-guide-theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(initial);

    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem('ai-cli-guide-theme', next);
      });
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const isDark = theme === 'dark';
    btn.setAttribute('aria-label', isDark ? 'ライトモードに切替' : 'ダークモードに切替');
    btn.setAttribute('title', isDark ? 'ライトモードに切替' : 'ダークモードに切替');
    btn.innerHTML = isDark
      ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
      : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  }

  /* -------------------- Primary Section Switcher & Hash Routing -------------------- */
  function resolveSectionFromHash() {
    const raw = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
    if (VALID_SECTIONS.has(raw)) return raw;
    if (raw === 'slash-commands') return 'commands';
    if (raw === 'mcp-guide') return 'mcp';
    if (raw === 'cli-shortcuts') return 'cli';
    if (raw === 'rosetta') return 'compare';
    return 'compare';
  }

  function setActiveSection(sectionId, opts = {}) {
    const next = VALID_SECTIONS.has(sectionId) ? sectionId : 'compare';
    state.activeSection = next;

    document.querySelectorAll('[data-section]').forEach((btn) => {
      const active = btn.dataset.section === next;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    document.querySelectorAll('[data-section-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.sectionPanel !== next;
    });

    if (opts.updateHash !== false) {
      const targetHash = `#${next}`;
      if (window.location.hash !== targetHash) {
        try {
          window.history.replaceState(null, '', targetHash);
        } catch (_) {
          // ignore
        }
      }
    }

    if (opts.scrollToWorkspace) {
      const navBar = document.getElementById('primary-nav-bar');
      if (navBar) {
        const y = navBar.getBoundingClientRect().top + window.scrollY - 62;
        if (window.scrollY > y || opts.forceScroll) {
          window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        }
      }
    }
  }

  function initPrimaryNavigation() {
    const tabBar = document.getElementById('primary-tabs');
    if (tabBar) {
      tabBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-section]');
        if (!btn) return;
        setActiveSection(btn.dataset.section, { scrollToWorkspace: true });
      });
    }

    const brandHome = document.getElementById('brand-home-link');
    if (brandHome) {
      brandHome.addEventListener('click', (e) => {
        e.preventDefault();
        setActiveSection('compare');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    window.addEventListener('hashchange', () => {
      setActiveSection(resolveSectionFromHash(), { updateHash: false });
    });

    setActiveSection(resolveSectionFromHash(), { updateHash: false });
  }

  /* -------------------- Counts -------------------- */
  function renderCounts() {
    const counts = {
      all: SLASH_COMMANDS.length,
      codex: SLASH_COMMANDS.filter((c) => c.tool === 'codex').length,
      claude: SLASH_COMMANDS.filter((c) => c.tool === 'claude').length,
      agy: SLASH_COMMANDS.filter((c) => c.tool === 'agy').length
    };

    const setEl = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setEl('badge-slash-total', counts.all);
    setEl('count-tab-all', counts.all);
    setEl('count-tab-codex', counts.codex);
    setEl('count-tab-claude', counts.claude);
    setEl('count-tab-agy', counts.agy);
  }

  /* -------------------- Comparison Matrix & Rosetta Stone -------------------- */
  function renderComparisonAndRosetta() {
    const compBody = document.getElementById('comparison-tbody');
    if (compBody) {
      compBody.innerHTML = COMPARISON_MATRIX.map(
        (row) => `
        <tr>
          <th scope="row" class="col-axis">${escapeHtml(row.axis)}</th>
          <td>${formatInlineCode(row.codex)}</td>
          <td>${formatInlineCode(row.claude)}</td>
          <td>${formatInlineCode(row.agy)}</td>
        </tr>`
      ).join('');
    }

    const rosettaBody = document.getElementById('rosetta-tbody');
    if (rosettaBody) {
      const renderChip = (val) => {
        if (!val || val === '—') return `<span class="cell-note">—</span>`;
        const isCmd = val.startsWith('/') || val.startsWith('codex ') || val.startsWith('claude ') || val.startsWith('agy ');
        if (isCmd) {
          return `<button type="button" class="cmd-chip" data-copy="${escapeHtml(val)}" title="クリックしてコピー">${escapeHtml(val)} ${COPY_ICON}</button>`;
        }
        return `<code class="inline-code">${escapeHtml(val)}</code>`;
      };

      rosettaBody.innerHTML = ROSETTA_MATRIX.map(
        (row) => `
        <tr>
          <th scope="row" class="col-intent">
            ${escapeHtml(row.intent)}
            ${row.note ? `<span class="cell-note">${escapeHtml(row.note)}</span>` : ''}
          </th>
          <td>${renderChip(row.codex)}</td>
          <td>${renderChip(row.claude)}</td>
          <td>${renderChip(row.agy)}</td>
        </tr>`
      ).join('');
    }
  }

  /* -------------------- Slash Command Explorer (Paginated & Clean) -------------------- */
  function initSlashExplorer() {
    const catSelect = document.getElementById('cmd-category-select');
    if (catSelect) {
      catSelect.innerHTML = CATEGORIES.map(
        (cat) => `<option value="${escapeHtml(cat.id)}">カテゴリ：${escapeHtml(cat.label)}</option>`
      ).join('');

      catSelect.addEventListener('change', () => {
        state.cmdCategory = catSelect.value;
        state.cmdPage = 1;
        renderSlashCommands();
      });
    }

    const platformTabs = document.getElementById('cmd-platform-tabs');
    if (platformTabs) {
      platformTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cmd-tool]');
        if (!btn) return;
        setCommandPlatformFilter(btn.dataset.cmdTool);
      });
    }

    // Hero platform quick-jump buttons
    document.querySelectorAll('[data-jump-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetTool = btn.dataset.jumpTool;
        setActiveSection('commands', { scrollToWorkspace: true, forceScroll: true });
        setCommandPlatformFilter(targetTool);
      });
    });

    const searchInput = document.getElementById('cmd-search-input');
    const clearBtn = document.getElementById('cmd-search-clear');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.cmdQuery = searchInput.value.trim();
        state.cmdPage = 1;
        if (clearBtn) clearBtn.hidden = state.cmdQuery.length === 0;
        renderSlashCommands();
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        state.cmdQuery = '';
        state.cmdPage = 1;
        clearBtn.hidden = true;
        searchInput.focus();
        renderSlashCommands();
      });
    }

    document.querySelectorAll('[data-cmd-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cmdView = btn.dataset.cmdView;
        state.cmdPage = 1;
        document.querySelectorAll('[data-cmd-view]').forEach((el) => {
          const active = el === btn;
          el.classList.toggle('is-active', active);
          el.setAttribute('aria-pressed', String(active));
        });
        renderSlashCommands();
      });
    });

    const resetBtn = document.getElementById('cmd-reset-btn');
    if (resetBtn) resetBtn.addEventListener('click', resetSlashFilters);

    const showAllBtn = document.getElementById('cmd-show-all-btn');
    if (showAllBtn) {
      showAllBtn.addEventListener('click', () => {
        state.cmdShowAll = !state.cmdShowAll;
        state.cmdPage = 1;
        renderSlashCommands();
      });
    }

    renderSlashCommands();
  }

  function setCommandPlatformFilter(toolId) {
    state.cmdTool = toolId;
    state.cmdPage = 1;
    const platformTabs = document.getElementById('cmd-platform-tabs');
    if (platformTabs) {
      platformTabs.querySelectorAll('[data-cmd-tool]').forEach((el) => {
        const active = el.dataset.cmdTool === toolId;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-selected', String(active));
      });
    }
    renderSlashCommands();
  }

  function resetSlashFilters() {
    state.cmdTool = 'all';
    state.cmdCategory = 'all';
    state.cmdQuery = '';
    state.cmdPage = 1;
    state.cmdShowAll = false;
    const searchInput = document.getElementById('cmd-search-input');
    const clearBtn = document.getElementById('cmd-search-clear');
    const catSelect = document.getElementById('cmd-category-select');
    if (searchInput) searchInput.value = '';
    if (clearBtn) clearBtn.hidden = true;
    if (catSelect) catSelect.value = 'all';
    document.querySelectorAll('[data-cmd-tool]').forEach((el) => {
      const active = el.dataset.cmdTool === 'all';
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-selected', String(active));
    });
    renderSlashCommands();
  }

  function getFilteredCommands() {
    const q = state.cmdQuery.toLowerCase();
    return SLASH_COMMANDS.filter((item) => {
      if (state.cmdTool !== 'all' && item.tool !== state.cmdTool) return false;
      if (state.cmdCategory !== 'all' && item.category !== state.cmdCategory) return false;
      if (!q) return true;
      const haystack = [
        item.cmd,
        item.args,
        item.aliases.join(' '),
        item.desc,
        item.note,
        item.example,
        item.surface,
        item.kind,
        TOOL_META[item.tool].label
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderSlashCommands() {
    const host = document.getElementById('cmd-results');
    const statusText = document.getElementById('cmd-status-text');
    const resetBtn = document.getElementById('cmd-reset-btn');
    const showAllBtn = document.getElementById('cmd-show-all-btn');
    const paginationEl = document.getElementById('cmd-pagination');
    if (!host) return;

    const list = getFilteredCommands();
    const isFiltered = state.cmdTool !== 'all' || state.cmdCategory !== 'all' || state.cmdQuery !== '';
    const pageSize = state.cmdView === 'table' ? PAGE_SIZE_TABLE : PAGE_SIZE_CARDS;
    const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
    if (state.cmdPage > totalPages) state.cmdPage = totalPages;

    const startIdx = state.cmdShowAll ? 0 : (state.cmdPage - 1) * pageSize;
    const endIdx = state.cmdShowAll ? list.length : Math.min(list.length, startIdx + pageSize);
    const slice = list.slice(startIdx, endIdx);

    if (statusText) {
      if (list.length === 0) {
        statusText.textContent = '0 件一致';
      } else if (state.cmdShowAll || totalPages === 1) {
        statusText.textContent = `${list.length} 件を表示中（全 ${SLASH_COMMANDS.length} 件）`;
      } else {
        statusText.textContent = `${list.length} 件中 ${startIdx + 1}〜${endIdx} 件を表示（全 ${SLASH_COMMANDS.length} 件）`;
      }
    }

    if (resetBtn) resetBtn.hidden = !isFiltered;
    if (showAllBtn) {
      showAllBtn.hidden = list.length <= pageSize;
      showAllBtn.textContent = state.cmdShowAll ? 'ページ分割に戻す' : `すべて表示（${list.length}件）`;
    }

    if (list.length === 0) {
      host.innerHTML = `
        <div class="empty-state">
          <p>条件に一致するスラッシュコマンドが見つかりませんでした。</p>
          <button type="button" class="platform-filter-btn" id="empty-reset-btn">条件をリセット</button>
        </div>`;
      const emptyBtn = document.getElementById('empty-reset-btn');
      if (emptyBtn) emptyBtn.addEventListener('click', resetSlashFilters);
      if (paginationEl) paginationEl.hidden = true;
      return;
    }

    if (state.cmdView === 'table') {
      host.innerHTML = `
        <div class="table-frame">
          <div class="table-scroll">
            <table class="ref-table">
              <thead>
                <tr>
                  <th scope="col">コマンド</th>
                  <th scope="col">ツール・環境</th>
                  <th scope="col">解説</th>
                </tr>
              </thead>
              <tbody>
                ${slice
                  .map((item) => {
                    const meta = TOOL_META[item.tool];
                    const fullCopy = item.example || item.cmd;
                    return `
                    <tr>
                      <td style="white-space:nowrap;">
                        <button type="button" class="cmd-chip" data-copy="${escapeHtml(item.cmd)}" title="コマンドをコピー">
                          ${escapeHtml(item.cmd)} ${COPY_ICON}
                        </button>
                        ${item.args ? `<span class="cell-note"><code>${escapeHtml(item.args)}</code></span>` : ''}
                        ${item.aliases.length ? `<span class="cell-note">別名: ${escapeHtml(item.aliases.join(', '))}</span>` : ''}
                      </td>
                      <td style="white-space:nowrap;">
                        <span class="tool-tag ${meta.tagClass}">${meta.label}</span>
                        <span class="cell-note">${escapeHtml(item.surface)}${item.kind !== 'Built-in' ? ` · ${escapeHtml(item.kind)}` : ''}</span>
                      </td>
                      <td>
                        ${escapeHtml(item.desc)}
                        ${item.note ? `<span class="cell-note">${escapeHtml(item.note)}</span>` : ''}
                        ${fullCopy !== item.cmd ? `<span class="cell-note">例: <code class="inline-code">${escapeHtml(fullCopy)}</code></span>` : ''}
                      </td>
                    </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>`;
    } else {
      host.innerHTML = `
        <div class="cmd-grid">
          ${slice
            .map((item) => {
              const meta = TOOL_META[item.tool];
              const deprecatedBadge =
                item.kind === 'Deprecated' ? `<span class="meta-tag meta-tag--deprecated">非推奨</span>` : '';
              const extraParts = [];
              if (item.aliases.length) {
                extraParts.push(`<div>別名：${item.aliases.map((a) => `<code class="inline-code">${escapeHtml(a)}</code>`).join(' ')}</div>`);
              }
              if (item.example && item.example !== item.cmd) {
                extraParts.push(`<div class="cmd-example" title="使用例">$ ${escapeHtml(item.example)}</div>`);
              }
              if (item.note) {
                extraParts.push(`<div>${escapeHtml(item.note)}</div>`);
              }

              return `
              <article class="cmd-card">
                <div class="cmd-card-top">
                  <div class="cmd-syntax-wrap">
                    <code class="cmd-name">${escapeHtml(item.cmd)}</code>
                    ${item.args ? `<code class="cmd-args">${escapeHtml(item.args)}</code>` : ''}
                  </div>
                  <button type="button" class="copy-mini-btn" data-copy="${escapeHtml(item.cmd)}" aria-label="${escapeHtml(item.cmd)} をコピー">
                    ${COPY_ICON} コピー
                  </button>
                </div>
                <div class="cmd-meta-row">
                  <span class="tool-tag ${meta.tagClass}">${meta.label}</span>
                  <span class="surface-label">${escapeHtml(item.surface)}</span>
                  ${deprecatedBadge}
                </div>
                <p class="cmd-desc">${escapeHtml(item.desc)}</p>
                ${extraParts.length ? `<div class="cmd-extra">${extraParts.join('')}</div>` : ''}
              </article>`;
            })
            .join('')}
        </div>`;
    }

    renderCommandPagination(paginationEl, totalPages);
  }

  function renderCommandPagination(container, totalPages) {
    if (!container) return;
    if (state.cmdShowAll || totalPages <= 1) {
      container.hidden = true;
      container.innerHTML = '';
      return;
    }

    const current = state.cmdPage;
    const buttons = [];
    buttons.push(`<button type="button" class="page-btn" data-page="${current - 1}" ${current <= 1 ? 'disabled' : ''}>← 前へ</button>`);

    for (let p = 1; p <= totalPages; p += 1) {
      if (p === 1 || p === totalPages || Math.abs(p - current) <= 1) {
        buttons.push(`<button type="button" class="page-btn${p === current ? ' is-active' : ''}" data-page="${p}" aria-current="${p === current ? 'page' : 'false'}">${p}</button>`);
      } else if (Math.abs(p - current) === 2) {
        buttons.push(`<span class="page-info">…</span>`);
      }
    }

    buttons.push(`<button type="button" class="page-btn" data-page="${current + 1}" ${current >= totalPages ? 'disabled' : ''}>次へ →</button>`);

    container.innerHTML = buttons.join('');
    container.hidden = false;

    container.querySelectorAll('[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextPage = Number(btn.dataset.page);
        if (!Number.isFinite(nextPage) || nextPage < 1 || nextPage > totalPages) return;
        state.cmdPage = nextPage;
        renderSlashCommands();
        const navBar = document.getElementById('primary-nav-bar');
        if (navBar) {
          const y = navBar.getBoundingClientRect().top + window.scrollY - 62;
          window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        }
      });
    });
  }

  /* -------------------- Interactive 3-Tool MCP Config Builder -------------------- */
  function initMcpBuilder() {
    const presetContainer = document.getElementById('mcp-presets');
    if (presetContainer) {
      presetContainer.innerHTML = MCP_PRESETS.map(
        (p) => `
        <button type="button" class="chip-btn${p.id === state.activePresetId ? ' is-active' : ''}" data-mcp-preset="${p.id}">
          ${escapeHtml(p.label)}
        </button>`
      ).join('');

      presetContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mcp-preset]');
        if (!btn) return;
        const found = MCP_PRESETS.find((p) => p.id === btn.dataset.mcpPreset);
        if (!found) return;
        state.activePresetId = found.id;
        state.mcp = { ...found };
        presetContainer.querySelectorAll('.chip-btn').forEach((el) => el.classList.toggle('is-active', el === btn));
        syncMcpFormFromState();
        renderMcpOutputs();
      });
    }

    const outTabs = document.getElementById('mcp-output-tabs');
    if (outTabs) {
      outTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mcp-out]');
        if (!btn) return;
        state.mcpOutView = btn.dataset.mcpOut;
        outTabs.querySelectorAll('[data-mcp-out]').forEach((el) => {
          const active = el === btn;
          el.classList.toggle('is-active', active);
          el.setAttribute('aria-selected', String(active));
        });
        updateMcpOutputVisibility();
      });
    }

    const fields = ['mcp-name', 'mcp-transport', 'mcp-command', 'mcp-args', 'mcp-url', 'mcp-env-key', 'mcp-env-val'];
    fields.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const handler = () => {
        state.mcp.name = (document.getElementById('mcp-name')?.value || 'my-server').trim().replace(/[^a-zA-Z0-9_-]/g, '-');
        state.mcp.transport = document.getElementById('mcp-transport')?.value || 'stdio';
        state.mcp.command = (document.getElementById('mcp-command')?.value || 'npx').trim();
        state.mcp.args = (document.getElementById('mcp-args')?.value || '').trim();
        state.mcp.url = (document.getElementById('mcp-url')?.value || 'https://api.example.com/mcp').trim();
        state.mcp.envKey = (document.getElementById('mcp-env-key')?.value || '').trim();
        state.mcp.envVal = (document.getElementById('mcp-env-val')?.value || '').trim();
        updateMcpFieldVisibility();
        renderMcpOutputs();
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });

    syncMcpFormFromState();
    updateMcpOutputVisibility();
    renderMcpOutputs();

    const mcpCliBody = document.getElementById('mcp-cli-tbody');
    if (mcpCliBody) {
      mcpCliBody.innerHTML = MCP_CLI_COMMANDS.map(
        (r) => `
        <tr>
          <th scope="row" class="col-axis">${escapeHtml(r.op)}</th>
          <td><code class="inline-code">${escapeHtml(r.codex)}</code></td>
          <td><code class="inline-code">${escapeHtml(r.claude)}</code></td>
          <td><code class="inline-code">${escapeHtml(r.agy)}</code></td>
        </tr>`
      ).join('');
    }
  }

  function updateMcpOutputVisibility() {
    const grid = document.getElementById('mcp-output-grid');
    if (!grid) return;
    const showAll = state.mcpOutView === 'all';
    grid.classList.toggle('is-single', !showAll);
    grid.querySelectorAll('[data-mcp-col]').forEach((col) => {
      col.hidden = !showAll && col.dataset.mcpCol !== state.mcpOutView;
    });
  }

  function syncMcpFormFromState() {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val || '';
    };
    setVal('mcp-name', state.mcp.name);
    setVal('mcp-transport', state.mcp.transport);
    setVal('mcp-command', state.mcp.command);
    setVal('mcp-args', state.mcp.args);
    setVal('mcp-url', state.mcp.url);
    setVal('mcp-env-key', state.mcp.envKey);
    setVal('mcp-env-val', state.mcp.envVal);
    updateMcpFieldVisibility();
  }

  function updateMcpFieldVisibility() {
    const isStdio = state.mcp.transport === 'stdio';
    document.querySelectorAll('[data-transport-only="stdio"]').forEach((el) => {
      el.hidden = !isStdio;
    });
    document.querySelectorAll('[data-transport-only="http"]').forEach((el) => {
      el.hidden = isStdio;
    });
  }

  function renderMcpOutputs() {
    const m = state.mcp;
    const name = m.name || 'my-server';
    const isStdio = m.transport === 'stdio';
    const argsArr = m.args ? m.args.split(/\s+/).filter(Boolean) : [];
    const hasEnv = Boolean(m.envKey);
    const envValDisplay = m.envVal || 'YOUR_TOKEN';

    /* 1. Codex */
    let codexCli = '';
    let codexToml = '';
    if (isStdio) {
      const envFlag = hasEnv ? ` --env ${m.envKey}=${envValDisplay}` : '';
      codexCli = `codex mcp add ${name}${envFlag} -- ${m.command || 'npx'}${argsArr.length ? ' ' + argsArr.join(' ') : ''}`;
      codexToml = `[mcp_servers.${name}]\ncommand = "${m.command || 'npx'}"\nargs = [${argsArr.map((a) => `"${a}"`).join(', ')}]`;
      if (hasEnv) codexToml += `\nenv_vars = ["${m.envKey}"]`;
      codexToml += `\nstartup_timeout_sec = 20\ntool_timeout_sec = 60`;
    } else {
      codexCli = `codex mcp add ${name} --url ${m.url || 'https://api.example.com/mcp'}`;
      codexToml = `[mcp_servers.${name}]\nurl = "${m.url || 'https://api.example.com/mcp'}"`;
      if (hasEnv) codexToml += `\nbearer_token_env_var = "${m.envKey}"`;
      codexToml += `\nstartup_timeout_sec = 20\ntool_timeout_sec = 60`;
    }

    /* 2. Claude Code */
    let claudeCli = '';
    let claudeJsonObj = {};
    if (isStdio) {
      const envFlag = hasEnv ? ` --env ${m.envKey}=${envValDisplay}` : '';
      claudeCli = `claude mcp add --transport stdio${envFlag} ${name} -- ${m.command || 'npx'}${argsArr.length ? ' ' + argsArr.join(' ') : ''}`;
      const entry = { type: 'stdio', command: m.command || 'npx', args: argsArr };
      if (hasEnv) entry.env = { [m.envKey]: `\${${m.envKey}}` };
      claudeJsonObj = { mcpServers: { [name]: entry } };
    } else {
      const headerFlag = hasEnv ? ` \\\n  --header "Authorization: Bearer \${${m.envKey}}"` : '';
      claudeCli = `claude mcp add --transport http ${name} ${m.url || 'https://api.example.com/mcp'}${headerFlag}`;
      const entry = { type: 'http', url: m.url || 'https://api.example.com/mcp' };
      if (hasEnv) entry.headers = { Authorization: `Bearer \${${m.envKey}}` };
      claudeJsonObj = { mcpServers: { [name]: entry } };
    }
    const claudeJson = JSON.stringify(claudeJsonObj, null, 2);

    /* 3. Antigravity */
    let agyCli = '';
    let agyJsonObj = {};
    if (isStdio) {
      agyCli = `agy mcp add ${name} -- ${m.command || 'npx'}${argsArr.length ? ' ' + argsArr.join(' ') : ''}`;
      const entry = { command: m.command || 'npx', args: argsArr };
      if (hasEnv) entry.env = { [m.envKey]: envValDisplay };
      entry.timeoutSeconds = 180;
      agyJsonObj = { mcpServers: { [name]: entry } };
    } else {
      agyCli = `agy mcp add ${name} --url ${m.url || 'https://api.example.com/mcp'}`;
      const entry = { serverUrl: m.url || 'https://api.example.com/mcp' };
      if (hasEnv) entry.headers = { Authorization: `Bearer ${envValDisplay}` };
      entry.timeoutSeconds = 180;
      agyJsonObj = { mcpServers: { [name]: entry } };
    }
    const agyJson = JSON.stringify(agyJsonObj, null, 2);

    const setCode = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setCode('out-codex-cli', codexCli);
    setCode('out-codex-cfg', codexToml);
    setCode('out-claude-cli', claudeCli);
    setCode('out-claude-cfg', claudeJson);
    setCode('out-agy-cli', agyCli);
    setCode('out-agy-cfg', agyJson);
  }

  /* -------------------- Sub-Tabs -------------------- */
  function initSubTabs(containerId) {
    const bar = document.getElementById(containerId);
    if (!bar) return;
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-subtab-target]');
      if (!btn) return;
      const targetId = btn.dataset.subtabTarget;
      const group = btn.dataset.subtabGroup;

      bar.querySelectorAll('[data-subtab-target]').forEach((el) => {
        const active = el === btn;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-selected', String(active));
      });

      document.querySelectorAll(`[data-subtab-panel="${group}"]`).forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    });
  }

  /* -------------------- Built-in Tools, Hooks & Skills -------------------- */
  function initBuiltinTools() {
    const filterBar = document.getElementById('builtin-tool-filters');
    if (filterBar) {
      filterBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-bt-tool]');
        if (!btn) return;
        state.toolFilter = btn.dataset.btTool;
        filterBar.querySelectorAll('[data-bt-tool]').forEach((el) => el.classList.toggle('is-active', el === btn));
        renderBuiltinTools();
      });
    }

    const searchEl = document.getElementById('builtin-tool-search');
    if (searchEl) {
      searchEl.addEventListener('input', () => {
        state.toolQuery = searchEl.value.trim().toLowerCase();
        renderBuiltinTools();
      });
    }

    renderBuiltinTools();
  }

  function renderBuiltinTools() {
    const tbody = document.getElementById('builtin-tools-tbody');
    if (!tbody) return;
    const filtered = BUILTIN_TOOLS.filter((item) => {
      if (state.toolFilter !== 'all' && item.tool !== state.toolFilter) return false;
      if (!state.toolQuery) return true;
      return `${item.name} ${item.category} ${item.perm} ${item.desc} ${TOOL_META[item.tool].label}`
        .toLowerCase()
        .includes(state.toolQuery);
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--ink-muted);padding:28px;">一致する内蔵ツールがありません。</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((item) => {
        const meta = TOOL_META[item.tool];
        return `
        <tr>
          <td style="white-space:nowrap;"><code class="inline-code">${escapeHtml(item.name)}</code></td>
          <td><span class="tool-tag ${meta.tagClass}">${meta.label}</span></td>
          <td style="white-space:nowrap;">
            <span class="meta-tag">${escapeHtml(item.category)}</span>
            <span class="cell-note">${escapeHtml(item.perm)}</span>
          </td>
          <td>${escapeHtml(item.desc)}</td>
        </tr>`;
      })
      .join('');
  }

  function renderHooksAndSkills() {
    const hooksBody = document.getElementById('hooks-tbody');
    if (hooksBody) {
      hooksBody.innerHTML = HOOK_EVENTS.map(
        (r) => `
        <tr>
          <th scope="row" class="col-axis">${escapeHtml(r.stage)}</th>
          <td>${escapeHtml(r.codex)}</td>
          <td>${escapeHtml(r.claude)}</td>
          <td>${escapeHtml(r.agy)}</td>
        </tr>`
      ).join('');
    }

    const skillsBody = document.getElementById('skills-paths-tbody');
    if (skillsBody) {
      skillsBody.innerHTML = SKILLS_PATHS.map(
        (r) => `
        <tr>
          <th scope="row" class="col-axis">${escapeHtml(r.item)}</th>
          <td><code class="inline-code">${escapeHtml(r.codex)}</code></td>
          <td><code class="inline-code">${escapeHtml(r.claude)}</code></td>
          <td><code class="inline-code">${escapeHtml(r.agy)}</code></td>
        </tr>`
      ).join('');
    }
  }

  /* -------------------- CLI Subcommands & Keyboard Shortcuts -------------------- */
  function initCliAndShortcuts() {
    const cliFilterBar = document.getElementById('cli-tool-filters');
    if (cliFilterBar) {
      cliFilterBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cli-tool]');
        if (!btn) return;
        state.cliFilter = btn.dataset.cliTool;
        cliFilterBar.querySelectorAll('[data-cli-tool]').forEach((el) => el.classList.toggle('is-active', el === btn));
        renderCliTable();
      });
    }

    renderCliTable();

    const shortcutsBody = document.getElementById('shortcuts-tbody');
    if (shortcutsBody) {
      shortcutsBody.innerHTML = KEYBOARD_SHORTCUTS.map(
        (r) => `
        <tr>
          <th scope="row" class="col-axis">${escapeHtml(r.action)}</th>
          <td><code class="inline-code">${escapeHtml(r.codex)}</code></td>
          <td><code class="inline-code">${escapeHtml(r.claude)}</code></td>
          <td><code class="inline-code">${escapeHtml(r.agy)}</code></td>
        </tr>`
      ).join('');
    }
  }

  function renderCliTable() {
    const tbody = document.getElementById('cli-subcommands-tbody');
    if (!tbody) return;
    const list = CLI_SUBCOMMANDS.filter((item) => state.cliFilter === 'all' || item.tool === state.cliFilter);
    tbody.innerHTML = list
      .map((item) => {
        const meta = TOOL_META[item.tool];
        return `
        <tr>
          <td>
            <button type="button" class="cmd-chip" data-copy="${escapeHtml(item.cmd)}" title="クリックしてコピー">
              ${escapeHtml(item.cmd)} ${COPY_ICON}
            </button>
          </td>
          <td><span class="tool-tag ${meta.tagClass}">${meta.label}</span></td>
          <td><span class="meta-tag">${escapeHtml(item.kind)}</span></td>
          <td>${escapeHtml(item.desc)}</td>
        </tr>`;
      })
      .join('');
  }

  /* -------------------- Visitor Counter (Footer, Trivia Style) -------------------- */
  function loadVisitorCount() {
    const wrap = document.getElementById('footer-visitors');
    const countEl = document.getElementById('footer-visitors-count');
    if (!wrap || !countEl || typeof window.fetch !== 'function') return;
    if (!/^https?:$/.test(window.location.protocol)) return;

    const now = new Date();
    const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    let lastDay = null;
    try {
      lastDay = window.localStorage.getItem(VISITOR_DAY_KEY);
    } catch (_) {
      lastDay = null;
    }

    const alreadyCounted = lastDay === today;
    const url = VISITOR_API + (alreadyCounted ? '/get/' : '/hit/') + VISITOR_COUNTER;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), 8000) : 0;

    window
      .fetch(url, { cache: 'no-store', credentials: 'omit', signal: controller ? controller.signal : undefined })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const raw = data ? (data.value !== undefined ? data.value : data.count) : undefined;
        const n = Number(raw);
        if (raw === undefined || raw === null || !Number.isFinite(n) || n < 0) return;
        if (!alreadyCounted) {
          try {
            window.localStorage.setItem(VISITOR_DAY_KEY, today);
          } catch (_) {
            // ignore private browsing restrictions
          }
        }
        const total = Math.floor(n) + VISITOR_COUNT_OFFSET;
        try {
          countEl.textContent = total.toLocaleString('ja-JP');
        } catch (_) {
          countEl.textContent = String(total);
        }
        wrap.hidden = false;
      })
      .catch(() => {
        // Keep hidden silently when offline or blocked
      })
      .finally(() => {
        if (timer) window.clearTimeout(timer);
      });
  }

  /* -------------------- HisatorNotebook 30-Min Ad Modal & UID Ad-Free -------------------- */
  let activeModalName = null;
  let lastFocusedEl = null;
  let currentAdIsPreview = false;

  function getModalEl(name) {
    if (name === 'ad') return document.getElementById('dialog-ad-popup');
    if (name === 'adfree') return document.getElementById('dialog-adfree');
    return null;
  }

  function closeModal(opts = {}) {
    if (!activeModalName) return;
    const closingName = activeModalName;
    const wasPreview = currentAdIsPreview;
    const el = getModalEl(closingName);
    if (el) el.hidden = true;
    activeModalName = null;
    document.body.style.overflow = '';

    if (closingName === 'ad' && !wasPreview && licenseApi && typeof licenseApi.recordAdDismissed === 'function') {
      licenseApi.recordAdDismissed();
    }

    if (opts.restoreFocus !== false && lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      try {
        lastFocusedEl.focus();
      } catch (_) {
        // ignore
      }
    }
    lastFocusedEl = null;
  }

  function openAdPopup(opts = {}) {
    const preview = opts.preview === true;
    if (!preview && licenseApi && licenseApi.getStatus().isAdFree) return;
    if (activeModalName === 'adfree' && !preview) return; // Don't interrupt UID entry

    if (activeModalName && activeModalName !== 'ad') {
      closeModal({ restoreFocus: false });
    }

    const dialog = getModalEl('ad');
    if (!dialog) return;
    lastFocusedEl = document.activeElement;
    currentAdIsPreview = preview;

    const dismissBtn = document.getElementById('ad-popup-dismiss-btn');
    if (dismissBtn) {
      dismissBtn.textContent = preview ? '閉じる（プレビュー）' : '閉じる（次は30分後）';
    }

    dialog.hidden = false;
    activeModalName = 'ad';
    document.body.style.overflow = 'hidden';

    if (!preview && licenseApi && typeof licenseApi.recordAdShown === 'function') {
      licenseApi.recordAdShown();
    }

    const titleEl = document.getElementById('dialog-ad-title');
    if (titleEl) titleEl.focus();
  }

  function openAdFreeDialog() {
    if (activeModalName && activeModalName !== 'adfree') {
      closeModal({ restoreFocus: false });
    }
    const dialog = getModalEl('adfree');
    if (!dialog) return;
    lastFocusedEl = document.activeElement;
    renderAdFreeDialog();
    dialog.hidden = false;
    activeModalName = 'adfree';
    document.body.style.overflow = 'hidden';
    const titleEl = document.getElementById('dialog-adfree-title');
    if (titleEl) titleEl.focus();
  }

  function applyLicenseUi() {
    const lic = licenseApi ? licenseApi.getStatus() : { plan: 'free', isAdFree: false };
    const adFree = Boolean(lic.isAdFree);

    const headerAdBtn = document.getElementById('header-ad-btn');
    if (headerAdBtn) headerAdBtn.hidden = adFree;

    const footerLicBtn = document.getElementById('footer-license-btn');
    if (footerLicBtn) {
      footerLicBtn.textContent = adFree ? `Hisator ${String(lic.plan || 'pro').toUpperCase()}（広告非表示）` : '広告非表示';
    }

    if (adFree && activeModalName === 'ad') {
      closeModal({ restoreFocus: true });
    }
    if (activeModalName === 'adfree') {
      renderAdFreeDialog();
    }
  }

  function formatDateJa(ts) {
    try {
      return new Date(ts).toLocaleString('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (_) {
      return new Date(ts).toLocaleString();
    }
  }

  function renderAdFreeDialog() {
    const body = document.getElementById('adfree-dialog-body');
    if (!body) return;
    const lic = licenseApi ? licenseApi.getStatus() : { plan: 'free', isAdFree: false, uid: null, verifiedAt: null, reason: null };
    const planLabel = String(lic.plan || 'free').toUpperCase();

    let descText = 'HisatorNotebook に Google アカウントでログインしている方は、Free プランでも利用者 ID (UID) を入力すると広告が非表示になります。';
    if (lic.isAdFree) {
      descText = `HisatorNotebook ${planLabel} の利用者 ID で広告を非表示にしています。ヘッダー広告と画面中央の広告は表示されません。`;
    } else if (lic.reason === 'lapsed') {
      descText = '登録した利用者 ID をログイン済みのアカウントとして確認できなくなったため、広告表示に戻りました。';
    } else if (lic.reason === 'unverified') {
      descText = 'しばらく利用者 ID を確認できていないため、広告表示に戻っています。オンライン時に自動で再確認します。';
    }

    const metaItems = [];
    if (lic.uid) {
      metaItems.push(`<li>登録中の利用者 ID：<code>${escapeHtml(lic.uid)}</code></li>`);
    }
    if (lic.verifiedAt) {
      metaItems.push(`<li>最終確認：${escapeHtml(formatDateJa(lic.verifiedAt))}</li>`);
    }
    if (!lic.isAdFree && licenseApi) {
      const nextAt = licenseApi.getNextAdAt();
      if (nextAt) {
        const diffMin = Math.max(0, Math.ceil((nextAt - Date.now()) / 60000));
        metaItems.push(
          diffMin <= 1
            ? '<li>次回の広告：間もなく画面中央に表示されます（30分に1回）</li>'
            : `<li>次回の広告まで：約 ${diffMin} 分（30分に1回、画面中央に表示）</li>`
        );
      }
    }

    body.innerHTML = `
      <div class="license-status-card${lic.isAdFree ? ' is-pro' : ''}">
        <div class="license-status-head">
          <span class="license-plan-badge">${lic.isAdFree ? `✓ HisatorNotebook ${escapeHtml(planLabel)} で広告非表示中` : '広告あり'}</span>
          ${lic.uid ? '<button type="button" class="link-action-btn" id="license-clear-btn">登録を解除</button>' : ''}
        </div>
        <p class="license-status-desc">${escapeHtml(descText)}</p>
        ${metaItems.length ? `<ul class="license-meta-list">${metaItems.join('')}</ul>` : ''}
      </div>

      <form class="license-form" id="license-uid-form" novalidate>
        <label for="license-uid-input">HisatorNotebook の利用者 ID (UID)</label>
        <input type="text" id="license-uid-input" value="${escapeHtml(lic.uid || '')}" placeholder="利用者 ID を貼り付け" autocomplete="off" spellcheck="false">
        <p class="license-how-to">HisatorNotebook の設定 →「Google アカウント」にある「利用者 ID (UID)」をコピーして貼り付けてください。</p>
        <p class="license-feedback" id="license-feedback" hidden></p>
        <div class="license-actions-row">
          <button type="submit" class="ad-btn ad-btn-primary" id="license-submit-btn">確認して広告を非表示にする</button>
          ${!lic.isAdFree ? '<button type="button" class="ad-btn ad-btn-secondary" id="license-preview-ad-btn">画面中央の広告をプレビュー</button>' : ''}
        </div>
      </form>
    `;

    const clearBtn = document.getElementById('license-clear-btn');
    if (clearBtn && licenseApi) {
      clearBtn.addEventListener('click', () => {
        licenseApi.clearUid();
      });
    }

    const previewBtn = document.getElementById('license-preview-ad-btn');
    if (previewBtn) {
      previewBtn.addEventListener('click', () => {
        openAdPopup({ preview: true });
      });
    }

    const form = document.getElementById('license-uid-form');
    const input = document.getElementById('license-uid-input');
    const submitBtn = document.getElementById('license-submit-btn');
    const feedbackEl = document.getElementById('license-feedback');

    if (form && input && submitBtn && feedbackEl) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!licenseApi) return;

        const showMsg = (msg, isError) => {
          feedbackEl.textContent = msg;
          feedbackEl.classList.toggle('is-error', isError);
          feedbackEl.classList.toggle('is-success', !isError);
          feedbackEl.hidden = false;
        };

        submitBtn.disabled = true;
        submitBtn.textContent = '確認中...';
        feedbackEl.hidden = true;

        const res = await licenseApi.applyUid(input.value);
        submitBtn.disabled = false;
        submitBtn.textContent = '確認して広告を非表示にする';

        if (res.ok) {
          const verifiedPlan = String(res.status?.plan || 'free').toUpperCase();
          showToast(`HisatorNotebook ${verifiedPlan} を確認しました。広告を非表示にしました。`);
          renderAdFreeDialog();
          return;
        }

        const errorMap = {
          empty: '利用者 ID (UID) を入力してください。',
          format: '利用者 ID の形式が正しくありません。HisatorNotebook からコピーした ID をそのまま貼り付けてください。',
          'not-pro': 'この利用者 ID はログイン済みのアカウントではありません。HisatorNotebook の設定 →「Google アカウント」でログインしてから入力してください。',
          'rate-limit': '確認の回数が多すぎます。1分ほど待ってから再度お試しください。',
          storage: 'ブラウザの保存領域が利用できないため、登録できません。',
          network: '確認できませんでした。インターネット接続を確認して、しばらくしてから再度お試しください。'
        };
        showMsg(errorMap[res.reason] || errorMap.network, true);
      });
    }
  }

  function initAdsAndModals() {
    document.querySelectorAll('[data-open-ad]').forEach((btn) => {
      btn.addEventListener('click', () => openAdPopup({ preview: true }));
    });

    document.querySelectorAll('[data-open-license]').forEach((btn) => {
      btn.addEventListener('click', () => openAdFreeDialog());
    });

    const adLicenseBtn = document.getElementById('ad-popup-license-btn');
    if (adLicenseBtn) {
      adLicenseBtn.addEventListener('click', () => openAdFreeDialog());
    }

    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.closest('[data-dialog-close]')) {
          closeModal();
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeModalName) {
        e.preventDefault();
        closeModal();
      }
    });

    if (licenseApi) {
      licenseApi.onChange(() => applyLicenseUi());
      licenseApi.setAdTriggerHandler((opts) => {
        openAdPopup({ preview: opts && opts.preview === true });
      });
    }

    applyLicenseUi();
  }

  /* -------------------- Delegated Copy & Global Hotkeys -------------------- */
  function initGlobalInteractions() {
    document.addEventListener('click', (e) => {
      const copyTrigger = e.target.closest('[data-copy]');
      if (copyTrigger) {
        const text = copyTrigger.dataset.copy;
        copyText(text, text.length > 36 ? text.slice(0, 36) + '…' : text);
        return;
      }

      const codeCopyBtn = e.target.closest('[data-copy-target]');
      if (codeCopyBtn) {
        const targetEl = document.getElementById(codeCopyBtn.dataset.copyTarget);
        if (targetEl) {
          copyText(targetEl.textContent, codeCopyBtn.dataset.copyLabel || 'コードスニペット');
        }
      }
    });

    const headerSearchBtn = document.getElementById('header-search-trigger');
    const focusSearch = () => {
      setActiveSection('commands', { scrollToWorkspace: true, forceScroll: true });
      const input = document.getElementById('cmd-search-input');
      if (input) setTimeout(() => input.focus(), 120);
    };
    if (headerSearchBtn) {
      headerSearchBtn.addEventListener('click', focusSearch);
    }

    document.addEventListener('keydown', (e) => {
      if (activeModalName) return;
      const tag = (e.target && e.target.tagName) || '';
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        focusSearch();
      } else if (!isInput && e.key === '/') {
        e.preventDefault();
        focusSearch();
      }
    });
  }

  /* -------------------- Boot -------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderCounts();
    initPrimaryNavigation();
    renderComparisonAndRosetta();
    initSlashExplorer();
    initMcpBuilder();
    initSubTabs('compare-subtabs');
    initSubTabs('mcp-subtabs');
    initSubTabs('arch-subtabs');
    initSubTabs('cli-subtabs');
    initBuiltinTools();
    renderHooksAndSkills();
    initCliAndShortcuts();
    initGlobalInteractions();
    initAdsAndModals();
    loadVisitorCount();
  });
})();
