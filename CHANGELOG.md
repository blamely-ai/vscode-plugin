# Changelog

Notable changes to **Blamely** follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). This extension uses [semantic versioning](https://semver.org/).

## [1.8.9] - 2026-12-29

### Fixed

- **Undo no longer turns AI code into yours.** When you rejected part of a change Copilot made and then pressed Undo, the lines that came back were shown as written by you, with the AI lines around them still marked AI. The same happened to any AI line you changed and then restored with Undo. Undo and redo now bring a line back with the author it had before.
- **The Changes panel no longer says "offline" while Blamely is running.** The badge next to "Changes" was never updated, so it showed "offline" on every machine, whatever state the background agent was in. It now shows the same state as the lamp in the status bar.

## [1.8.8] - 2026-12-21

### Fixed

This release brings the fix from Blamely CLI 1.8.8, which does the attribution this extension displays:

- **The Windows setup finishes setting up Blamely again.** The setup showed `Internal error: Unknown constant "userprofile"` and skipped its last step, so the background agent, git hooks, AI-tool hooks and editor plugins were never set up and nothing was recorded. The setup now completes this step.

## [1.8.7] - 2026-11-17

### Fixed

This release brings the fixes from Blamely CLI 1.8.7, which does the attribution this extension displays:

- **Codex is credited again.** Code written by recent versions of Codex was counted as your own work. It is now credited to Codex.
- **Copilot's newer sessions are credited.** Code written in "Copilot CLI" sessions in the Chat view was counted as your own work. It is now credited to Copilot.
- **Claude Code no longer takes lines you hadn't committed yet.** When Claude edited a file that already had changes of yours, some of those lines could be credited to Claude. Now only what Claude actually writes counts.
- **An AI assistant running a command no longer takes your lines.** When Claude Code, Copilot, Codex or Gemini changed a file by running a terminal command, your own lines in that file could be credited to the assistant. Now only what the command actually changed counts.
- **New and updated AI tools are credited even before Blamely knows them.** When an AI tool changes the way it reports its work after an update, that work is still credited to the tool instead of to you.
- **Uninstalling Blamely no longer switches off your other git hooks.** Your project's own hooks, and Husky's, keep working after you remove Blamely.

## [1.8.6] - 2026-10-25

### Fixed

- **Format on save no longer turns AI code into yours.** When Prettier, ESLint or another formatter reformatted AI-written code as you saved, the reformatted lines were shown and counted as your own work. Changing quotes, semicolons, trailing commas or parentheses, or splitting a long line over several lines or joining short ones, no longer changes who wrote the code. A real change in one place no longer turns the code reformatted around it into yours either.
- **The gutter shows only your current changes on Windows.** The check that limits the gutter to the lines you have changed never matched on Windows, so lines you had not touched could be marked, sometimes as AI. It now works on every system.
- **Projects opened through a linked or mounted folder are tracked correctly.** When a project was opened through a folder link or, on some corporate Windows machines, from a profile on a mounted drive, the lines you typed were recorded in the wrong place and did not show as yours. They are now recorded and shown correctly, and the status bar no longer counts such a file twice.

The following come from Blamely CLI 1.8.6, which does the attribution this extension displays:

- **Copilot Agent mode is credited again.** Since VS Code 1.142, Copilot's agent edits were counted as your own work. They are now credited to Copilot.
- **AI work is credited again on a mounted Windows profile.** On machines where the user profile sits on a mounted drive, all AI work in a project was counted as yours. It is now credited correctly.
- **Lines you wrote just before an AI edit stay yours.** Your own changes are no longer credited to an assistant that edits the file right after you, or that runs a command such as `git diff` to check its work.
- **Formatting outside the editor no longer changes who wrote the code.** Running `prettier --write` in a terminal, or lint-staged as you commit, keeps AI code credited to the AI.
- **The gutter no longer marks a line you didn't touch.** Adding a line at the end of a file without a final newline no longer marks the line before it.

## [1.8.5] - 2026-10-07

### Changed

- **A new look.** Blamely has a new logo.

### Fixed

- **Editing very large files no longer freezes VS Code.** A small change to a very large file could make the extension use a huge amount of memory and bring the editor to a halt. It now stays light however large the file is, and very large changes are attributed more accurately too.
- **No more flickering cursor on Windows.** The extension kept refreshing itself every few seconds, which made the mouse cursor flicker and kept your computer busy for nothing. It now refreshes only when something has actually changed.
- **Git worktrees are fully supported.** If you work on several branches side by side in separate worktrees, each one now shows its own correct record of who wrote what.

The following come from Blamely CLI 1.8.5, which does the attribution this extension displays:

- **GitHub Copilot's work in VS Code is recorded again.** Files Copilot created or changed in agent mode were being counted as your own work. They are now credited to Copilot.
- **Copilot reading a file no longer turns your lines into Copilot's.** Only what Copilot actually writes counts now.
- **Copilot's work is no longer counted twice.** Each change now counts once in your reports.
- **Blamely now works with OpenCode.** Code written by OpenCode is now tracked and credited to it.
- **`git push` no longer waits for Blamely.** Sharing attribution with your team now happens in the background.

## [1.8.2] - 2026-09-04

### Changed

- **Blamely no longer runs `git` every time you paste.** Two of the checks the extension makes on each edit it observes — which branch you are on, and whether a merge or rebase is in progress — each started a shell and a `git` process, every single time. So a paste, or any change bigger than a keystroke, paid for four process launches before Blamely had recorded anything at all. Both answers now come from files Blamely already knows how to read, with nothing launched. Most noticeable on Windows, where starting a process is slowest and antivirus inspects each one.

### Fixed

- **Blamely now works when you open the folder ABOVE your repositories.** If your workspace folder is `~/Project` and `backend/` and `frontend/` inside it are separate clones, the gutter, the sidebar and the history panel all showed nothing. Git only ever searches *upward* for a repository and there is none above that folder, so the extension concluded there was no repo at all. It now also looks a short distance *downward* and treats each clone as its own repository — exactly as it already did for a multi-root workspace. Commits and branch switches are tracked in every one of them, and Blamely no longer offers to `git init` a folder whose repositories are simply one level down.
- **Repository paths are now written one way on Windows.** git answers with forward slashes (`C:/Users/me/repo`) while the editor uses backslashes, so the same folder arrived here as two different-looking paths depending on which one asked. Blamely now converts git's answer to the editor's form as soon as it reads it, so the two always match.

The following come from Blamely CLI 1.8.2, which does the attribution this extension displays:

- **Branching before you commit no longer credits the AI's work to you.** Working in your main branch and creating a branch when it is time to commit — `git checkout -b my-feature` — quietly lost the whole session's AI attribution, in the gutter and in the commit. It is now carried across the branch you made.
- **Attribution reaches your remote again after the first clash.** Once a teammate's breakdown had arrived at the remote before yours, every send after that was refused in silence and your records stayed on your machine. Both sides are now brought together and sent.

## [1.8.1] - 2026-08-07

### Changed

- **Blamely uses far less CPU while you type.** Three things were happening on every keystroke or every few seconds, all day: the extension re-read your whole repository's attribution, ran `git` three times every three seconds just to notice commits, and started a `git` process each time it saved your in-progress attribution. None of it was needed. Commits and branch switches are now noticed the moment git writes them — instantly instead of up to three seconds later — and the attribution re-read happens when the data actually changes rather than while you're still typing. The gutter and status bar show the same thing at the same moment; there is simply far less work behind them.
- **Switching tabs is quick again.** Opening a file or splitting the editor used to re-read attribution for the entire repository. It now reads only the files you can see.

### Fixed

- **Leftover Blamely processes.** When Blamely recorded lines an AI tool had deleted, it started a helper it never waited for and never limited. If that helper got stuck — a busy database, a background service that wasn't answering — it stayed running until you closed your editor, and a burst of AI edits could start many at once. They now give up after ten seconds, and no more than a few run at a time.

## [1.7.0] - 2026-08-03

### Added

- **A setting for when the AI/Human breakdown doesn't show up.** On very large repositories, or on slow and company-managed machines, Blamely could give up reading your history before it finished, leaving the gutter and sidebar empty. It now waits up to a minute instead of a few seconds, and you can raise that further with the new **Blamely: Authorship Timeout Ms** setting.

### Changed

- **The extension ships fully readable.** All code-scrambling was removed — the published extension is exactly the public source, so your security team can verify what runs in your editor.

## [1.6.9] - 2026-07-27

### Added

- **Attribution survives cherry-pick, squash, and stash.** Cherry-picking a commit, squashing commits together, or stashing and re-applying your work keeps the AI-vs-human credit on each line instead of resetting it to Human.
- **Per-file AI vs. human split in History.** Past commits now break down line counts per file, not just per commit.

### Fixed

- **More accurate per-file line counts.** The AI-vs-human breakdown on each file no longer drops lines in edge cases.

## [1.6.7] - 2026-07-06

### Fixed

- **The gutter only highlights lines you've actually changed.** Attribution now reflects your uncommitted changes, so old edits from a previous branch no longer linger on lines that already match your latest commit.
- **Switching branches keeps your attribution intact.** Creating or switching to a branch no longer loses track of your in-progress changes.
- **Files deleted by the Cursor agent on Windows are credited to AI** (requires the 1.6.7 CLI).

## [1.6.0] - 2026-06-15

### Added

- **Antigravity (Gemini) inline completions attributed as AI** — accepting an inline ("implicit") Gemini suggestion in the Antigravity IDE is now recorded as `gemini` / `completion` instead of falling through to Human. Antigravity applies completions via `applyEdit` with no command, so neither the inline-suggest command nor the multi-line agent-apply path caught them; a single non-paste insert of ≥ 8 non-whitespace characters on the Antigravity host (where Gemini is the only assistant) is now recognized as a completion accept. Gated to the Antigravity host, so VS Code and Cursor are unaffected.

### Fixed

- **Status bar count now matches the gutter** — the AI/Human status bar counted every blame entry across the whole workspace, including blank lines, while the gutter shows only the active file and skips blanks. The status bar now reports the **active file only** (`getSummaryForFile`, sharing the gutter's path resolution and per-line dedup), and blank-line blame is stripped at map-population time so both views agree on the same set of lines.

### Changed

- **Extension install source is Open VSX** — `blamely install` now downloads the `.vsix` from Open VSX and installs it by path, which is registry-independent: it works on VS Code proper (delisted from the Microsoft Marketplace) as well as Cursor/Antigravity, and falls back to the registry id when the download is unavailable.

## [1.1.0] - 2026-05-13

### Added

- **Repo-local branch sessions** — Per-branch working state under **`.git/blamely/<sanitized-branch>/`** (open/stash/closed, trace, `report.yml`) and blame snapshots under **`.git/blamely/snapshots/<sanitized-branch>/`**. Pushable **`blamely/sessions/<id>/blamely.json`** mirrors session metadata for commits the team can share via normal `git push`.
- **Blamely: Changes — Branch sessions** — Collapsible list: current branch badge, open session activity, stash line, recent closed commits, and **Show changes** (opens a read-only `git show` summary).
- **Release / VSIX pipeline** — `clean:out`, `compile:release` (no source maps or declarations), `javascript-obfuscator` over compiled `out/*.js` (except `hookRunner.js`), and `vsix` / `vscode:prepublish` alignment. VSCE packaging uses **`.vscodeignore` only** (no conflicting `package.json` `files` field).
- **Chat Apply intercept — default keybindings** — Apply runs through `blamely.intercept.*` on **Ctrl/Cmd+Shift+Enter** → `github.copilot.chat.apply`, **Alt+Enter** → `workbench.action.chat.apply`. Activation logs **chat-panel-intercept-hooks-installed** / `[Blamely][chat-traffic]`.
- **Streaming chat applies** — Accumulates insert length across rapid micro-changes (burst gap); opens a `chat_panel` intercept window when the stream crosses burst thresholds so Copilot-style micro-chunks still attribute as AI. Signals: `chat-panel-stream-burst-poke`, `pokeMode: stream-burst`.
- **`blamely.attributeInlineGhostCompletion`** (default **true**) — When true, accepting inline **ghost** completions (grey suggestion text) is attributed as AI. Set **false** to treat those accepts like normal typing (chat / composer applies still attributed as AI where detected).
- **Reports & pre-commit hook totals** — Staged `git diff` deletions merged into report snapshots so YAML / detector lines match the commit; DELETE rows split **AI vs Human** using AI-deletion tracking (`hookTotals`, v2 detector preamble).
- **Post-commit UX hooks** — When a **Blamely git note** is written on commit: optional reset of **History** until the user refreshes; **in-memory trace** / session file cleared (git notes unchanged). Commit listener no longer forces History to open.
- **Line-touch narrowing** — Post-edit snapshot comparison (`snapshotLineTouch`, `narrowIntervalsByTouch`) so large chat/composer applies attribute **touched** lines instead of mis-labeling whole files as AI when VS Code spans are wrong.

### Changed

- **Editor gutter** — Decorations refresh across **all visible** editors when attribution or `blamely.showGutterDecorations` changes.
- **`anyAiCodingAssistantHostDetected`** — Shorter negative cache TTL (re-check ~5 s instead of up to ~45 s), plus refresh after activation with staggered delays so Copilot / `vscode.lm` activation after startup is picked up reliably.
- **`time_waiting_for_ai_ms` (report / git note metrics)** — Dedicated **chat send** anchor kept until the first AI-attributed edit; wait time is also recorded on **heuristic** and **batch finalize** paths (stock VS Code without `onDidExecuteCommand`). `markNextChangeAsAi` aligns send time for **`chat_inline`** and short **reply-window** pokes where interaction type was ambiguous. *If the host never exposes chat send and you do not use `blamely.chatSend.*` wrappers, the metric still reflects “intercept/apply → first edit”, not wall-clock HTTP wait.*
- **Data layout** — New writes use **`.git/blamely`** + optional tracked **`blamely/sessions`**. Legacy **`~/.blamely/session/`** is still **read** for migration (override with **`BLAMELY_SESSION_HOME`** in tests). Older flat **`.git/blamely/snapshots/<file>`** paths remain readable for blame migration.
- **`tsconfig.release.json`** — Production build disables `sourceMap` / declarations for packaged output.

### Fixed

- **Sessions not created on edit** — `getRepoRoot` accepts a **file** or directory path (Git `cwd` from the file’s parent) so repo resolution from `document.uri.fsPath` succeeds.
- **Session persistence** — `session.json` written before stash sync; stash/git errors logged and no longer block session creation; shorter scheduling debounce (~500 ms).
- **Pre-commit hook & `hookRunner.js`** — Runner installed under **`.git/blamely/hookRunner.js`** with pre-commit invoking that path (survives extension upgrades). **Fallback chain**: `~/.blamely/repos/<id>/hookRunner.js`, then `.git/blamely/hookRunner.js`; if missing, hook exits **0** so commits are not blocked. Install copies the runner to both locations.
- **`addGitNote`** — Returns boolean success; attach-note commands report failures clearly.
- **Undo / rollback gutter** — Multi-line deletion with **empty** insert text no longer keeps AI blame on the first removed line (`''.split('\n')` reindex parity).
- **AI context / model fields** — Safer sanitization of model strings passed into traces and reports where applicable.

## [1.0.0] - 2026-03-30

First **1.x** release for the VS Code marketplace.

### Features

- **Attribution** — Track inline AI suggestions (accept, partial accept, reject, timeout) and build a line-level blame map (AI vs human) with diff-based matching for completions and chat-applied edits.
- **Editor UX** — Gutter icons and structured hover text for attribution; ruler markers; status bar entry for the Changes view.
- **Branch-aware state** — Working data under `.git/blamely/` with per-branch snapshots; session reloads when you switch branches; in-memory state flushed on extension deactivate.
- **Reports** — Generate `report.yml` (and related outputs) on demand or on save; align with the IntelliJ Blamely reporting direction.
- **Git integration** — Optional pre-commit hook install/restore; **git notes** on `refs/notes/blamely` for commit-scoped reports; commands to generate reports, show blame, attach notes, and push notes.
- **SCM** — **Blamely: Changes** and **Blamely: History** webviews in the Source Control sidebar (current edits vs note-backed history).
- **Chat** — Chat participant `@blamely` where the VS Code Chat API is available.
- **Workspaces** — Multi-root folders supported; exclude patterns and timeouts configurable per workspace.

### Configuration

- All settings live under **`blamely.*`**: `suggestionTimeout`, `autoInstallHook`, `excludePatterns`, `reportOnSave`, `showGutterDecorations`.

### Reliability

- Safer handling when a single edit transaction mixes human-only and AI-matched chunks; fewer duplicate hovers; improved ordering when opening the AI attribution window relative to document edits.
