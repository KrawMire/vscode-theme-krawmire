#!/usr/bin/env node
// Acceptance checks for the generated themes:
//   1. contrast of every text colour against the background it sits on (>= 4.5:1),
//   2. lime only where the design allows it, never in syntax,
//   3. no shadows, and no colour outside the tokens and the derived block.
//
//   node scripts/check.mjs            prints a report, exits 1 on failure
//   node scripts/check.mjs --markdown prints only the syntax contrast tables

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrast, over, parse, format, lighten } from './color.mjs';
import { SOURCE, palette } from './build.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIN = 4.5;
const markdownOnly = process.argv.includes('--markdown');
let failures = 0;
const log = (...a) => { if (!markdownOnly) console.log(...a); };
const fail = (msg) => { failures++; console.log(`  FAIL ${msg}`); };

const rgb = (hex) => format({ ...parse(hex), a: 1 });

for (const theme of Object.values(SOURCE.themes)) {
  const json = JSON.parse(readFileSync(join(ROOT, 'themes', theme.file), 'utf8'));
  const p = palette(theme);
  const { t } = p;
  const c = json.colors;
  log(`\n## ${theme.name}\n`);

  // --- 1. Syntax contrast ------------------------------------------------------------
  const syntax = {
    'ink (default, variables)': t.ink,
    'ink-muted (operators, punctuation)': t['ink-muted'],
    'syn-rose (keywords, tags)': t['syn-rose'],
    'syn-teal (functions, decorators)': t['syn-teal'],
    'syn-ember (strings, numbers)': t['syn-ember'],
    'syn-lime (types, markup.inserted)': t['syn-lime'],
    'comment': t.comment,
    'syn-violet (properties, fields, keys)': t['syn-violet'],
    'json key': p.json.key,
    'json string': p.json.string,
  };
  const grounds = {
    editor: p.editor,
    'current line': over(t['line-soft'], p.editor),
    'side bar': p.chrome,
    widget: t['surface-raised'],
  };
  const header = `| Token | ${Object.entries(grounds).map(([k, v]) => `${k} \`${v}\``).join(' | ')} |`;
  console.log(markdownOnly ? `\n**${theme.name}**\n` : '');
  console.log(header);
  console.log(`|---|${Object.keys(grounds).map(() => '---:').join('|')}|`);
  for (const [name, fg] of Object.entries(syntax)) {
    const cells = Object.entries(grounds).map(([gName, bg]) => {
      const r = contrast(fg, bg);
      // Syntax must pass on the editor and current line; hover code renders on the widget.
      const required = gName !== 'side bar';
      if (required && r < MIN) fail(`${theme.name}: ${name} on ${gName} = ${r.toFixed(2)}`);
      return `${r.toFixed(2)}${r < MIN ? ' ✗' : ''}`;
    });
    console.log(`| ${name} \`${fg}\` | ${cells.join(' | ')} |`);
  }
  if (markdownOnly) continue;

  // --- 1b. Workbench text on its background ------------------------------------------
  const pairs = [
    ['editor.foreground', 'editor.background'],
    ['editorLineNumber.foreground', 'editor.background'],
    ['editorLineNumber.activeForeground', 'editor.background'],
    ['editorCodeLens.foreground', 'editor.background'],
    ['editorInlayHint.foreground', 'editor.background', 'editorInlayHint.background'],
    ['sideBar.foreground', 'sideBar.background'],
    ['sideBarSectionHeader.foreground', 'sideBarSectionHeader.background'],
    ['descriptionForeground', 'sideBar.background'],
    ['list.highlightForeground', 'sideBar.background'],
    ['list.activeSelectionForeground', 'sideBar.background', 'list.activeSelectionBackground'],
    ['list.focusHighlightForeground', 'sideBar.background', 'list.activeSelectionBackground'],
    ['list.highlightForeground', 'sideBar.background', 'list.inactiveSelectionBackground'],
    ['list.errorForeground', 'sideBar.background'],
    ['list.warningForeground', 'sideBar.background'],
    ['gitDecoration.addedResourceForeground', 'sideBar.background'],
    ['gitDecoration.modifiedResourceForeground', 'sideBar.background'],
    ['gitDecoration.deletedResourceForeground', 'sideBar.background'],
    ['gitDecoration.untrackedResourceForeground', 'sideBar.background'],
    ['gitDecoration.conflictingResourceForeground', 'sideBar.background'],
    ['gitDecoration.ignoredResourceForeground', 'sideBar.background'],
    ['activityBar.foreground', 'activityBar.background'],
    ['activityBar.inactiveForeground', 'activityBar.background'],
    ['activityBarBadge.foreground', 'activityBarBadge.background'],
    ['titleBar.activeForeground', 'titleBar.activeBackground'],
    ['tab.activeForeground', 'tab.activeBackground'],
    ['tab.inactiveForeground', 'tab.inactiveBackground'],
    ['breadcrumb.foreground', 'breadcrumb.background'],
    ['panelTitle.activeForeground', 'panel.background'],
    ['panelTitle.inactiveForeground', 'panel.background'],
    ['terminal.foreground', 'terminal.background'],
    ['statusBar.foreground', 'statusBar.background'],
    ['statusBarItem.remoteForeground', 'statusBarItem.remoteBackground'],
    ['statusBar.debuggingForeground', 'statusBar.debuggingBackground'],
    ['statusBarItem.errorForeground', 'statusBarItem.errorBackground'],
    ['button.foreground', 'button.background'],
    ['button.foreground', 'button.hoverBackground'],
    ['button.secondaryForeground', 'sideBar.background', 'button.secondaryBackground'],
    ['input.foreground', 'input.background'],
    ['input.placeholderForeground', 'input.background'],
    ['badge.foreground', 'badge.background'],
    ['editorWidget.foreground', 'editorWidget.background'],
    ['editorSuggestWidget.foreground', 'editorSuggestWidget.background'],
    ['editorSuggestWidget.highlightForeground', 'editorSuggestWidget.background'],
    ['editorSuggestWidget.selectedForeground', 'editorSuggestWidget.background', 'editorSuggestWidget.selectedBackground'],
    ['editorSuggestWidget.focusHighlightForeground', 'editorSuggestWidget.background', 'editorSuggestWidget.selectedBackground'],
    ['quickInputList.focusForeground', 'quickInput.background', 'quickInputList.focusBackground'],
    ['pickerGroup.foreground', 'quickInput.background'],
    ['textLink.foreground', 'editorWidget.background'],
    ['textLink.foreground', 'sideBar.background'],
    ['peekViewResult.fileForeground', 'peekViewResult.background'],
    ['peekViewResult.lineForeground', 'peekViewResult.background'],
    ['notifications.foreground', 'notifications.background'],
    ['menu.foreground', 'menu.background'],
    ['menu.selectionForeground', 'menu.background', 'menu.selectionBackground'],
    ['keybindingLabel.foreground', 'sideBar.background', 'keybindingLabel.background'],
    ['editor.foreground', 'editor.background', 'editor.selectionBackground'],
    ['editor.foreground', 'editor.background', 'editor.findMatchBackground'],
    ['terminal.foreground', 'terminal.background', 'terminal.selectionBackground'],
  ];
  log('\nWorkbench text');
  for (const [fgKey, bgKey, overlayKey] of pairs) {
    let bg = rgb(c[bgKey]);
    if (overlayKey) bg = over(c[overlayKey], bg);
    const r = contrast(c[fgKey], bg);
    const where = overlayKey ? `${overlayKey} over ${bgKey}` : bgKey;
    const line = `  ${r.toFixed(2).padStart(5)}  ${fgKey} on ${where}`;
    if (r < MIN) fail(line.trim()); else log(line);
  }

  // --- 2. Lime audit -------------------------------------------------------------------
  const limes = new Set([t.signal, t['syn-lime'], lighten(t.signal, 8), lighten(t.signal, 10)].map(rgb));
  const allowed = [
    /^editorCursor\.foreground$/, /^terminalCursor\.foreground$/,
    /selection/i, /selectedBackground$/, /focusBackground$/, /matchHighlightBackground$/, /^editor\.(wordHighlight|selectionHighlight)/, /findMatch/i, /filterMatch/,
    /^tab\.(activeBorderTop|unfocusedActiveBorderTop)$/, /^activityBar(Top)?\.activeBorder$/,
    /^panelTitle\.activeBorder$/, /^terminal\.tab\.activeBorder$/,
    /^focusBorder$/, /focus(ed)?(Row|Cell|Editor)?Border$/, /^list\.focus(AndSelection)?Outline$/,
    /^inputOption\.activeBorder$/, /^radio\.activeBorder$/, /^checkbox\.selectBorder$/,
    /^(sash\.hoverBorder|editorWidget\.resizeBorder|activityBar\.dropBorder|panel\.dropBorder|tab\.dragAndDropBorder)$/,
    /Badge\.(remote)?[bB]ackground$/, /^progressBar\.background$/, /^welcomePage\.progress\.foreground$/,
    /^statusBarItem\.remote(Hover)?Background$/,
    /^(button|extensionButton\.prominent)\.(background|hoverBackground|foreground)$/, /^extensionButton\.prominent(Hover)?Background$/,
    /^extensionButton\.prominentForeground$/, /^button\.separator$/,
    /^peekView\.border$/, /^editorBracketMatch\.border$/,
    /^inputOption\.activeBackground$/, /^radio\.activeBackground$/,
    /^(gitDecoration\.addedResourceForeground|editorGutter\.addedBackground|editorOverviewRuler\.addedForeground|minimapGutter\.addedBackground)$/,
    /^terminal\.ansi(Bright)?Green$/, /^minimap\.(selection|findMatch)Highlight$/,
  ];
  const limeKeys = Object.entries(c).filter(([, v]) => limes.has(rgb(v))).map(([k]) => k);
  const stray = limeKeys.filter((k) => !allowed.some((re) => re.test(k)));
  log(`\nLime appears on ${limeKeys.length} workbench keys`);
  for (const k of stray) fail(`${theme.name}: lime on ${k}`);
  for (const rule of json.tokenColors) {
    const fg = rule.settings.foreground;
    if (!fg || !limes.has(rgb(fg))) continue;
    // syn-lime is allowed for git "added" and, by choice, for types (bold).
    if (rgb(fg) === rgb(t['syn-lime']) && (rule.name === 'Types, classes, interfaces, namespaces'
      || [].concat(rule.scope).every((s) => s === 'markup.inserted'))) continue;
    fail(`${theme.name}: lime in token rule "${rule.name}"`);
  }
  for (const [sel, v] of Object.entries(json.semanticTokenColors)) {
    const fg = typeof v === 'string' ? v : v.foreground;
    const isType = typeof v === 'object' && rgb(fg || '#000000') === rgb(t['syn-lime']) && v.fontStyle === 'bold';
    if (fg && limes.has(rgb(fg)) && !isType) fail(`${theme.name}: lime in semantic token ${sel}`);
  }

  // --- 3. Shadows and palette ----------------------------------------------------------
  for (const [k, v] of Object.entries(c)) {
    if (/shadow/i.test(k) && parse(v).a !== 0) fail(`${theme.name}: ${k} is not transparent`);
  }
  // Every colour must be a token, a derived colour, a role colour, or one of those with alpha.
  // `lighten` results are the sanctioned hover and bright-ANSI steps.
  const known = new Set([
    ...Object.values(t).map(rgb), rgb(p.border), rgb(p.buttonHover), '#000000',
    ...Object.values(p.json).map(rgb),
    ...['data-rose', 'data-ember', 'data-teal', 'signal'].flatMap((n) => [lighten(t[n], 8), lighten(t[n], 10)]).map(rgb),
  ]);
  const used = [
    ...Object.values(c),
    ...json.tokenColors.map((r) => r.settings.foreground).filter(Boolean),
    ...Object.values(json.semanticTokenColors).map((v) => (typeof v === 'string' ? v : v.foreground)).filter(Boolean),
  ];
  for (const v of new Set(used)) if (!known.has(rgb(v))) fail(`${theme.name}: colour ${v} is not from the token set`);
  log(`Checked ${Object.keys(c).length} workbench colours, ${json.tokenColors.length} token rules, ${Object.keys(json.semanticTokenColors).length} semantic rules`);
}

if (!markdownOnly) {
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exitCode = failures ? 1 : 0;
}
