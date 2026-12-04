/* ==========================================================================
   MCP, Built-in Tools, Lifecycle Hooks, Skills, CLI & Shortcuts Dataset
   Codex · Claude Code · Antigravity (Dec 2026 Verified Reference)
   ========================================================================== */

window.CLI_GUIDE_EXT = (() => {
  const COMPARISON_MATRIX = [
    {
      axis: '提供元 / CLI バイナリ',
      codex: 'OpenAI — `codex`',
      claude: 'Anthropic — `claude`',
      agy: 'Google — `agy`'
    },
    {
      axis: '対応サーフェス',
      codex: 'Codex CLI (TUI) / ChatGPT Desktop App / VS Code・Xcode拡張 / Codex Cloud / App Server',
      claude: 'Claude Code CLI / Desktop App / VS Code・JetBrains拡張 / claude.ai Cloud / Remote Control',
      agy: 'Antigravity CLI (TUI) / Antigravity App / Antigravity IDE / VS Code・JetBrains・Xcode・ACP拡張 / Remote Agents'
    },
    {
      axis: '永続指示ファイル',
      codex: '`AGENTS.md`（階層上書き対応）＋ `~/.codex/AGENTS.md`',
      claude: '`CLAUDE.md`（プロジェクト・ユーザー・サブディレクトリ階層）＋ Auto Memory',
      agy: '`GEMINI.md` / `.agents/rules/*.md`（常時・glob条件・モデル自動適用）'
    },
    {
      axis: 'メイン設定ファイル',
      codex: '`~/.codex/config.toml` / 信頼済みプロジェクト `.codex/config.toml`（TOML形式）',
      claude: '`~/.claude/settings.json` / `.claude/settings.json` / `.claude/settings.local.json`（JSON）',
      agy: '`~/.gemini/antigravity-cli/settings.json`（JSON Schema 補完対応）'
    },
    {
      axis: 'MCP サーバー設定',
      codex: '`config.toml` 内の `[mcp_servers.<id>]` テーブル（CLI・App・IDE で自動共有）',
      claude: '`.mcp.json`（プロジェクト共有）／ `~/.claude.json`（ローカル・ユーザー）／ `--mcp-config`',
      agy: '`~/.gemini/config/mcp_config.json`（グローバル）／ `.agents/mcp_config.json`（ワークスペース）'
    },
    {
      axis: 'MCP トランスポート & 認証',
      codex: 'STDIO・Streamable HTTP / Bearer 環境変数・OAuth (CIMD / DCR)・ChatGPT Session',
      claude: 'STDIO・Streamable HTTP・SSE（非推奨自動フォールバック）・WebSocket (`ws`) / OAuth・動的ヘッダー (`headersHelper`)',
      agy: 'STDIO・Streamable HTTP (`serverUrl`) / OAuth PKCE (CIMD / DCR)・Google ADC (`google_credentials`)・カスタムヘッダー'
    },
    {
      axis: 'MCP コンテキスト最適化',
      codex: 'Server `instructions`（先頭512文字重視）＋ `enabled_tools` / `disabled_tools` フィルタ',
      claude: 'MCP Tool Search（`ENABLE_TOOL_SEARCH=auto` による遅延読込）＋ Discovery Cache（`MCP_DISCOVERY_CACHE`）',
      agy: 'デフォルト Lazy Loading（スキーマをディスクへキャッシュし `call_mcp_tool` 経由）＋ 重要ツールのみ `eager: true`'
    },
    {
      axis: 'MCP 独自拡張',
      codex: 'MCP Tool Hooks（ライフサイクルイベントから直接 MCP ツール呼出）・Sites ホスト Plugin・WebMCP',
      claude: 'MCP Channels（`--channels` プッシュ通知）・MCP Tasks（非同期バックグラウンド）・`claude mcp serve`（自身をMCP化）',
      agy: 'MCP Apps（`ui://` インタラクティブ画面をインライン／サイドパネル／全画面描画）・`agy acp`（Agent Client Protocol）'
    },
    {
      axis: 'Agent Skills 格納先',
      codex: '`~/.agents/skills/` および `.agents/skills/`（`SKILL.md`＋`scripts/`＋`references/`）。`$skill` または `/skills` で呼出',
      claude: '`~/.claude/skills/` および `.claude/skills/`（カスタムコマンド統合）。`/skill-name` で最大6個まで連結実行可',
      agy: '`~/.gemini/config/skills/` および `.agents/skills/`。自動 `/<skill-name>` 化。20,000トークン共通予算管理'
    },
    {
      axis: 'ライフサイクルフック',
      codex: '`hooks.json` または `config.toml`（14イベント）。`command` と `mcp_tool` 型＋`async: true`対応。`/hooks` ハッシュ承認制',
      claude: '`settings.json`（20+イベント）。`command` / `http` / `prompt` / `agent` の4種ハンドラ＋細粒度 `if` フィルタ',
      agy: '`hooks.json`（6イベント）。`PreToolUse` で `overwrite` 引数書換や `injectSteps` による動的コンテキスト注入が可能'
    },
    {
      axis: '並列・マルチエージェント',
      codex: 'Subagents（`config.toml [agents]`）・`--worktree` 分離・`codex agents` コマンドセンター・Cloud並列実行',
      claude: 'Subagents（`.claude/agents/`）・Agent Teams・`/batch`（5〜30並列Worktree）・`/fork`・`/deep-research`・クロスセッション通信',
      agy: 'Subagents（`define_subagent` / `invoke_subagent`）・`/swarm`（共有ボード最大10体）・`/teamwork`・`/run-workflow`（Python制御）'
    },
    {
      axis: '権限・サンドボックス',
      codex: 'OSサンドボックス（`read-only` / `workspace-write` / `danger-full-access`）＋ `--approve-for-me` 自動承認レビュー',
      claude: '6種の権限モード（`default` / `acceptEdits` / `plan` / `auto` 分類器 / `dontAsk` / `bypassPermissions`）＋ `/sandbox`',
      agy: '実行モード（`default` / `accept-edits` / `auto` / `plan`）＋ OS Terminal Sandbox ＋ Artifact Review ポリシー'
    },
    {
      axis: 'ヘッドレス / CI 自動化',
      codex: '`codex exec`（JSONL出力・セッション再開可）・`codex review`・GitHub Action・Codex SDK',
      claude: '`claude -p`（`--output-format json|stream-json`・`--json-schema`・`--max-budget-usd`）・GitHub App・Agent SDK',
      agy: '`agy -p`（`--output-format json|stream-json`・`--json-schema`・`--print-timeout`）・Python Antigravity SDK'
    },
    {
      axis: 'プラグイン配布形式',
      codex: '`.codex-plugin/plugin.json`＋`codex plugin`（マーケットプレイス・スキル・MCP・フック同梱）',
      claude: '`.claude-plugin/`＋`/plugin`（スキル・フック・サブエージェント・MCP同梱・公式マーケットプレイス）',
      agy: '`plugin.json`＋`agy plugin validate`（スキル・MCP・MCP Apps・サブエージェント・ルール・フック同梱）'
    }
  ];

  /* ======================== MCP PRESETS FOR LIVE BUILDER ======================== */
  const MCP_PRESETS = [
    {
      id: 'context7',
      label: 'Context7 (最新ドキュメント)',
      name: 'context7',
      transport: 'stdio',
      command: 'npx',
      args: '-y @upstash/context7-mcp',
      url: '',
      envKey: '',
      envVal: ''
    },
    {
      id: 'github',
      label: 'GitHub (公式リモート)',
      name: 'github',
      transport: 'http',
      command: '',
      args: '',
      url: 'https://api.githubcopilot.com/mcp/',
      envKey: 'GITHUB_PERSONAL_ACCESS_TOKEN',
      envVal: 'ghp_xxxxxxxxxxxx'
    },
    {
      id: 'postgres',
      label: 'PostgreSQL (DB調査)',
      name: 'postgres',
      transport: 'stdio',
      command: 'npx',
      args: '-y @modelcontextprotocol/server-postgres',
      url: '',
      envKey: 'POSTGRES_URL',
      envVal: 'postgresql://user:pass@localhost:5432/appdb'
    },
    {
      id: 'notion',
      label: 'Notion (OAuth HTTP)',
      name: 'notion',
      transport: 'http',
      command: '',
      args: '',
      url: 'https://mcp.notion.com/mcp',
      envKey: '',
      envVal: ''
    },
    {
      id: 'playwright',
      label: 'Playwright (ブラウザ自動化)',
      name: 'playwright',
      transport: 'stdio',
      command: 'npx',
      args: '-y @playwright/mcp@latest',
      url: '',
      envKey: '',
      envVal: ''
    },
    {
      id: 'linear',
      label: 'Linear (Issue管理)',
      name: 'linear',
      transport: 'http',
      command: '',
      args: '',
      url: 'https://mcp.linear.app/mcp',
      envKey: 'LINEAR_API_KEY',
      envVal: 'lin_api_xxxxxxxx'
    },
    {
      id: 'sentry',
      label: 'Sentry (エラー監視)',
      name: 'sentry',
      transport: 'http',
      command: '',
      args: '',
      url: 'https://mcp.sentry.dev/mcp',
      envKey: '',
      envVal: ''
    },
    {
      id: 'filesystem',
      label: 'Filesystem (ローカルFS)',
      name: 'filesystem',
      transport: 'stdio',
      command: 'npx',
      args: '-y @modelcontextprotocol/server-filesystem /path/to/allowed/dir',
      url: '',
      envKey: '',
      envVal: ''
    }
  ];

  const MCP_CLI_COMMANDS = [
    {
      op: 'STDIO サーバー追加',
      codex: 'codex mcp add <name> --env K=V -- <cmd> [args]',
      claude: 'claude mcp add --transport stdio --env K=V <name> -- <cmd> [args]',
      agy: 'agy mcp add <name> -- <cmd> [args]'
    },
    {
      op: 'リモート HTTP サーバー追加',
      codex: 'codex mcp add <name> --url https://.../mcp',
      claude: 'claude mcp add --transport http <name> https://.../mcp',
      agy: 'agy mcp add <name> --url https://.../mcp'
    },
    {
      op: '登録済みサーバー一覧・状態確認',
      codex: 'codex mcp list',
      claude: 'claude mcp list',
      agy: 'agy mcp list'
    },
    {
      op: 'サーバー詳細表示',
      codex: 'codex mcp get <name>',
      claude: 'claude mcp get <name>',
      agy: '/mcp（インタラクティブ詳細）'
    },
    {
      op: 'OAuth ログイン / ログアウト',
      codex: 'codex mcp login <name> [--no-browser]',
      claude: 'claude mcp login <name> [--no-browser]',
      agy: '/mcp 画面から OAuth 認証（CIMD / DCR 自動検出）'
    },
    {
      op: 'サーバーの有効化 / 無効化',
      codex: 'config.toml で enabled = false',
      claude: '/mcp disable <name>（または enable）',
      agy: 'agy mcp disable <name> / enable <name>'
    },
    {
      op: 'サーバー削除',
      codex: 'codex mcp remove <name>',
      claude: 'claude mcp remove <name> [--scope project]',
      agy: 'agy mcp remove <name>'
    },
    {
      op: 'JSON 文字列から直接追加 / 自身をサーバー化',
      codex: 'codex app-server（専用プロトコルサーバー）',
      claude: 'claude mcp add-json <name> \'{...}\' / claude mcp serve',
      agy: 'agy acp（Agent Client Protocol stdio サーバー）'
    }
  ];

  /* ======================== BUILT-IN TOOLS REFERENCE ======================== */
  const BUILTIN_TOOLS = [
    // Claude Code Built-in Tools
    { tool: 'claude', name: 'Read', category: 'ファイル', perm: '不要 (作業外は要)', desc: 'ファイル内容を読み取ります（巨大ファイルの行範囲指定・画像・PDF・Notebook対応）。' },
    { tool: 'claude', name: 'Edit', category: 'ファイル', perm: '要承認', desc: '既存ファイルの特定箇所を正確に差分置換します。Edit許可ルールは同パスのReadも暗黙許可します。' },
    { tool: 'claude', name: 'Write', category: 'ファイル', perm: '要承認', desc: 'ファイルの新規作成または上書きを行います。Read拒否ルールがあるパスへの書き込みもブロックされます。' },
    { tool: 'claude', name: 'NotebookEdit', category: 'ファイル', perm: '要承認', desc: 'Jupyter Notebook (.ipynb) のセルを追加・置換・削除します。' },
    { tool: 'claude', name: 'Glob / Grep', category: '検索', perm: '不要', desc: '高速なファイルパターン検索および正規表現によるコード全文検索を行います。' },
    { tool: 'claude', name: 'LSP', category: 'コード解析', perm: '不要', desc: 'Language Server Protocol 経由で定義ジャンプ、参照検索、型エラー・警告の取得を行います。' },
    { tool: 'claude', name: 'Bash / PowerShell', category: '実行', perm: '要承認 (読取系除く)', desc: 'シェルコマンドや Windows PowerShell コマンドを実行します。バックグラウンド実行にも対応。' },
    { tool: 'claude', name: 'Monitor', category: '実行', perm: '要承認', desc: 'コマンドをバックグラウンド監視し出力行ごとに反応します。WebSocket イベント監視にも対応。' },
    { tool: 'claude', name: 'Agent', category: 'エージェント', perm: '不要', desc: '独立コンテキストのサブエージェント、Agent Team メンバー、またはフォークを起動します。' },
    { tool: 'claude', name: 'SendMessage / ListAgents', category: 'エージェント', perm: '不要', desc: 'サブエージェント、チームメイト、他ローカル／クラウド／Remote Control セッション間でメッセージ通信します。' },
    { tool: 'claude', name: 'EnterPlanMode / ExitPlanMode', category: '計画・分離', perm: 'Exit時 要承認', desc: 'コード編集を行わずに設計調査する Plan モードへ移行し、完了時に計画書を承認提示します。' },
    { tool: 'claude', name: 'EnterWorktree / ExitWorktree', category: '計画・分離', perm: '一部 要承認', desc: '独立した Git worktree を作成・切替し、終了後に元ディレクトリへ復帰します。' },
    { tool: 'claude', name: 'WebFetch / WebSearch', category: 'Web', perm: '要承認', desc: '指定 URL の内容取得（専用サブエージェント要約対応）および Web 検索を実行します。' },
    { tool: 'claude', name: 'Skill / Workflow', category: '拡張', perm: 'スキルによる', desc: 'Agent Skills の実行および複数サブエージェントを統括する動的ワークフロースクリプトを実行します。' },
    { tool: 'claude', name: 'ToolSearch / WaitForMcpServers', category: 'MCP', perm: '不要', desc: '遅延ロードされた大量の MCP ツールを必要時に検索・読み込み、未接続サーバーの起動完了を待機します。' },
    { tool: 'claude', name: 'ListMcpResourcesTool / ReadMcpResourceTool', category: 'MCP', perm: '不要', desc: '接続中 MCP サーバーが公開するリソース一覧取得および URI 指定での読み取りを行います。' },
    { tool: 'claude', name: 'CronCreate / CronList / CronDelete', category: '自動化', perm: '不要', desc: 'セッション内スコープの定期・ワンショット実行スケジュールを登録・管理します。' },
    { tool: 'claude', name: 'RemoteTrigger', category: '自動化', perm: '変更時 要承認', desc: 'claude.ai 上のクラウド定期タスク（/schedule）を作成・更新・実行・一覧表示します。' },
    { tool: 'claude', name: 'TaskCreate / TaskUpdate / TaskList / TaskStop', category: 'タスク', perm: '不要', desc: '構造化タスクチェックリストの作成・状態更新およびバックグラウンドエージェントの停止を行います。' },
    { tool: 'claude', name: 'Artifact / SendUserFile / PushNotification', category: '出力・通知', perm: 'Artifact 要承認', desc: '対話 HTML/MD Artifact 公開、生成ファイルの端末送信、デスクトップ／スマホプッシュ通知を実行します。' },
    { tool: 'claude', name: 'AskUserQuestion', category: '対話', perm: '不要', desc: '要件確認や設計判断のため選択式質問 UI を提示します（タイムアウト自動続行設定可）。' },
    { tool: 'claude', name: 'REPL (Code Mode)', category: '実行', perm: '不要 (内部呼出検査)', desc: 'Code Mode 有効時に JavaScript を実行し複数ツールをプログラム的に連鎖呼び出しします。' },

    // Antigravity Built-in Tools
    { tool: 'agy', name: 'read_file', category: 'ファイル', perm: '作業内不要', desc: 'テキスト（最大800行／45KiB単位）、画像、PDF、動画、音声ファイルの内容を読み取ります。' },
    { tool: 'agy', name: 'write_file', category: 'ファイル', perm: '要承認 / Auto', desc: 'ファイルの新規作成・上書き・追記を行います。ArtifactMetadata 指定でレビュー可能 Artifact も作成。' },
    { tool: 'agy', name: 'edit_file', category: 'ファイル', perm: '要承認 / Auto', desc: '既存ファイル内の指定ブロックを正確に置換します（旧名 replace_file_content）。' },
    { tool: 'agy', name: 'run_command', category: '実行', perm: 'Sandbox / 要承認', desc: 'シェルコマンドを実行します。IsDaemon: true で常駐開発サーバー起動、NotificationTimeoutSeconds で進捗通知。' },
    { tool: 'agy', name: 'manage_task', category: '実行', perm: '不要', desc: 'バックグラウンド実行中コマンドの list / status / send_input / kill を操作します。' },
    { tool: 'agy', name: 'schedule', category: '自動化', perm: '設定による', desc: 'DurationSeconds や CronExpression によるワンショット／定期起動タイマーを設定します。' },
    { tool: 'agy', name: 'call_mcp_tool', category: 'MCP', perm: 'ルールによる', desc: 'デフォルトの Lazy Loading MCP ツールを ServerName・ToolName・Arguments 指定で呼び出します。' },
    { tool: 'agy', name: 'mcp_<server>_<tool>', category: 'MCP', perm: 'ルールによる', desc: 'mcp_config.json で "eager": true を指定した高頻度 MCP ツールを1ターンで直接呼び出します。' },
    { tool: 'agy', name: 'list_resources / read_resource', category: 'MCP', perm: '不要', desc: '接続中 MCP サーバーのリソース一覧取得および URI 指定での内容読み込みを行います。' },
    { tool: 'agy', name: 'search_web', category: 'Web', perm: 'ルールによる', desc: '最新技術ドキュメントや仕様確認のための Web 検索を実行します（ドメイン絞り込み対応）。' },
    { tool: 'agy', name: 'invoke_subagent / define_subagent', category: 'エージェント', perm: '不要', desc: '専門ロールを持つサブエージェントを動的に定義・起動します（research / browser / self / teamwork 等）。' },
    { tool: 'agy', name: 'send_message / manage_subagents', category: 'エージェント', perm: '不要', desc: '起動済みサブエージェントへの追加指示送信、稼働状態一覧、強制終了（kill / kill_all）を行います。' },
    { tool: 'agy', name: 'swarm', category: 'エージェント', perm: 'ユーザー起動', desc: '共有メッセージボード上で最大10体のワーカーと検証役を編成・モデル切替・協調動作させます。' },
    { tool: 'agy', name: 'browser (Subagent)', category: 'Web', perm: 'ドメイン許可制', desc: '実ブラウザを操作してクリック・入力・スクロール・スクリーンショット撮影・コンソール検査を行います。' },
    { tool: 'agy', name: 'ask_question', category: '対話', perm: '不要', desc: '設計方針や要件確認のため、推奨案付きの選択式モーダル質問をユーザーに提示します。' },
    { tool: 'agy', name: 'generate_image', category: 'メディア', perm: '不要', desc: 'UI モックアップ、アイコン、バナー素材などの画像を生成・編集し Artifact として保存します。' },

    // OpenAI Codex Tool Paths
    { tool: 'codex', name: 'Bash / exec_command', category: '実行', perm: 'Sandbox + 承認', desc: 'OS サンドボックス内でシェルコマンドを実行します。write_stdin による対話セッション継続にも対応。' },
    { tool: 'codex', name: 'apply_patch', category: 'ファイル', perm: 'Workspace内可', desc: '構造化パッチ形式でファイルを安全かつ高速に作成・編集・削除します（Hook では Edit / Write でもマッチ可）。' },
    { tool: 'codex', name: 'spawn_agent', category: 'エージェント', perm: '設定による', desc: '専用ロールやモデル・推論強度を指定したサブエージェントを起動します（Hook では Agent でもマッチ可）。' },
    { tool: 'codex', name: 'update_plan', category: '計画・分離', perm: '不要', desc: 'マルチステップタスクの進行計画と各ステップ状態を構造化して更新します。' },
    { tool: 'codex', name: 'mcp__<server>__<tool>', category: 'MCP', perm: '承認 / 自動レビュー', desc: 'config.toml または Plugin に登録された STDIO / Streamable HTTP MCP サーバーのツールを実行します。' },
    { tool: 'codex', name: 'WebSearch (cached / live)', category: 'Web', perm: 'フラグ制御', desc: 'デフォルトのキャッシュ検索、または --search フラグによるリアルタイム Web 検索を実行します。' },
    { tool: 'codex', name: 'Computer Use / Browser', category: 'Web・GUI', perm: 'OS権限要', desc: 'Desktop App およびブラウザ拡張機能経由で画面操作・Web 操作（WebMCP サイトツール含む）を行います。' },
    { tool: 'codex', name: 'Code Mode (JS)', category: '実行', perm: 'Hook 対象', desc: 'JavaScript コード経由で複数ツールをプログラム的に連続呼び出しする高速実行モードです。' }
  ];

  /* ======================== LIFECYCLE HOOKS COMPARISON ======================== */
  const HOOK_EVENTS = [
    {
      stage: 'セッション開始',
      codex: 'SessionStart（matcher: startup|resume|clear|compact|fork）',
      claude: 'SessionStart / Setup / InstructionsLoaded',
      agy: 'SessionStart（injectSteps で初期コンテキスト注入可）'
    },
    {
      stage: 'ユーザー入力時',
      codex: 'UserPromptSubmit',
      claude: 'UserPromptSubmit / UserPromptExpansion',
      agy: 'PreInvocation（モデル呼出直前）'
    },
    {
      stage: 'モデル呼出前後',
      codex: 'PreModelRequest / PostModelRequest（診断・トークン計測）',
      claude: 'PreModelSwitch / PostModelSwitch（モデル切替時）',
      agy: 'PreInvocation / PostInvocation（force_continue 制御可）'
    },
    {
      stage: 'ツール実行前（ブロック・引数書換）',
      codex: 'PreToolUse（deny / allow+updatedInput / exit 2）',
      claude: 'PreToolUse（allow / deny / ask / updatedInput / if 条件）',
      agy: 'PreToolUse（allow / auto_approve / deny / ask / force_ask / overwrite）'
    },
    {
      stage: '承認プロンプト発生時',
      codex: 'PermissionRequest（behavior: allow / deny）',
      claude: 'PermissionRequest / PermissionDenied',
      agy: 'PreToolUse の decision / permissionOverrides で統合制御'
    },
    {
      stage: 'ツール実行後（フォーマット・検査）',
      codex: 'PostToolUse（command & mcp_tool、async: true 対応）',
      claude: 'PostToolUse / PostToolUseFailure / PostToolBatch',
      agy: 'PostToolUse（matcher 正規表現対応、ツール実行監査）'
    },
    {
      stage: 'コンテキスト圧縮前後',
      codex: 'PreCompact / PostCompact（manual|auto）',
      claude: 'PreCompact / PostCompact',
      agy: 'SDK ライフサイクルで制御'
    },
    {
      stage: 'サブエージェント開始・終了',
      codex: 'SubagentStart / SubagentStop',
      claude: 'SubagentStart / SubagentStop / WorktreeCreate',
      agy: 'SDK サブエージェントイベントで制御'
    },
    {
      stage: 'ターン終了・中断・通知',
      codex: 'Stop / Interrupt / SessionEnd',
      claude: 'Stop / StopFailure / Notification / CwdChanged / SessionEnd',
      agy: 'Stop（decision: continue でチェック通過まで継続強制可）'
    },
    {
      stage: 'ハンドラ種別',
      codex: 'command（シェル）/ mcp_tool（接続済みMCPツール直接呼出）',
      claude: 'command / http（POST Webhook）/ prompt（LLM判定）/ agent',
      agy: 'command（JSON stdin → JSON stdout 契約）'
    }
  ];

  /* ======================== SKILLS & CUSTOMIZATION PATHS ======================== */
  const SKILLS_PATHS = [
    {
      item: 'プロジェクト指示書 / ルール',
      codex: 'AGENTS.md（ルート・各階層）',
      claude: 'CLAUDE.md / .claude/rules/*.md',
      agy: 'GEMINI.md / .agents/rules/*.md'
    },
    {
      item: 'グローバル指示書 / ルール',
      codex: '~/.codex/AGENTS.md',
      claude: '~/.claude/CLAUDE.md',
      agy: '~/.gemini/GEMINI.md / ~/.gemini/config/rules/'
    },
    {
      item: 'プロジェクト Agent Skills',
      codex: '.agents/skills/<name>/SKILL.md',
      claude: '.claude/skills/<name>/SKILL.md',
      agy: '.agents/skills/<name>/SKILL.md'
    },
    {
      item: 'グローバル Agent Skills',
      codex: '~/.agents/skills/<name>/SKILL.md',
      claude: '~/.claude/skills/<name>/SKILL.md',
      agy: '~/.gemini/config/skills/<name>/SKILL.md'
    },
    {
      item: 'カスタムサブエージェント',
      codex: '.codex/agents/<name>.toml',
      claude: '.claude/agents/<name>.md / ~/.claude/agents/',
      agy: '.agents/agents/<name>.md / ~/.gemini/config/agents/'
    },
    {
      item: 'MCP 設定ファイル',
      codex: '~/.codex/config.toml / .codex/config.toml',
      claude: '.mcp.json / ~/.claude.json',
      agy: '~/.gemini/config/mcp_config.json / .agents/mcp_config.json'
    },
    {
      item: 'フック設定ファイル',
      codex: '~/.codex/hooks.json / .codex/hooks.json',
      claude: '~/.claude/settings.json / .claude/settings.json',
      agy: '~/.gemini/config/hooks.json / .agents/hooks.json'
    },
    {
      item: 'プラグイン格納先',
      codex: '.codex-plugin/plugin.json',
      claude: '~/.claude/plugins/ / --plugin-dir',
      agy: '~/.gemini/config/plugins/<name>/ / .agents/plugins/'
    }
  ];

  /* ======================== CLI SUBCOMMANDS & FLAGS ======================== */
  const CLI_SUBCOMMANDS = [
    // Codex CLI
    { tool: 'codex', cmd: 'codex [PROMPT]', kind: 'Subcommand', desc: '対話型 TUI を起動します。初期プロンプトや -i 画像添付も可能。' },
    { tool: 'codex', cmd: 'codex exec (codex e)', kind: 'Subcommand', desc: '非対話（ヘッドレス）実行。標準出力や JSONL ストリーム出力、CI 組込に対応。' },
    { tool: 'codex', cmd: 'codex review [--uncommitted|--base|--commit]', kind: 'Subcommand', desc: '未コミット差分・ブランチ差分・特定コミットの非対話コードレビューを実行。' },
    { tool: 'codex', cmd: 'codex mcp [add|list|get|remove|login|logout]', kind: 'Subcommand', desc: 'STDIO / Streamable HTTP MCP サーバーの登録・OAuth 認証・管理。' },
    { tool: 'codex', cmd: 'codex agents / codex queue', kind: 'Subcommand', desc: '共有サーバー上のエージェントコマンドセンター起動および既存セッションへのメッセージ投入。' },
    { tool: 'codex', cmd: 'codex resume / fork / archive / delete', kind: 'Subcommand', desc: '保存済みセッションの再開・フォーク・アーカイブ・完全削除。' },
    { tool: 'codex', cmd: 'codex cloud / codex apply <TASK_ID>', kind: 'Subcommand', desc: 'Codex Cloud タスクの閲覧・実行およびクラウド生成差分のローカル適用。' },
    { tool: 'codex', cmd: 'codex sandbox / codex execpolicy', kind: 'Subcommand', desc: 'OS サンドボックス内での任意コマンド実行テストおよび権限ポリシー評価。' },
    { tool: 'codex', cmd: 'codex plugin / codex features / codex doctor', kind: 'Subcommand', desc: 'プラグイン管理、機能フラグ永続切替、ローカル環境・認証・設定の一括診断。' },
    { tool: 'codex', cmd: '--sandbox (-s) / --ask-for-approval (-a) / --approve-for-me', kind: 'Flag', desc: 'サンドボックス強度（read-only / workspace-write / danger-full-access）と承認制御。' },
    { tool: 'codex', cmd: '--worktree / --search / --oss / --profile (-p)', kind: 'Flag', desc: '管理 Git worktree 起動、ライブ Web 検索、Ollama/LM Studio 利用、設定プロファイル切替。' },
    { tool: 'codex', cmd: '--remote <ws://|unix://> / --config (-c) key=value', kind: 'Flag', desc: 'リモート app-server 接続および TOML 設定値のコマンドライン一時上書き。' },

    // Claude Code CLI
    { tool: 'claude', cmd: 'claude [query]', kind: 'Subcommand', desc: '対話型セッションを起動（初期クエリ指定可）。' },
    { tool: 'claude', cmd: 'claude -p "query" [--output-format json|stream-json]', kind: 'Subcommand', desc: 'SDK / ヘッドレス実行して終了。パイプ入力（cat log | claude -p）や --json-schema 構造化出力対応。' },
    { tool: 'claude', cmd: 'claude -c / claude -r "<session>" [--fork-session]', kind: 'Subcommand', desc: '直近会話の継続（-c）または ID・名前指定での再開（-r）。--fork-session で新規 ID 複製。' },
    { tool: 'claude', cmd: 'claude mcp [add|add-json|list|get|remove|login|logout|serve]', kind: 'Subcommand', desc: 'MCP サーバー設定・OAuth 認証・--web コネクタ追加・Claude Code 自身の MCP サーバー公開。' },
    { tool: 'claude', cmd: 'claude agents / attach / logs / respawn / stop / rm', kind: 'Subcommand', desc: '並列バックグラウンドセッションの監視、アタッチ、ログ閲覧、再起動、停止・削除。' },
    { tool: 'claude', cmd: 'claude ultrareview [pr#] [--json] [--post]', kind: 'Subcommand', desc: 'クラウドサンドボックスでの深層マルチエージェントレビューを非対話実行。' },
    { tool: 'claude', cmd: 'claude remote-control (claude rc) / claude --cloud', kind: 'Subcommand', desc: 'Remote Control サーバー起動またはクラウドセッションの新規作成・メッセージ送信。' },
    { tool: 'claude', cmd: 'claude plugin / claude import / claude doctor / claude purge', kind: 'Subcommand', desc: 'プラグイン管理、Codex/Gemini/Cursor からの設定移行、環境診断、プロジェクト別ローカル履歴消去。' },
    { tool: 'claude', cmd: 'claude daemon [status|logs|run|stop] / self-hosted-runner', kind: 'Subcommand', desc: 'バックグラウンドスーパーバイザー管理および自社インフラ向けクラウドランナー構成。' },
    { tool: 'claude', cmd: '--permission-mode <default|acceptEdits|plan|auto|dontAsk|bypassPermissions>', kind: 'Flag', desc: '開始時の権限モードを指定。--allowedTools / --disallowedTools でツール単位の制御も可能。' },
    { tool: 'claude', cmd: '--model / --effort / --advisor / --fallback-model', kind: 'Flag', desc: 'モデル・推論強度・Advisor モデル・過負荷時自動フォールバックチェーンを指定。' },
    { tool: 'claude', cmd: '--max-budget-usd / --max-turns / --bare / --mcp-config', kind: 'Flag', desc: 'CI 向けコスト上限・ターン数上限・高速起動ミニマルモード（--bare）・一時 MCP JSON 読込。' },

    // Antigravity CLI
    { tool: 'agy', cmd: 'agy [flags]', kind: 'Subcommand', desc: 'Antigravity CLI の対話型 TUI セッションを起動します。' },
    { tool: 'agy', cmd: 'agy -p "prompt" [--output-format json|stream-json]', kind: 'Subcommand', desc: 'ヘッドレス単発実行。--json-schema による構造化出力や --print-timeout 指定に対応。' },
    { tool: 'agy', cmd: 'agy mcp [add|remove|list|enable|disable]', kind: 'Subcommand', desc: 'MCP サーバーの追加・削除・一覧表示・有効／無効化をシェルから直接管理。' },
    { tool: 'agy', cmd: 'agy plugin [install|uninstall|list|enable|disable|validate]', kind: 'Subcommand', desc: 'プラグインの導入管理および --strict によるマニフェスト・スキーマ検証。' },
    { tool: 'agy', cmd: 'agy conversations [list|clean|compact]', kind: 'Subcommand', desc: '保存済み会話スレッドの一覧表示、不要履歴のクリーンアップ、圧縮を実行。' },
    { tool: 'agy', cmd: 'agy agents / agy models / agy changelog', kind: 'Subcommand', desc: 'カスタムエージェント一覧、利用可能モデル一覧、リリースノートを出力。' },
    { tool: 'agy', cmd: 'agy acp', kind: 'Subcommand', desc: 'Zed や各種対応エディタと接続する Agent Client Protocol (ACP) stdio サーバーを起動。' },
    { tool: 'agy', cmd: 'agy remote-control [start|status|stop]', kind: 'Subcommand', desc: 'ブラウザから CLI セッションを操作するための Remote Control 常駐デーモンを管理。' },
    { tool: 'agy', cmd: 'agy mic-serve / agy install / agy update', kind: 'Subcommand', desc: 'SSH 先セッションへのマイク音声転送、パス初期設定、CLI 自己アップデート。' },
    { tool: 'agy', cmd: '--mode <accept-edits|auto|plan> / --sandbox', kind: 'Flag', desc: '実行モード指定および OS コンテインメントによる Terminal Sandbox の有効化。' },
    { tool: 'agy', cmd: '--model / --effort / --agent / --add-dir', kind: 'Flag', desc: 'モデル・推論強度・カスタムエージェント・追加ワークスペースディレクトリを指定。' },
    { tool: 'agy', cmd: '-c (--continue) / --conversation <id> / --remote-agent / --project', kind: 'Flag', desc: '直近会話の継続、ID 指定再開、クラウド Remote Agents でのプロジェクト実行。' }
  ];

  /* ======================== KEYBOARD SHORTCUTS MATRIX ======================== */
  const KEYBOARD_SHORTCUTS = [
    { action: 'スラッシュコマンドメニューを開く', codex: '/', claude: '/', agy: '/' },
    { action: 'ファイル・対象をメンション添付', codex: '@', claude: '@', agy: '@' },
    { action: 'ローカルシェルコマンドを直接実行', codex: '!', claude: '!', agy: 'シェル指示 / !' },
    { action: '送信せず改行を挿入', codex: 'Shift+Enter', claude: 'Shift+Enter', agy: 'Shift+Enter / Ctrl+J' },
    { action: '実行・権限モードを循環切替', codex: '/permissions', claude: 'Shift+Tab', agy: 'Shift+Tab' },
    { action: '進行中の応答を中断する', codex: 'Ctrl+C', claude: 'Esc / Ctrl+C', agy: 'Esc / Ctrl+C' },
    { action: '直前メッセージ編集 / 巻き戻しメニュー', codex: 'Esc Esc（空欄時）', claude: 'Esc Esc（空欄時）', agy: '/rewind' },
    { action: '画面のみクリア（会話は保持）', codex: 'Ctrl+L', claude: 'Ctrl+L', agy: 'Ctrl+L' },
    { action: '外部エディタ（$EDITOR）で長文入力', codex: 'Ctrl+G', claude: 'Ctrl+G', agy: 'Ctrl+G' },
    { action: '画像・スクリーンショットを貼り付け', codex: 'Ctrl+V / -i', claude: 'Ctrl+V', agy: 'Ctrl+V' },
    { action: '詳細思考・ツール実行ログの展開／最新出力コピー', codex: 'Ctrl+O（コピー）', claude: 'Ctrl+O（詳細表示）', agy: 'Ctrl+O（思考軌跡切替）' },
    { action: '実行中に次ターンのフォローアップを予約', codex: 'Tab（予約） / Enter（割込）', claude: '送信で自動キュー投入', agy: 'queuedMessages 設定切替' },
    { action: '待機中サブエージェントへジャンプ / 即時承認', codex: '—', claude: 'メイン画面で承認 / Esc拒否', agy: 'Alt+J / Ctrl+K' },
    { action: 'Artifact レビュー / スウォームボード表示', codex: 'Ctrl+Shift+G (App)', claude: '/artifacts', agy: 'Ctrl+R / Alt+S' },
    { action: '音声入力（ディクテーション）開始／停止', codex: 'Ctrl+Shift+D (App)', claude: '/voice', agy: 'F5' },
    { action: 'CLI セッション終了（空プロンプト時）', codex: 'Ctrl+D', claude: 'Ctrl+D', agy: 'Ctrl+D' }
  ];

  return {
    COMPARISON_MATRIX,
    MCP_PRESETS,
    MCP_CLI_COMMANDS,
    BUILTIN_TOOLS,
    HOOK_EVENTS,
    SKILLS_PATHS,
    CLI_SUBCOMMANDS,
    KEYBOARD_SHORTCUTS
  };
})();
