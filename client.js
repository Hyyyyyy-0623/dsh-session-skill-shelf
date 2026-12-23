window.__ModuleLoader__.load({
  id: '@local/dsh-session-skill-shelf',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useId, useRef, useState } = React

    const NS = 'sessionSkillShelf'
    const KIND = 'session-skill-shelf'
    const DEFINITION_ID = '@local/dsh-session-skill-shelf'
    const CHANNEL = '/dsh-session-skill-shelf'
    const RETRY_MS = 1500
    const CONFIRM_FALLBACK_MS = 3000
    const QUEUE_SETTLE_MS = 300

    const ZH = {
      'header.label': '技能',
      'header.hint': '打开当前会话的技能架',
      'header.aria': '技能：打开当前会话技能架',
      'tab.title': '技能',
      'guide.title': '技能',
      'guide.description': '查看并调用当前会话可用的 skill',
      'eyebrow': '当前会话',
      'title': '会话技能',
      'subtitle': '挑一个技能，直接交给当前对话。',
      'count.available': '{count} 个可用',
      'count.filtered': '{shown} / {total} 个匹配',
      'search.label': '筛选当前会话的可用技能',
      'search.placeholder': '筛选技能…',
      'search.clear': '清除筛选',
      'refresh': '刷新技能目录',
      'hint.empty': '点击技能会发送 /技能名，立即开始对应功能。',
      'hint.draft': '点击技能会把输入框中的草稿作为任务内容一起发送。',
      'hint.attachments': '点击技能会连同输入框中的附件一起发送。',
      'hint.both': '点击技能会把输入框中的草稿和附件一起发送。',
      'hint.busy': '正在发送当前消息，稍后即可选择技能。',
      'hint.references': '输入框含有 @ 引用；请先发送草稿，或移除引用后再点技能。',
      'hint.pending': '正在确认这次调用，完成后即可继续选择。',
      'hint.queuedOther': '已有排队中的调用 /{name}；待队列清空后可继续选择。',
      'hint.offline': '连接暂时中断，正在重试；恢复后才能调用技能。',
      'feedback.submitting': '正在提交 /{name}…',
      'feedback.accepted': '已发送 /{name}，正在当前会话中开始。',
      'feedback.queued': '已加入队列：/{name} 将在当前轮结束后开始。',
      'feedback.queueCleared': '队列中的 /{name} 已不在等待列表里，技能架已解锁。',
      'feedback.notSubmitted': '未能提交 /{name}，草稿已保留在输入区。',
      'feedback.unconfirmed': '已发起 /{name}，但还没收到会话确认；请查看输入区或对话。',
      'feedback.references': '输入框含有引用，无法无损附带。请先发送草稿，或移除引用后再调用。',
      'feedback.offline': '连接中断，恢复后才能调用技能。',
      'feedback.failed': '无法在此刻调用技能，请稍后再试。',
      'feedback.failedWith': '无法调用 {name}：{message}',
      'feedback.missing': '这个 skill 已不在当前目录中，列表已刷新。',
      'badge.manualOnly': '仅手动',
      'skill.noDescription': '暂无用途说明',
      'skill.invokeHint': '在当前会话中调用 {name}',
      'loading': '正在读取当前会话的可用技能…',
      'error.title': '技能目录暂时不可用',
      'error.body': '没能读取当前会话的可用技能。可以重试，或查看 DSH 的连接状态。',
      'error.retry': '重试',
      'stale.body': '连接暂时中断，正在重试；下面显示的是上次读取的目录。',
      'empty.title': '当前会话还没有可调用的技能',
      'empty.body': '安装或启用 skill 后，再打开这里就能看到；也可以点右上角刷新。',
      'filterEmpty.title': '没有找到匹配的技能',
      'filterEmpty.body': '换个关键词试试，或清除筛选查看全部 {count} 个技能。',
      'filterEmpty.clear': '清除筛选',
      'footer.note': '按当前会话的工作区与 preset 实时解析。',
      'list.label': '当前会话可用技能',
      'refreshing': '正在刷新技能目录…',
    }

    const EN = {
      'header.label': 'Skills',
      'header.hint': 'Open the skill shelf for this conversation',
      'header.aria': 'Skills: open the skill shelf for this conversation',
      'tab.title': 'Skills',
      'guide.title': 'Skills',
      'guide.description': 'Browse and invoke skills for this conversation',
      'eyebrow': 'THIS CONVERSATION',
      'title': 'Session skills',
      'subtitle': 'Pick a skill and put it to work right here.',
      'count.available': '{count} available',
      'count.filtered': '{shown} of {total}',
      'search.label': 'Filter available skills for this conversation',
      'search.placeholder': 'Filter skills…',
      'search.clear': 'Clear filter',
      'refresh': 'Refresh skill catalog',
      'hint.empty': 'Click a skill to send /skill-name and start it right away.',
      'hint.draft': 'Clicking a skill also sends the draft in your composer as the task.',
      'hint.attachments': 'Clicking a skill also sends the attachments in your composer.',
      'hint.both': 'Clicking a skill also sends your composer draft and attachments.',
      'hint.busy': 'Sending your current message. You can pick a skill once it settles.',
      'hint.references': 'The composer has an @ reference. Send it first or remove the reference before picking a skill.',
      'hint.pending': 'Confirming this invocation. You can pick another skill when it settles.',
      'hint.queuedOther': 'Queued invocation /{name} is waiting. You can pick another skill once the queue clears.',
      'hint.offline': 'Connection interrupted. Retrying; skills can be invoked again when it returns.',
      'feedback.submitting': 'Submitting /{name}…',
      'feedback.accepted': 'Sent /{name}. Starting in this conversation.',
      'feedback.queued': 'Queued: /{name} starts after this turn.',
      'feedback.queueCleared': 'The queued /{name} is no longer waiting. The skill shelf is unlocked.',
      'feedback.notSubmitted': 'Couldn’t submit /{name}; your draft is still in the composer.',
      'feedback.unconfirmed': 'Requested /{name}, but the session hasn’t confirmed yet. Check the composer or conversation.',
      'feedback.references': 'The composer contains references that can’t be attached losslessly. Send those first or remove the references before invoking a skill.',
      'feedback.offline': 'Connection interrupted. You can invoke skills again once it returns.',
      'feedback.failed': 'Could not invoke this skill right now. Try again.',
      'feedback.failedWith': 'Could not invoke {name}: {message}',
      'feedback.missing': 'That skill is no longer in this catalog. The list was refreshed.',
      'badge.manualOnly': 'Manual only',
      'skill.noDescription': 'No description provided.',
      'skill.invokeHint': 'Invoke {name} in this conversation',
      'loading': 'Reading skills available to this conversation…',
      'error.title': 'The skill catalog is unavailable',
      'error.body': 'Couldn’t read the skills for this conversation. Retry, or check the DSH connection.',
      'error.retry': 'Retry',
      'stale.body': 'Connection interrupted. Retrying — showing the last catalog we read.',
      'empty.title': 'No invocable skills in this conversation',
      'empty.body': 'Install or enable a skill and it will appear here; you can also refresh from the top right.',
      'filterEmpty.title': 'No matching skills',
      'filterEmpty.body': 'Try another keyword, or clear the filter to see all {count} skills.',
      'filterEmpty.clear': 'Clear filter',
      'footer.note': 'Resolved live for this conversation’s workspace and preset.',
      'list.label': 'Skills available to this conversation',
      'refreshing': 'Refreshing the skill catalog…',
    }

    const CSS = `
.sks-root {
  --sks-brand: var(--dsw-alias-brand-primary);
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  container-type: inline-size;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.5;
}
.sks-root *, .sks-root *::before, .sks-root *::after { box-sizing: border-box; }
.sks-shell {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  width: 100%;
  max-width: 900px;
  min-width: 0;
  min-height: 0;
  margin: 0 auto;
}
.sks-top {
  flex: 0 0 auto;
  padding: 20px 20px 0;
}
.sks-header { min-width: 0; }
.sks-kicker {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  min-height: 22px;
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 16px;
  letter-spacing: 0.105em;
  text-transform: uppercase;
}
.sks-kicker-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 7px;
  color: var(--sks-brand);
  background: color-mix(in srgb, var(--sks-brand) 10%, transparent);
}
.sks-eyebrow { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sks-count {
  display: inline-flex;
  flex: none;
  align-items: center;
  height: 22px;
  margin-left: auto;
  padding: 0 8px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 500;
  line-height: 20px;
  letter-spacing: 0;
  text-transform: none;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.sks-title {
  margin: 8px 0 0;
  font-size: 22px;
  line-height: 29px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.sks-subtitle {
  margin: 3px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  line-height: 20px;
}
.sks-tools {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 15px;
}
.sks-search {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: 7px;
  min-width: 0;
  height: 34px;
  padding: 0 6px 0 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}
.sks-search:focus-within {
  border-color: var(--sks-brand);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--sks-brand) 18%, transparent);
}
.sks-search-icon { display: inline-flex; flex: none; pointer-events: none; }
.sks-input {
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  height: 30px;
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
}
.sks-input::placeholder { color: var(--dsw-alias-label-secondary); }
.sks-input::-webkit-search-cancel-button { display: none; -webkit-appearance: none; }
.sks-clear {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.sks-clear:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.sks-clear:focus-visible, .sks-refresh:focus-visible, .sks-button:focus-visible {
  outline: 2px solid var(--sks-brand);
  outline-offset: 2px;
}
.sks-refresh {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;
}
.sks-refresh:hover {
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
}
.sks-refresh[data-refreshing='true'] svg { animation: sks-spin 900ms linear infinite; }
.sks-hint {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  min-height: 18px;
  margin: 9px 2px 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.sks-hint::before {
  content: '';
  flex: none;
  width: 5px;
  height: 5px;
  margin-top: 6px;
  border-radius: 50%;
  background: var(--sks-brand);
  opacity: 0.82;
}
.sks-notice {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 10px;
  padding: 8px 10px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.sks-notice[data-tone='success'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 36%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-layer-1));
}
.sks-notice[data-tone='success'] .sks-notice-icon { color: var(--dsw-alias-state-success-primary); }
.sks-notice[data-tone='error'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 38%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1));
}
.sks-notice[data-tone='error'] .sks-notice-icon { color: var(--dsw-alias-state-error-primary); }
.sks-notice[data-tone='warn'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 36%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, var(--dsw-alias-bg-layer-1));
}
.sks-notice[data-tone='warn'] .sks-notice-icon { color: var(--dsw-alias-state-warn-primary); }
.sks-notice-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 18px;
  color: var(--sks-brand);
}
.sks-body {
  flex: 1 1 auto;
  min-height: 0;
  padding: 14px 20px 18px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-border-l2) transparent;
}
.sks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.sks-item { display: flex; min-width: 0; }
.sks-card {
  display: grid;
  grid-template-columns: 23px minmax(0, 1fr) 18px;
  align-items: start;
  column-gap: 7px;
  width: 100%;
  min-width: 0;
  min-height: 92px;
  margin: 0;
  padding: 12px 11px 13px 10px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 160ms ease, background-color 160ms ease, transform 160ms ease;
}
.sks-card:not([aria-disabled='true']):hover {
  border-color: color-mix(in srgb, var(--sks-brand) 48%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--sks-brand) 5%, var(--dsw-alias-bg-layer-1));
}
.sks-card:not([aria-disabled='true']):active { transform: translateY(1px); }
.sks-card:focus-visible {
  outline: 2px solid var(--sks-brand);
  outline-offset: 2px;
  border-color: var(--sks-brand);
}
.sks-card[aria-disabled='true'] { cursor: default; opacity: 0.58; }
.sks-index {
  padding-top: 2px;
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
  font-size: 10px;
  font-weight: 500;
  line-height: 16px;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
  transition: color 160ms ease;
}
.sks-card:not([aria-disabled='true']):hover .sks-index,
.sks-card[data-invoking='true'] .sks-index { color: var(--sks-brand); }
.sks-main { min-width: 0; }
.sks-card-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 3px 7px;
  min-width: 0;
}
.sks-name {
  min-width: 0;
  color: var(--dsw-alias-label-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}
.sks-tag {
  display: inline-flex;
  align-items: center;
  height: 19px;
  padding: 0 6px;
  border-radius: 5px;
  background: color-mix(in srgb, var(--sks-brand) 10%, transparent);
  color: var(--sks-brand);
  font-size: 10.5px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
}
.sks-desc {
  display: -webkit-box;
  margin: 4px 0 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18.5px;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
}
.sks-go {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-top: -1px;
  color: var(--dsw-alias-label-secondary);
  transition: color 160ms ease, transform 160ms ease;
}
.sks-card:not([aria-disabled='true']):hover .sks-go {
  color: var(--sks-brand);
  transform: translate(1px, -1px);
}
.sks-card[data-invoking='true'] .sks-go { color: var(--sks-brand); }
.sks-go[data-spin='true'] svg { animation: sks-spin 800ms linear infinite; }
.sks-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 260px;
  padding: 28px 14px 36px;
  text-align: center;
}
.sks-state-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin-bottom: 11px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--sks-brand) 10%, transparent);
  color: var(--sks-brand);
}
.sks-state[data-tone='error'] .sks-state-icon {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
  color: var(--dsw-alias-state-error-primary);
}
.sks-state-title { margin: 0; font-size: 14px; font-weight: 600; line-height: 21px; }
.sks-state-body {
  max-width: 360px;
  margin: 5px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 19px;
  overflow-wrap: anywhere;
}
.sks-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 13px; }
.sks-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 30px;
  margin: 0;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  cursor: pointer;
  transition: background-color 160ms ease, border-color 160ms ease;
}
.sks-button:hover { background: var(--dsw-alias-bg-layer-2); border-color: var(--sks-brand); }
.sks-skeleton {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  min-height: 92px;
  padding: 14px 13px;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
}
.sks-skeleton-line {
  display: block;
  flex: none;
  height: 10px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
}
.sks-skeleton-line:first-child { width: 52%; height: 12px; margin-left: 20px; }
.sks-skeleton-line:nth-child(2) { width: 94%; margin-left: 20px; }
.sks-skeleton-line:last-child { width: 68%; margin-left: 20px; }
.sks-footer {
  flex: 0 0 auto;
  padding: 9px 20px 12px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  line-height: 16px;
  overflow-wrap: anywhere;
}
.sks-header-trigger {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 5px;
  height: 24px;
  margin: 0;
  padding: 0 7px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 22px;
  white-space: nowrap;
  cursor: pointer;
  transition: color 160ms ease, background-color 160ms ease;
}
.sks-header-trigger:hover {
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
}
.sks-header-trigger:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.sks-header-trigger-glyph {
  display: inline-flex;
  flex: none;
  color: var(--dsw-alias-brand-primary);
}
.sks-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
@container (max-width: 360px) {
  .sks-top { padding: 16px 15px 0; }
  .sks-body { padding: 12px 15px 16px; }
  .sks-footer { padding: 8px 15px 10px; }
  .sks-title { font-size: 20px; line-height: 27px; }
  .sks-subtitle { font-size: 12px; }
}
@container (max-width: 680px) {
  .sks-header-label { display: none; }
  .sks-header-trigger { padding: 0 5px; }
}
@media (max-width: 720px) {
  .sks-header-label { display: none; }
  .sks-header-trigger { padding: 0 5px; }
}
@media (prefers-reduced-motion: no-preference) {
  .sks-skeleton-line { animation: sks-pulse 1.4s ease-in-out infinite; }
  .sks-skeleton-line:nth-child(2) { animation-delay: 100ms; }
  .sks-skeleton-line:last-child { animation-delay: 200ms; }
}
@media (prefers-reduced-motion: reduce) {
  .sks-root *, .sks-header-trigger { transition: none !important; animation: none !important; }
}
@keyframes sks-spin { to { transform: rotate(360deg); } }
@keyframes sks-pulse { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
`

    function SkillsGlyph({ size = 18, className }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        className,
        'aria-hidden': 'true',
        focusable: 'false',
      },
      h('rect', {
        x: 4.9, y: 7.3, width: 11.2, height: 13.6, rx: 2.8,
        transform: 'rotate(-8 10.5 14)',
        stroke: 'currentColor', strokeWidth: 1.45,
      }),
      h('rect', {
        x: 8.2, y: 5.7, width: 11.5, height: 14.2, rx: 2.8,
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.65,
      }),
      h('path', {
        d: 'M12.65 10.15L15.6 12.55L12.65 14.95',
        stroke: 'currentColor', strokeWidth: 1.75,
        strokeLinecap: 'round', strokeLinejoin: 'round',
      }),
      h('circle', { cx: 19.15, cy: 4.9, r: 1.4, fill: 'currentColor' }))
    }

    function SearchGlyph({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 20 20', fill: 'none',
        'aria-hidden': 'true', focusable: 'false',
      },
      h('circle', { cx: 8.75, cy: 8.75, r: 5.25, stroke: 'currentColor', strokeWidth: 1.5 }),
      h('path', { d: 'M12.8 12.8L16.2 16.2', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }))
    }

    function RefreshGlyph({ size = 16, className }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 20 20', fill: 'none',
        className, 'aria-hidden': 'true', focusable: 'false',
      },
      h('path', {
        d: 'M15.4 7.25A6.15 6.15 0 1 0 16.1 11.3',
        stroke: 'currentColor', strokeWidth: 1.55, strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M15.45 3.7V7.4H11.8',
        stroke: 'currentColor', strokeWidth: 1.55, strokeLinecap: 'round', strokeLinejoin: 'round',
      }))
    }

    function CloseGlyph({ size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 20 20', fill: 'none',
        'aria-hidden': 'true', focusable: 'false',
      }, h('path', {
        d: 'M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round',
      }))
    }

    function ArrowGlyph({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 20 20', fill: 'none',
        'aria-hidden': 'true', focusable: 'false',
      },
      h('path', {
        d: 'M5.8 14.2L14.1 5.9M7.2 5.9H14.1V12.8',
        stroke: 'currentColor', strokeWidth: 1.55, strokeLinecap: 'round', strokeLinejoin: 'round',
      }))
    }

    function CheckGlyph({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 20 20', fill: 'none',
        'aria-hidden': 'true', focusable: 'false',
      }, h('path', {
        d: 'M4.4 10.5L8.2 14.2L15.8 6.2',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
      }))
    }

    function NoticeGlyph({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 20 20', fill: 'none',
        'aria-hidden': 'true', focusable: 'false',
      },
      h('path', { d: 'M10 3.1L17.2 15.3C17.5 15.9 17.1 16.7 16.4 16.7H3.6C2.9 16.7 2.5 15.9 2.8 15.3L10 3.1Z', stroke: 'currentColor', strokeWidth: 1.45, strokeLinejoin: 'round' }),
      h('path', { d: 'M10 7.5V11.4', stroke: 'currentColor', strokeWidth: 1.45, strokeLinecap: 'round' }),
      h('circle', { cx: 10, cy: 13.55, r: 0.85, fill: 'currentColor' }))
    }

    function InfoGlyph({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 20 20', fill: 'none',
        'aria-hidden': 'true', focusable: 'false',
      },
      h('circle', { cx: 10, cy: 10, r: 6.8, stroke: 'currentColor', strokeWidth: 1.45 }),
      h('path', { d: 'M10 9.1V13.4', stroke: 'currentColor', strokeWidth: 1.55, strokeLinecap: 'round' }),
      h('circle', { cx: 10, cy: 6.35, r: 0.85, fill: 'currentColor' }))
    }

    function pause(ms, signal) {
      return new Promise((resolve) => {
        if (signal.aborted) {
          resolve()
          return
        }
        const finish = () => {
          clearTimeout(timer)
          signal.removeEventListener('abort', finish)
          resolve()
        }
        const timer = setTimeout(finish, ms)
        signal.addEventListener('abort', finish, { once: true })
      })
    }

    function cleanSkills(input) {
      if (!Array.isArray(input)) return []
      const seen = new Set()
      const result = []
      for (const item of input) {
        if (item === null || typeof item !== 'object') continue
        const name = typeof item.name === 'string' ? item.name.trim() : ''
        if (name === '' || seen.has(name)) continue
        seen.add(name)
        result.push({
          name,
          description: typeof item.description === 'string' ? item.description.trim() : '',
          whenToUse: typeof item.whenToUse === 'string' ? item.whenToUse.trim() : '',
          modelInvocable: item.modelInvocable === true,
        })
      }
      return result
    }

    function makeInvocationLine(name, draft) {
      const task = typeof draft === 'string' ? draft.trim() : ''
      return task === '' ? `/${name}` : `/${name} ${task}`
    }

    function firstLineStartsWithInvocation(text, name) {
      if (typeof text !== 'string' || typeof name !== 'string' || name === '') return false
      const token = `/${name}`
      const firstLine = text.trimStart().split(/\r?\n/, 1)[0]
      return firstLine === token
        || (firstLine.startsWith(token) && /\s/.test(firstLine.charAt(token.length)))
    }

    function queueHasInvocation(queue, name) {
      if (!Array.isArray(queue)) return false
      for (const message of queue) {
        const content = message && message.content
        const texts = typeof content === 'string'
          ? [content]
          : Array.isArray(content)
            ? content.filter(block => block && block.type === 'text' && typeof block.text === 'string').map(block => block.text)
            : []
        for (const text of texts) {
          if (firstLineStartsWithInvocation(text, name)) return true
        }
      }
      return false
    }

    function findPendingSubmission(pending, line) {
      if (!Array.isArray(pending)) return null
      for (const entry of pending) {
        if (entry !== null && typeof entry === 'object' && entry.text === line) return entry
      }
      return null
    }

    function pendingHasQueuedInvocation(pending, name) {
      if (!Array.isArray(pending)) return false
      for (const entry of pending) {
        if (entry === null || typeof entry !== 'object') continue
        if (entry.placement !== 'queued' && entry.placement !== 'steering') continue
        if (firstLineStartsWithInvocation(entry.text, name)) return true
      }
      return false
    }

    function InitialCatalog() {
      return { status: 'loading', skills: [], connected: true }
    }

    function Skeleton({ t }) {
      return h('div', {
        className: 'sks-grid',
        role: 'status',
        'aria-label': t('loading'),
      }, [0, 1, 2, 3].map(index => h('div', {
        key: index,
        className: 'sks-skeleton',
        'aria-hidden': 'true',
      },
      h('span', { className: 'sks-skeleton-line' }),
      h('span', { className: 'sks-skeleton-line' }),
      h('span', { className: 'sks-skeleton-line' }))))
    }

    function StatePanel({ tone = 'neutral', Glyph = SkillsGlyph, title, body, children }) {
      return h('div', {
        className: 'sks-state',
        'data-tone': tone,
        role: tone === 'error' ? 'alert' : 'status',
      },
        h('span', { className: 'sks-state-icon', 'aria-hidden': 'true' },
          h(Glyph, { size: 22 })),
        h('h2', { className: 'sks-state-title' }, title),
        body ? h('p', { className: 'sks-state-body' }, body) : null,
        children ? h('div', { className: 'sks-actions' }, children) : null)
    }

    function SkillCard({ skill, position, t, busy, invoking, onInvoke, hintId }) {
      const description = skill.description || skill.whenToUse || t('skill.noDescription')
      return h('li', { className: 'sks-item' },
        h('button', {
          type: 'button',
          className: 'sks-card',
          'aria-disabled': busy ? 'true' : 'false',
          'data-skill-name': skill.name,
          'data-invoking': invoking ? 'true' : 'false',
          'aria-describedby': hintId,
          title: t('skill.invokeHint', { name: skill.name }),
          onClick: () => onInvoke(skill),
        },
        h('span', { className: 'sks-index', 'aria-hidden': 'true' },
          String(position + 1).padStart(2, '0')),
        h('span', { className: 'sks-main' },
          h('span', { className: 'sks-card-head' },
            h('span', { className: 'sks-name' }, skill.name),
            skill.modelInvocable === false
              ? h('span', { className: 'sks-tag' }, t('badge.manualOnly'))
              : null),
          h('span', { className: 'sks-desc' }, description)),
        h('span', {
          className: 'sks-go',
          'data-spin': invoking ? 'true' : 'false',
          'aria-hidden': 'true',
        }, invoking ? h(RefreshGlyph, { size: 14 }) : h(ArrowGlyph, { size: 16 }))))
    }

    function SkillShelfPanel({
      t,
      sessionId,
      useInput,
      useSession,
      inputActions,
      useTabInfo,
      readCatalog,
    }) {
      const headingId = useId()
      const hintId = useId()
      const tabInfo = useTabInfo()
      const tab = tabInfo.tab
      const visible = tab.visible === true

      const phase = useInput(state => state.phase)
      const draft = useInput(state => state.draft)
      const attachmentCount = useInput(state => state.attachmentIds.length)
      const occurrences = useInput(state => state.occurrences)
      const queue = useInput(state => state.queue)
      const pendingSubmissions = useSession(state => state.pendingSubmissions)
      const hasReferences = Array.isArray(occurrences) && occurrences.length > 0

      const [catalog, setCatalog] = useState(InitialCatalog)
      const [query, setQuery] = useState('')
      const [refreshEpoch, setRefreshEpoch] = useState(0)
      const [invocation, setInvocation] = useState(null)
      const [feedback, setFeedback] = useState(null)
      const [isChecking, setIsChecking] = useState(true)

      const pendingRef = useRef(false)
      const feedbackTimer = useRef(null)
      const wasVisible = useRef(visible)
      const readCatalogRef = useRef(readCatalog)
      const searchRef = useRef(null)
      const refreshRef = useRef(null)
      const queueRef = useRef(queue)
      const pendingSubmissionsRef = useRef(pendingSubmissions)
      readCatalogRef.current = readCatalog
      queueRef.current = queue
      pendingSubmissionsRef.current = pendingSubmissions

      const reload = useCallback(() => {
        setRefreshEpoch(value => value + 1)
      }, [])

      const retry = useCallback(() => {
        reload()
        if (refreshRef.current !== null) refreshRef.current.focus()
      }, [reload])

      const clearQuery = useCallback(() => {
        if (searchRef.current !== null) searchRef.current.focus()
        setQuery('')
      }, [])

      const showFeedback = useCallback((next, lifetime) => {
        if (feedbackTimer.current !== null) {
          clearTimeout(feedbackTimer.current)
          feedbackTimer.current = null
        }
        setFeedback(next)
        if (lifetime !== undefined && lifetime > 0) {
          feedbackTimer.current = setTimeout(() => {
            feedbackTimer.current = null
            setFeedback(null)
          }, lifetime)
        }
      }, [])

      useEffect(() => () => {
        if (feedbackTimer.current !== null) clearTimeout(feedbackTimer.current)
      }, [])

      useEffect(() => {
        const was = wasVisible.current
        wasVisible.current = visible
        if (visible && !was && pendingRef.current === false) reload()
      }, [visible, reload])

      useEffect(() => tab.actions.bindCommands({ refresh: reload }), [tab.actions, reload])

      useEffect(() => {
        const controller = new AbortController()
        const signal = controller.signal
        let cancelled = false
        let revision

        setIsChecking(true)
        setCatalog(previous => previous.status === 'ready'
          ? previous
          : { status: 'loading', skills: previous.skills, connected: true })

        const load = async () => {
          while (!cancelled && !signal.aborted) {
            try {
              const request = revision === undefined ? {} : { since: revision }
              const result = await readCatalogRef.current(request, signal)
              if (cancelled || signal.aborted) return
              if (result !== null && result !== undefined && result.ok === true
                && result.value !== null && typeof result.value === 'object'
                && typeof result.value.revision === 'number'
                && Number.isSafeInteger(result.value.revision)
                && result.value.revision >= 0
                && Array.isArray(result.value.skills)) {
                revision = result.value.revision
                setIsChecking(false)
                setCatalog({
                  status: 'ready',
                  skills: cleanSkills(result.value.skills),
                  connected: true,
                })
                continue
              }
              const detail = result && result.ok === false && result.error
                && typeof result.error.message === 'string'
                ? result.error.message
                : 'catalog read failed'
              throw new Error(detail)
            } catch (error) {
              if (cancelled || signal.aborted) return
              setIsChecking(false)
              setCatalog(previous => previous.status === 'ready'
                ? { ...previous, connected: false }
                : { ...previous, status: 'error', connected: false })
              revision = undefined
              await pause(RETRY_MS, signal)
            }
          }
        }

        void load()
        return () => {
          cancelled = true
          controller.abort()
        }
      }, [sessionId, refreshEpoch])

      useEffect(() => {
        if (invocation === null) return
        const name = invocation.name
        const pendingMatch = findPendingSubmission(pendingSubmissions, invocation.line)
        const queuedNow = pendingHasQueuedInvocation(pendingSubmissions, name)
          || queueHasInvocation(queue, name)

        if (invocation.status === 'submitting') {
          if (phase !== 'plain') return
          if (draft === invocation.line) {
            pendingRef.current = false
            setInvocation(null)
            showFeedback({
              tone: 'error',
              text: t('feedback.notSubmitted', { name }),
            }, 6000)
            return
          }
          if (pendingMatch !== null) {
            if (pendingMatch.placement === 'queued' || pendingMatch.placement === 'steering') {
              setInvocation({ ...invocation, status: 'queued' })
              showFeedback({
                tone: 'info',
                text: t('feedback.queued', { name }),
              })
              return
            }
            pendingRef.current = false
            setInvocation(null)
            showFeedback({
              tone: 'success',
              text: t('feedback.accepted', { name }),
            }, 5000)
            return
          }
          if (queuedNow) {
            setInvocation({ ...invocation, status: 'queued' })
            showFeedback({
              tone: 'info',
              text: t('feedback.queued', { name }),
            })
            return
          }
          // Host acceptance is confirmed by SessionSnapshot.pendingSubmissions
          // (or by the real queue projection), not by our first synchronous
          // return. Until either arrives, keep the card locked. This timeout
          // only produces a deliberately neutral "unconfirmed" notice; it
          // never claims the skill has started.
          const timer = setTimeout(() => {
            if (pendingHasQueuedInvocation(pendingSubmissionsRef.current, name)
              || queueHasInvocation(queueRef.current, name)) {
              setInvocation({ ...invocation, status: 'queued' })
              showFeedback({
                tone: 'info',
                text: t('feedback.queued', { name }),
              })
              return
            }
            pendingRef.current = false
            setInvocation(null)
            showFeedback({
              tone: 'info',
              text: t('feedback.unconfirmed', { name }),
            }, 6000)
          }, CONFIRM_FALLBACK_MS)
          return () => clearTimeout(timer)
        }

        if (invocation.status === 'queued' && !queuedNow) {
          // The queue can shrink because the message started, was edited, or
          // was discarded. None of those is proof of "started", so report
          // only the observable fact after one settling beat.
          const timer = setTimeout(() => {
            if (pendingHasQueuedInvocation(pendingSubmissionsRef.current, name)
              || queueHasInvocation(queueRef.current, name)) return
            pendingRef.current = false
            setInvocation(null)
            showFeedback({
              tone: 'info',
              text: t('feedback.queueCleared', { name }),
            }, 5000)
          }, QUEUE_SETTLE_MS)
          return () => clearTimeout(timer)
        }
      }, [invocation, phase, draft, queue, pendingSubmissions, showFeedback, t])

      const total = catalog.skills.length
      const normalizedQuery = query.trim().toLowerCase()
      let rows
      if (normalizedQuery === '') {
        rows = catalog.skills.map((skill, index) => ({ skill, index }))
      } else {
        rows = []
        for (let index = 0; index < catalog.skills.length; index += 1) {
          const skill = catalog.skills[index]
          const haystack = `${skill.name}\n${skill.description}\n${skill.whenToUse}`.toLowerCase()
          if (haystack.includes(normalizedQuery)) rows.push({ skill, index })
        }
      }

      let queuedSkillName = null
      for (const skill of catalog.skills) {
        if (queueHasInvocation(queue, skill.name)
          || pendingHasQueuedInvocation(pendingSubmissions, skill.name)) {
          queuedSkillName = skill.name
          break
        }
      }
      const queuedElsewhere = invocation === null && queuedSkillName !== null
      const offline = catalog.status === 'ready' && catalog.connected === false
      const busy = phase !== 'plain' || invocation !== null || queuedElsewhere || offline
      const activeSkillName = invocation !== null ? invocation.name : queuedSkillName

      let countText = ''
      if (catalog.status === 'ready') {
        countText = normalizedQuery === ''
          ? t('count.available', { count: total })
          : t('count.filtered', { shown: rows.length, total })
      }

      let hint
      if (phase !== 'plain') hint = t('hint.busy')
      else if (invocation !== null) hint = t('hint.pending')
      else if (queuedElsewhere) hint = t('hint.queuedOther', { name: queuedSkillName })
      else if (offline) hint = t('hint.offline')
      else if (hasReferences) hint = t('hint.references')
      else if (draft.trim() !== '' && attachmentCount > 0) hint = t('hint.both')
      else if (draft.trim() !== '') hint = t('hint.draft')
      else if (attachmentCount > 0) hint = t('hint.attachments')
      else hint = t('hint.empty')

      const invoke = (skill) => {
        if (pendingRef.current) return
        if (offline) {
          showFeedback({ tone: 'error', text: t('feedback.offline') }, 4000)
          return
        }
        if (phase !== 'plain') {
          showFeedback({ tone: 'error', text: t('feedback.failed') }, 4000)
          return
        }
        if (hasReferences) {
          showFeedback({ tone: 'error', text: t('feedback.references') }, 6500)
          return
        }
        if (invocation !== null || queuedElsewhere) return
        const current = catalog.skills.find(item => item.name === skill.name)
        if (current === undefined) {
          showFeedback({ tone: 'error', text: t('feedback.missing') }, 4000)
          reload()
          return
        }

        const line = makeInvocationLine(current.name, draft)
        pendingRef.current = true
        setInvocation({ name: current.name, line, status: 'submitting' })
        try {
          inputActions.setDraft(line)
          inputActions.submit()
          showFeedback({
            tone: 'info',
            text: t('feedback.submitting', { name: current.name }),
          })
        } catch (error) {
          pendingRef.current = false
          setInvocation(null)
          try { inputActions.setDraft(draft) } catch {}
          const message = error instanceof Error ? error.message : String(error)
          showFeedback({
            tone: 'error',
            text: t('feedback.failedWith', { name: current.name, message }),
          }, 6000)
          return
        }
      }

      const notices = []
      if (feedback !== null) {
        notices.push(h('div', {
          key: 'feedback',
          className: 'sks-notice',
          'data-tone': feedback.tone,
          role: feedback.tone === 'error' ? 'alert' : 'status',
          'aria-live': feedback.tone === 'error' ? 'assertive' : 'polite',
        },
        h('span', { className: 'sks-notice-icon', 'aria-hidden': 'true' },
          feedback.tone === 'success'
            ? h(CheckGlyph, { size: 15 })
            : feedback.tone === 'error'
              ? h(NoticeGlyph, { size: 15 })
              : h(InfoGlyph, { size: 15 })),
        h('span', null, feedback.text)))
      }
      if (catalog.status === 'ready' && catalog.connected === false) {
        notices.push(h('div', {
          key: 'stale',
          className: 'sks-notice',
          'data-tone': 'warn',
          role: 'status',
        },
        h('span', { className: 'sks-notice-icon', 'aria-hidden': 'true' }, h(NoticeGlyph, { size: 15 })),
        h('span', null, t('stale.body'))))
      }

      let body
      if (catalog.status === 'loading') {
        body = h(Skeleton, { t })
      } else if (catalog.status === 'error') {
        body = h(StatePanel, {
          tone: 'error',
          Glyph: NoticeGlyph,
          title: t('error.title'),
          body: t('error.body'),
        }, h('button', { type: 'button', className: 'sks-button', onClick: retry }, t('error.retry')))
      } else if (total === 0) {
        body = h(StatePanel, {
          Glyph: SkillsGlyph,
          title: t('empty.title'),
          body: t('empty.body'),
        })
      } else if (rows.length === 0) {
        body = h(StatePanel, {
          Glyph: SearchGlyph,
          title: t('filterEmpty.title'),
          body: t('filterEmpty.body', { count: total }),
        }, h('button', {
          type: 'button',
          className: 'sks-button',
          onClick: clearQuery,
        }, t('filterEmpty.clear')))
      } else {
        body = h('ul', { className: 'sks-grid', 'aria-label': t('list.label') },
          rows.map(({ skill, index }) => h(SkillCard, {
            key: skill.name,
            skill,
            position: index,
            t,
            busy,
            invoking: activeSkillName === skill.name,
            onInvoke: invoke,
            hintId,
          })))
      }

      return h('section', {
        className: 'sks-root',
        'aria-labelledby': headingId,
        'aria-busy': catalog.status === 'loading' || isChecking ? 'true' : 'false',
        'data-session-skill-shelf': '',
      },
      h('style', { 'data-session-skill-shelf-styles': 'true' }, CSS),
      h('span', {
        className: 'sks-sr',
        role: 'status',
        'aria-live': 'polite',
      }, catalog.status === 'ready' && isChecking ? t('refreshing') : ''),
      h('div', { className: 'sks-shell' },
        h('div', { className: 'sks-top' },
          h('header', { className: 'sks-header' },
            h('div', { className: 'sks-kicker' },
              h('span', { className: 'sks-kicker-icon' }, h(SkillsGlyph, { size: 15 })),
              h('span', { className: 'sks-eyebrow' }, t('eyebrow')),
              countText === '' ? null : h('span', {
                className: 'sks-count',
                role: 'status',
                'aria-live': 'polite',
                'aria-atomic': 'true',
              }, countText)),
            h('h1', { id: headingId, className: 'sks-title' }, t('title')),
            h('p', { className: 'sks-subtitle' }, t('subtitle'))),
          h('div', { className: 'sks-tools' },
            h('div', { className: 'sks-search' },
              h('span', { className: 'sks-search-icon' }, h(SearchGlyph, { size: 15 })),
              h('input', {
                ref: searchRef,
                className: 'sks-input',
                type: 'search',
                value: query,
                autoComplete: 'off',
                spellCheck: false,
                placeholder: t('search.placeholder'),
                'aria-label': t('search.label'),
                onChange: event => setQuery(event.currentTarget.value),
                onKeyDown: event => {
                  if (event.key === 'Escape' && query !== '') {
                    event.preventDefault()
                    setQuery('')
                  }
                },
              }),
              query === '' ? null : h('button', {
                type: 'button',
                className: 'sks-clear',
                'aria-label': t('search.clear'),
                title: t('search.clear'),
                onClick: clearQuery,
              }, h(CloseGlyph, { size: 14 }))),
            h('button', {
              ref: refreshRef,
              type: 'button',
              className: 'sks-refresh',
              'aria-label': t('refresh'),
              title: t('refresh'),
              'aria-busy': isChecking ? 'true' : 'false',
              'data-refreshing': catalog.status === 'loading' || isChecking ? 'true' : 'false',
              onClick: reload,
            }, h(RefreshGlyph, { size: 16 }))),
          h('p', { id: hintId, className: 'sks-hint' }, hint),
          notices.length === 0 ? null : h('div', null, notices)),
        h('div', { className: 'sks-body' }, body),
        h('footer', { className: 'sks-footer' }, t('footer.note'))))
    }

    function HeaderAction({ t, openShelf }) {
      return h(React.Fragment, null,
        h('style', { 'data-session-skill-shelf-styles': 'true' }, CSS),
        h('button', {
          type: 'button',
          className: 'sks-header-trigger',
          title: t('header.hint'),
          'aria-label': t('header.aria'),
          onClick: openShelf,
        },
        h('span', { className: 'sks-header-trigger-glyph', 'aria-hidden': 'true' },
          h(SkillsGlyph, { size: 16 })),
        h('span', { className: 'sks-header-label' }, t('header.label'))))
    }

    function TabTitle({ t }) {
      return h(React.Fragment, null, t('tab.title'))
    }

    return {
      inject: ['slots', 'locale', 'connection', 'sidebarRight', 'sidebarRightTabs'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)

        ctx.effect(
          () => ctx.locale.register(NS, { zh: ZH, en: EN }),
          'session-skill-shelf: dictionaries',
        )

        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: DEFINITION_ID,
          kind: KIND,
          title: () => t('tab.title'),
          guide: [{
            id: 'open',
            order: 25,
            title: () => t('guide.title'),
            description: () => t('guide.description'),
            icon: SkillsGlyph,
          }],
        }), 'session-skill-shelf: tab type')

        const openShelf = () => {
          ctx.sidebarRight.openTab(KIND)
        }

        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: DEFINITION_ID,
          locale: NS,
          inject: sessionId => ({
            readCatalog: (request, signal) =>
              ctx.connection.rpc.call(CHANNEL, 'list', { sessionId, ...request }, signal),
          }),
        }, SkillShelfPanel))

        ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key: DEFINITION_ID,
          locale: NS,
        }, TabTitle))

        ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
          name: 'conversation.session.header.actions',
          id: 'session-skill-shelf',
          order: 30,
          locale: NS,
          inject: () => ({ openShelf }),
        }, HeaderAction))
      },
    }
  },
})
