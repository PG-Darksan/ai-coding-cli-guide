/* ==========================================================================
   AI Coding CLI Reference — Interactive App Controller
   Zero external dependencies, fast static runtime for GitHub Pages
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

  const TOOL_META = {
    codex: { label: 'Codex', dotClass: 'platform-dot--codex', tagClass: 'tool-tag--codex' },
    claude: { label: 'Claude Code', dotClass: 'platform-dot--claude', tagClass: 'tool-tag--claude' },
    agy: { label: 'Antigravity', dotClass: 'platform-dot--agy', tagClass: 'tool-tag--agy' }
  };

  const state = {
    cmdTool: 'all',
    cmdCategory: 'all',
    cmdQuery: '',
    cmdView: 'cards',
    toolFilter: 'all',
    toolQuery: '',
    cliFilter: 'all',
    activePresetId: 'context7',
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

  /* -------------------- Hero Stats & Counts -------------------- */
  function renderHeroStats() {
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

    setEl('stat-slash-total', `${counts.all}`);
    setEl('stat-tools-total', `${BUILTIN_TOOLS.length}`);
    setEl('stat-cli-total', `${CLI_SUBCOMMANDS.length}`);
    setEl('stat-shortcuts-total', `${KEYBOARD_SHORTCUTS.length}`);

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
          <th scope="row">
            <strong>${escapeHtml(row.intent)}</strong>
            ${row.note ? `<span class="cell-note">${escapeHtml(row.note)}</span>` : ''}
          </th>
          <td>${renderChip(row.codex)}</td>
          <td>${renderChip(row.claude)}</td>
          <td>${renderChip(row.agy)}</td>
        </tr>`
      ).join('');
    }
  }

  /* -------------------- Slash Command Explorer -------------------- */
  function initSlashExplorer() {
    const chipContainer = document.getElementById('cmd-category-chips');
    if (chipContainer) {
      chipContainer.innerHTML = CATEGORIES.map(
        (cat) => `
        <button type="button" class="chip-btn${cat.id === 'all' ? ' is-active' : ''}" data-cmd-cat="${cat.id}">
          ${escapeHtml(cat.label)}
        </button>`
      ).join('');

      chipContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cmd-cat]');
        if (!btn) return;
        state.cmdCategory = btn.dataset.cmdCat;
        chipContainer.querySelectorAll('.chip-btn').forEach((el) => el.classList.toggle('is-active', el === btn));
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
        setCommandPlatformFilter(targetTool);
        const sec = document.getElementById('slash-commands');
        if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      });
    });

    const searchInput = document.getElementById('cmd-search-input');
    const clearBtn = document.getElementById('cmd-search-clear');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.cmdQuery = searchInput.value.trim();
        if (clearBtn) clearBtn.hidden = state.cmdQuery.length === 0;
        renderSlashCommands();
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        state.cmdQuery = '';
        clearBtn.hidden = true;
        searchInput.focus();
        renderSlashCommands();
      });
    }

    // View mode toggle
    document.querySelectorAll('[data-cmd-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cmdView = btn.dataset.cmdView;
        document.querySelectorAll('[data-cmd-view]').forEach((el) => {
          const active = el === btn;
          el.classList.toggle('is-active', active);
          el.setAttribute('aria-pressed', String(active));
        });
        renderSlashCommands();
      });
    });

    // Reset filters button
    const resetBtn = document.getElementById('cmd-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetSlashFilters);
    }

    renderSlashCommands();
  }

  function setCommandPlatformFilter(toolId) {
    state.cmdTool = toolId;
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
    const searchInput = document.getElementById('cmd-search-input');
    const clearBtn = document.getElementById('cmd-search-clear');
    if (searchInput) searchInput.value = '';
    if (clearBtn) clearBtn.hidden = true;
    document.querySelectorAll('[data-cmd-tool]').forEach((el) => {
      const active = el.dataset.cmdTool === 'all';
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-cmd-cat]').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.cmdCat === 'all');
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
    if (!host) return;

    const list = getFilteredCommands();
    const isFiltered = state.cmdTool !== 'all' || state.cmdCategory !== 'all' || state.cmdQuery !== '';

    if (statusText) {
      statusText.textContent = `${list.length} 件を表示中（全 ${SLASH_COMMANDS.length} 件）`;
    }
    if (resetBtn) {
      resetBtn.hidden = !isFiltered;
    }

    if (list.length === 0) {
      host.innerHTML = `
        <div class="empty-state">
          <p>条件に一致するスラッシュコマンドが見つかりませんでした。</p>
          <button type="button" class="platform-filter-btn" id="empty-reset-btn">フィルタをリセット</button>
        </div>`;
      const emptyBtn = document.getElementById('empty-reset-btn');
      if (emptyBtn) emptyBtn.addEventListener('click', resetSlashFilters);
      return;
    }

    if (state.cmdView === 'table') {
      host.innerHTML = `
        <div class="table-frame">
          <div class="table-scroll">
            <table class="ref-table">
              <thead>
                <tr>
                  <th>コマンド</th>
                  <th>ツール</th>
                  <th>サーフェス / 種別</th>
                  <th>解説・ポイント</th>
                </tr>
              </thead>
              <tbody>
                ${list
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
                      <td><span class="tool-tag ${meta.tagClass}">${meta.label}</span></td>
                      <td>
                        <span class="meta-tag">${escapeHtml(item.surface)}</span>
                        ${item.kind !== 'Built-in' ? `<span class="meta-tag${item.kind === 'Deprecated' ? ' meta-tag--deprecated' : ''}">${escapeHtml(item.kind)}</span>` : ''}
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
      return;
    }

    host.innerHTML = `
      <div class="cmd-grid">
        ${list
          .map((item) => {
            const meta = TOOL_META[item.tool];
            const kindBadge =
              item.kind !== 'Built-in'
                ? `<span class="meta-tag${item.kind === 'Deprecated' ? ' meta-tag--deprecated' : ''}">${escapeHtml(item.kind)}</span>`
                : '';
            const aliasText = item.aliases.length
              ? `<div><strong>別名:</strong> ${item.aliases.map((a) => `<code class="inline-code">${escapeHtml(a)}</code>`).join(' ')}</div>`
              : '';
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
              <div class="cmd-badges">
                <span class="tool-tag ${meta.tagClass}">${meta.label}</span>
                <span class="meta-tag">${escapeHtml(item.surface)}</span>
                ${kindBadge}
              </div>
              <p class="cmd-desc">${escapeHtml(item.desc)}</p>
              <div class="cmd-meta-foot">
                ${aliasText}
                ${item.example ? `<div class="cmd-example" title="使用例">$ ${escapeHtml(item.example)}</div>` : ''}
                ${item.note ? `<div>${escapeHtml(item.note)}</div>` : ''}
              </div>
            </article>`;
          })
          .join('')}
      </div>`;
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
    renderMcpOutputs();

    // MCP CLI Commands comparison table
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

    /* 1. Codex (CLI + config.toml) */
    let codexCli = '';
    let codexToml = '';
    if (isStdio) {
      const envFlag = hasEnv ? ` --env ${m.envKey}=${envValDisplay}` : '';
      codexCli = `codex mcp add ${name}${envFlag} -- ${m.command || 'npx'}${argsArr.length ? ' ' + argsArr.join(' ') : ''}`;
      codexToml = `[mcp_servers.${name}]\ncommand = "${m.command || 'npx'}"\nargs = [${argsArr.map((a) => `"${a}"`).join(', ')}]`;
      if (hasEnv) {
        codexToml += `\nenv_vars = ["${m.envKey}"]`;
      }
      codexToml += `\nstartup_timeout_sec = 20\ntool_timeout_sec = 60`;
    } else {
      codexCli = `codex mcp add ${name} --url ${m.url || 'https://api.example.com/mcp'}`;
      codexToml = `[mcp_servers.${name}]\nurl = "${m.url || 'https://api.example.com/mcp'}"`;
      if (hasEnv) {
        codexToml += `\nbearer_token_env_var = "${m.envKey}"`;
      }
      codexToml += `\nstartup_timeout_sec = 20\ntool_timeout_sec = 60`;
    }

    /* 2. Claude Code (CLI + .mcp.json) */
    let claudeCli = '';
    let claudeJsonObj = {};
    if (isStdio) {
      const envFlag = hasEnv ? ` --env ${m.envKey}=${envValDisplay}` : '';
      claudeCli = `claude mcp add --transport stdio${envFlag} ${name} -- ${m.command || 'npx'}${argsArr.length ? ' ' + argsArr.join(' ') : ''}`;
      const entry = {
        type: 'stdio',
        command: m.command || 'npx',
        args: argsArr
      };
      if (hasEnv) {
        entry.env = { [m.envKey]: `\${${m.envKey}}` };
      }
      claudeJsonObj = { mcpServers: { [name]: entry } };
    } else {
      const headerFlag = hasEnv ? ` \\\n  --header "Authorization: Bearer \${${m.envKey}}"` : '';
      claudeCli = `claude mcp add --transport http ${name} ${m.url || 'https://api.example.com/mcp'}${headerFlag}`;
      const entry = {
        type: 'http',
        url: m.url || 'https://api.example.com/mcp'
      };
      if (hasEnv) {
        entry.headers = { Authorization: `Bearer \${${m.envKey}}` };
      }
      claudeJsonObj = { mcpServers: { [name]: entry } };
    }
    const claudeJson = JSON.stringify(claudeJsonObj, null, 2);

    /* 3. Antigravity (CLI + mcp_config.json) */
    let agyCli = '';
    let agyJsonObj = {};
    if (isStdio) {
      agyCli = `agy mcp add ${name} -- ${m.command || 'npx'}${argsArr.length ? ' ' + argsArr.join(' ') : ''}`;
      const entry = {
        command: m.command || 'npx',
        args: argsArr
      };
      if (hasEnv) {
        entry.env = { [m.envKey]: envValDisplay };
      }
      entry.timeoutSeconds = 180;
      agyJsonObj = { mcpServers: { [name]: entry } };
    } else {
      agyCli = `agy mcp add ${name} --url ${m.url || 'https://api.example.com/mcp'}`;
      const entry = {
        serverUrl: m.url || 'https://api.example.com/mcp'
      };
      if (hasEnv) {
        entry.headers = { Authorization: `Bearer ${envValDisplay}` };
      }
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

  /* -------------------- Architecture Section (Sub-tabs & Tables) -------------------- */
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
      const input = document.getElementById('cmd-search-input');
      const sec = document.getElementById('slash-commands');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (input) setTimeout(() => input.focus(), 220);
    };
    if (headerSearchBtn) {
      headerSearchBtn.addEventListener('click', focusSearch);
    }

    document.addEventListener('keydown', (e) => {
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

    // Subtle scrollspy for top nav
    const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));
    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute('href')?.replace('#', '');
        return id ? document.getElementById(id) : null;
      })
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${id}`));
            }
          });
        },
        { rootMargin: '-20% 0px -68% 0px' }
      );
      sections.forEach((sec) => observer.observe(sec));
    }
  }

  /* -------------------- Boot -------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderHeroStats();
    renderComparisonAndRosetta();
    initSlashExplorer();
    initMcpBuilder();
    initSubTabs('arch-subtabs');
    initSubTabs('cli-subtabs');
    initBuiltinTools();
    renderHooksAndSkills();
    initCliAndShortcuts();
    initGlobalInteractions();
  });
})();
