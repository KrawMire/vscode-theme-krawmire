#!/usr/bin/env node
// Generates themes/krawmire-{carbon,bone}-color-theme.json from src/tokens.json.
// Both themes share one mapping below; only the token values differ.
//
//   node scripts/build.mjs

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alpha, withAlpha, lighten } from './color.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = JSON.parse(readFileSync(join(ROOT, 'src', 'tokens.json'), 'utf8'));
const NONE = '#00000000';

/** Resolve a role value: a token name, a literal hex, or `lighten(token, n)`. */
function resolver(t) {
  return (value) => {
    if (typeof value !== 'string') return value;
    if (value.startsWith('#')) return value;
    const fn = value.match(/^lighten\(([\w-]+),\s*(\d+)\)$/);
    if (fn) return lighten(t[fn[1]], Number(fn[2]));
    if (!(value in t)) throw new Error(`Unknown token: ${value}`);
    return t[value];
  };
}

export function palette(theme) {
  const t = { ...theme.tokens, ...theme.derived };
  delete t.$comment;
  const r = theme.roles;
  const resolve = resolver(t);
  return {
    t,
    editor: resolve(r.editor),
    chrome: resolve(r.chrome),
    border: resolve(r.border),
    cursor: resolve(r.cursor),
    marker: resolve(r.marker),
    buttonHover: resolve(r.buttonHover),
    terminalGreen: resolve(r.terminalGreen),
    brightAnsi: r.brightAnsi,
    json: {
      key: resolve(theme.json.key),
      string: resolve(theme.json.string),
      literal: resolve(theme.json.literal),
    },
    sel: r.selectionAlpha,
    find: r.findMatchAlpha,
    listSel: r.listSelectionAlpha,
    suggestSel: r.suggestSelectionAlpha,
  };
}

// ---------------------------------------------------------------------------------------
// Workbench colours
// ---------------------------------------------------------------------------------------

function workbench(p) {
  const { t, editor, chrome, border, cursor, marker } = p;
  const lime = (a) => withAlpha(t.signal, a);
  const soft = t['line-soft'];
  const soft2 = alpha(soft, 2); // line-soft at double strength
  const inputBorder = alpha(t.line, 0.6);
  const listSelection = lime(p.listSel);
  const suggestSelection = lime(p.suggestSel);

  const bright = (name) =>
    p.brightAnsi === 'lighten' ? lighten(t[`data-${name}`], 10) : t[`data-${name}`];

  return {
    // Base
    focusBorder: t['focus-ring'],
    foreground: t.ink,
    disabledForeground: t.comment,
    descriptionForeground: t['ink-muted'],
    errorForeground: t['syn-rose'],
    'icon.foreground': t['ink-muted'],
    'selection.background': lime(p.sel),
    'widget.border': t.line,
    'widget.shadow': NONE,
    'scrollbar.shadow': NONE,
    'sash.hoverBorder': t['focus-ring'],
    'textLink.foreground': t['syn-teal'],
    'textLink.activeForeground': t.ink,
    'textBlockQuote.background': soft,
    'textBlockQuote.border': border,
    'textCodeBlock.background': soft,
    'textPreformat.foreground': t['syn-ember'],
    'textPreformat.background': soft,
    'textSeparator.foreground': border,
    'toolbar.hoverBackground': soft,
    'toolbar.activeBackground': soft2,

    // Title bar, menus, command center
    'titleBar.activeBackground': chrome,
    'titleBar.activeForeground': t.ink,
    'titleBar.inactiveBackground': chrome,
    'titleBar.inactiveForeground': t['ink-muted'],
    'titleBar.border': border,
    'menubar.selectionBackground': soft,
    'menubar.selectionForeground': t.ink,
    'menu.background': t['surface-raised'],
    'menu.foreground': t.ink,
    'menu.border': t.line,
    'menu.selectionBackground': listSelection,
    'menu.selectionForeground': t.ink,
    'menu.separatorBackground': border,
    'commandCenter.background': soft,
    'commandCenter.foreground': t.ink,
    'commandCenter.activeBackground': soft2,
    'commandCenter.activeForeground': t.ink,
    'commandCenter.inactiveForeground': t['ink-muted'],
    'commandCenter.border': border,
    'commandCenter.activeBorder': t.line,

    // Activity bar
    'activityBar.background': chrome,
    'activityBar.foreground': t.ink,
    'activityBar.inactiveForeground': t['ink-muted'],
    'activityBar.activeBorder': marker,
    'activityBar.border': border,
    'activityBar.dropBorder': t['focus-ring'],
    'activityBarBadge.background': t.signal,
    'activityBarBadge.foreground': t['on-signal'],
    'activityBarTop.foreground': t.ink,
    'activityBarTop.inactiveForeground': t['ink-muted'],
    'activityBarTop.activeBorder': marker,

    // Side bar
    'sideBar.background': chrome,
    'sideBar.foreground': t.ink,
    'sideBar.border': border,
    'sideBar.dropBackground': soft2,
    'sideBarTitle.foreground': t.ink,
    'sideBarSectionHeader.background': t.ground,
    'sideBarSectionHeader.foreground': t.ink,
    'sideBarSectionHeader.border': soft,
    'sideBarStickyScroll.background': chrome,
    'sideBarStickyScroll.border': border,
    'sideBarStickyScroll.shadow': NONE,

    // Lists and trees
    'list.activeSelectionBackground': listSelection,
    'list.activeSelectionForeground': t.ink,
    'list.activeSelectionIconForeground': t.ink,
    'list.inactiveSelectionBackground': soft,
    'list.inactiveSelectionForeground': t.ink,
    'list.hoverBackground': soft,
    'list.hoverForeground': t.ink,
    'list.focusBackground': NONE,
    'list.focusOutline': t['focus-ring'],
    'list.focusAndSelectionOutline': t['focus-ring'],
    'list.inactiveFocusOutline': border,
    'list.highlightForeground': t['syn-teal'],
    'list.focusHighlightForeground': t.ink,
    'list.errorForeground': t['syn-rose'],
    'list.warningForeground': t['syn-ember'],
    'list.invalidItemForeground': t['syn-rose'],
    'list.deemphasizedForeground': t['ink-muted'],
    'list.dropBackground': soft2,
    'list.filterMatchBackground': lime(0.2),
    'list.filterMatchBorder': NONE,
    'listFilterWidget.background': t['surface-raised'],
    'listFilterWidget.outline': t.line,
    'listFilterWidget.noMatchesOutline': t['syn-rose'],
    'listFilterWidget.shadow': NONE,
    'tree.indentGuidesStroke': soft,
    'tree.inactiveIndentGuidesStroke': soft,

    // Editor groups and tabs
    'editorGroup.border': border,
    'editorGroup.dropBackground': soft2,
    'editorGroup.emptyBackground': editor,
    'editorGroupHeader.tabsBackground': chrome,
    'editorGroupHeader.tabsBorder': border,
    'editorGroupHeader.noTabsBackground': editor,
    'tab.activeBackground': editor,
    'tab.activeForeground': t.ink,
    'tab.activeBorderTop': marker,
    'tab.inactiveBackground': chrome,
    'tab.inactiveForeground': t['ink-muted'],
    'tab.hoverBackground': editor,
    'tab.hoverForeground': t.ink,
    'tab.unfocusedActiveBackground': editor,
    'tab.unfocusedActiveForeground': t.ink,
    'tab.unfocusedActiveBorderTop': t['ink-muted'],
    'tab.unfocusedInactiveForeground': t['ink-muted'],
    'tab.unfocusedHoverBackground': editor,
    'tab.border': soft,
    'tab.lastPinnedBorder': border,
    'tab.dragAndDropBorder': t['focus-ring'],
    'breadcrumb.background': editor,
    'breadcrumb.foreground': t['ink-muted'],
    'breadcrumb.focusForeground': t.ink,
    'breadcrumb.activeSelectionForeground': t.ink,
    'breadcrumbPicker.background': t['surface-raised'],

    // Editor
    'editor.background': editor,
    'editor.foreground': t.ink,
    'editorCursor.foreground': cursor,
    'editorCursor.background': editor,
    'editor.selectionBackground': lime(p.sel),
    'editor.inactiveSelectionBackground': lime(p.sel / 2),
    'editor.selectionHighlightBackground': lime(0.15),
    'editor.wordHighlightBackground': lime(0.15),
    'editor.wordHighlightStrongBackground': lime(0.22),
    'editor.wordHighlightTextBackground': lime(0.15),
    'editor.findMatchBackground': lime(p.find),
    'editor.findMatchBorder': t.line,
    'editor.findMatchHighlightBackground': lime(0.2),
    'editor.findRangeHighlightBackground': soft,
    'editor.hoverHighlightBackground': soft2,
    'editor.lineHighlightBackground': soft,
    'editor.lineHighlightBorder': NONE,
    'editor.rangeHighlightBackground': soft,
    'editor.linkedEditingBackground': soft2,
    'editor.snippetTabstopHighlightBackground': soft2,
    'editor.snippetFinalTabstopHighlightBorder': t['ink-muted'],
    'editorLineNumber.foreground': t.comment,
    'editorLineNumber.activeForeground': t.ink,
    'editorLineNumber.dimmedForeground': t.comment,
    'editorIndentGuide.background1': soft,
    'editorIndentGuide.activeBackground1': withAlpha(t['ink-muted'], 0.4),
    'editorRuler.foreground': soft,
    'editorBracketMatch.background': NONE,
    'editorBracketMatch.border': marker,
    'editorWhitespace.foreground': soft2,
    'editorBracketHighlight.foreground1': t.ink,
    'editorBracketHighlight.foreground2': t['syn-teal'],
    'editorBracketHighlight.foreground3': t['syn-ember'],
    'editorBracketHighlight.foreground4': t.ink,
    'editorBracketHighlight.foreground5': t['syn-teal'],
    'editorBracketHighlight.foreground6': t['syn-ember'],
    'editorBracketHighlight.unexpectedBracket.foreground': t['syn-rose'],
    'editorCodeLens.foreground': t['ink-muted'],
    'editorLink.activeForeground': t['syn-teal'],
    'editorInlayHint.foreground': t['ink-muted'],
    'editorInlayHint.background': soft,
    'editorGhostText.foreground': t.comment,
    'editorLightBulb.foreground': t['syn-ember'],
    'editorLightBulbAutoFix.foreground': t['syn-teal'],
    'editorUnicodeHighlight.border': t['syn-ember'],
    'editorUnicodeHighlight.background': withAlpha(t['data-ember'], 0.1),
    'editorStickyScroll.background': editor,
    'editorStickyScroll.border': border,
    'editorStickyScroll.shadow': NONE,
    'editorStickyScrollHover.background': soft,

    // Gutter and overview ruler
    'editorGutter.background': editor,
    'editorGutter.addedBackground': t['syn-lime'],
    'editorGutter.modifiedBackground': t['syn-ember'],
    'editorGutter.deletedBackground': t['syn-rose'],
    'editorGutter.foldingControlForeground': t['ink-muted'],
    'editorGutter.commentRangeForeground': soft2,
    'editorOverviewRuler.border': border,
    'editorOverviewRuler.errorForeground': t['syn-rose'],
    'editorOverviewRuler.warningForeground': t['syn-ember'],
    'editorOverviewRuler.infoForeground': t['syn-teal'],
    'editorOverviewRuler.addedForeground': t['syn-lime'],
    'editorOverviewRuler.modifiedForeground': t['syn-ember'],
    'editorOverviewRuler.deletedForeground': t['syn-rose'],
    'editorOverviewRuler.findMatchForeground': lime(0.7),
    'editorOverviewRuler.selectionHighlightForeground': lime(0.5),
    'editorOverviewRuler.bracketMatchForeground': t['ink-muted'],

    // Diagnostics
    'editorError.foreground': t['syn-rose'],
    'editorWarning.foreground': t['syn-ember'],
    'editorInfo.foreground': t['syn-teal'],
    'editorHint.foreground': t['ink-muted'],
    'problemsErrorIcon.foreground': t['syn-rose'],
    'problemsWarningIcon.foreground': t['syn-ember'],
    'problemsInfoIcon.foreground': t['syn-teal'],
    'editorMarkerNavigation.background': t['surface-raised'],
    'editorMarkerNavigationError.background': t['syn-rose'],
    'editorMarkerNavigationError.headerBackground': withAlpha(t['data-rose'], 0.1),
    'editorMarkerNavigationWarning.background': t['syn-ember'],
    'editorMarkerNavigationWarning.headerBackground': withAlpha(t['data-ember'], 0.1),
    'editorMarkerNavigationInfo.background': t['syn-teal'],
    'editorMarkerNavigationInfo.headerBackground': withAlpha(t['data-teal'], 0.1),

    // Widgets: hover, suggest, find, peek. The "card with an outline" moment.
    'editorWidget.background': t['surface-raised'],
    'editorWidget.foreground': t.ink,
    'editorWidget.border': t.line,
    'editorWidget.resizeBorder': t['focus-ring'],
    'editorSuggestWidget.background': t['surface-raised'],
    'editorSuggestWidget.foreground': t.ink,
    'editorSuggestWidget.border': t.line,
    'editorSuggestWidget.selectedBackground': suggestSelection,
    'editorSuggestWidget.selectedForeground': t.ink,
    'editorSuggestWidget.selectedIconForeground': t.ink,
    'editorSuggestWidget.highlightForeground': t['syn-teal'],
    'editorSuggestWidget.focusHighlightForeground': t.ink,
    'editorSuggestWidgetStatus.foreground': t['ink-muted'],
    'editorHoverWidget.background': t['surface-raised'],
    'editorHoverWidget.foreground': t.ink,
    'editorHoverWidget.border': t.line,
    'editorHoverWidget.highlightForeground': t['syn-teal'],
    'editorHoverWidget.statusBarBackground': t.surface,
    'editorActionList.background': t['surface-raised'],
    'editorActionList.foreground': t.ink,
    'editorActionList.focusBackground': suggestSelection,
    'editorActionList.focusForeground': t.ink,
    'debugExceptionWidget.background': t['surface-raised'],
    'debugExceptionWidget.border': t['syn-rose'],
    'inlineChat.background': t['surface-raised'],
    'inlineChat.foreground': t.ink,
    'inlineChat.border': t.line,
    'inlineChat.shadow': NONE,
    'peekView.border': marker,
    'peekViewEditor.background': t.surface,
    'peekViewEditorGutter.background': t.surface,
    'peekViewEditor.matchHighlightBackground': lime(p.find),
    'peekViewResult.background': t.surface,
    'peekViewResult.fileForeground': t.ink,
    'peekViewResult.lineForeground': t['ink-muted'],
    'peekViewResult.matchHighlightBackground': lime(0.2),
    'peekViewResult.selectionBackground': listSelection,
    'peekViewResult.selectionForeground': t.ink,
    'peekViewTitle.background': t.surface,
    'peekViewTitleLabel.foreground': t.ink,
    'peekViewTitleDescription.foreground': t['ink-muted'],

    // Minimap and scrollbars
    'minimap.background': editor,
    'minimap.selectionHighlight': lime(0.5),
    'minimap.findMatchHighlight': lime(0.7),
    'minimap.errorHighlight': withAlpha(t['syn-rose'], 0.7),
    'minimap.warningHighlight': withAlpha(t['syn-ember'], 0.7),
    'minimapGutter.addedBackground': t['syn-lime'],
    'minimapGutter.modifiedBackground': t['syn-ember'],
    'minimapGutter.deletedBackground': t['syn-rose'],
    'minimapSlider.background': withAlpha(t['ink-muted'], 0.2),
    'minimapSlider.hoverBackground': withAlpha(t['ink-muted'], 0.35),
    'minimapSlider.activeBackground': withAlpha(t['ink-muted'], 0.5),
    'scrollbarSlider.background': withAlpha(t['ink-muted'], 0.2),
    'scrollbarSlider.hoverBackground': withAlpha(t['ink-muted'], 0.35),
    'scrollbarSlider.activeBackground': withAlpha(t['ink-muted'], 0.5),

    // Diff and merge
    'diffEditor.insertedTextBackground': withAlpha(t['data-teal'], 0.18),
    'diffEditor.removedTextBackground': withAlpha(t['data-rose'], 0.18),
    'diffEditor.insertedLineBackground': withAlpha(t['data-teal'], 0.1),
    'diffEditor.removedLineBackground': withAlpha(t['data-rose'], 0.1),
    'diffEditorGutter.insertedLineBackground': withAlpha(t['data-teal'], 0.1),
    'diffEditorGutter.removedLineBackground': withAlpha(t['data-rose'], 0.1),
    'diffEditorOverview.insertedForeground': withAlpha(t['data-teal'], 0.6),
    'diffEditorOverview.removedForeground': withAlpha(t['data-rose'], 0.6),
    'diffEditor.border': border,
    'diffEditor.diagonalFill': soft2,
    'diffEditor.unchangedRegionBackground': chrome,
    'diffEditor.unchangedRegionForeground': t['ink-muted'],
    'multiDiffEditor.headerBackground': chrome,
    'multiDiffEditor.border': border,
    'merge.currentHeaderBackground': withAlpha(t['data-teal'], 0.35),
    'merge.currentContentBackground': withAlpha(t['data-teal'], 0.12),
    'merge.incomingHeaderBackground': withAlpha(t['data-ember'], 0.35),
    'merge.incomingContentBackground': withAlpha(t['data-ember'], 0.12),
    'merge.commonHeaderBackground': soft2,
    'merge.commonContentBackground': soft,
    'merge.border': border,

    // Git
    'gitDecoration.addedResourceForeground': t['syn-lime'],
    'gitDecoration.modifiedResourceForeground': t['syn-ember'],
    'gitDecoration.deletedResourceForeground': t['syn-rose'],
    'gitDecoration.renamedResourceForeground': t['syn-teal'],
    'gitDecoration.untrackedResourceForeground': t['syn-teal'],
    'gitDecoration.ignoredResourceForeground': t.comment,
    'gitDecoration.conflictingResourceForeground': t['syn-rose'],
    'gitDecoration.stageModifiedResourceForeground': t['syn-ember'],
    'gitDecoration.stageDeletedResourceForeground': t['syn-rose'],
    'gitDecoration.submoduleResourceForeground': t['ink-muted'],

    // Panel
    'panel.background': chrome,
    'panel.border': border,
    'panel.dropBorder': t['focus-ring'],
    'panelTitle.activeForeground': t.ink,
    'panelTitle.inactiveForeground': t['ink-muted'],
    'panelTitle.activeBorder': marker,
    'panelInput.border': inputBorder,
    'panelSection.border': border,
    'panelSectionHeader.background': t.ground,
    'panelSectionHeader.foreground': t.ink,
    'panelSectionHeader.border': soft,
    'panelStickyScroll.background': chrome,
    'panelStickyScroll.shadow': NONE,

    // Terminal
    'terminal.background': chrome,
    'terminal.foreground': t.ink,
    'terminal.border': border,
    'terminalCursor.foreground': cursor,
    'terminalCursor.background': chrome,
    'terminal.selectionBackground': lime(p.sel),
    'terminal.inactiveSelectionBackground': lime(p.sel / 2),
    'terminal.findMatchBackground': lime(p.find),
    'terminal.findMatchBorder': t.line,
    'terminal.findMatchHighlightBackground': lime(0.2),
    'terminal.tab.activeBorder': marker,
    'terminalCommandDecoration.defaultBackground': t.comment,
    'terminalCommandDecoration.successBackground': t['syn-teal'],
    'terminalCommandDecoration.errorBackground': t['syn-rose'],
    'terminal.ansiBlack': '#2A2C30',
    'terminal.ansiRed': t['syn-rose'],
    'terminal.ansiGreen': p.terminalGreen,
    'terminal.ansiYellow': t['syn-ember'],
    'terminal.ansiBlue': t['syn-teal'],
    'terminal.ansiMagenta': t['syn-rose'],
    'terminal.ansiCyan': t['syn-teal'],
    'terminal.ansiWhite': t['ink-muted'],
    'terminal.ansiBrightBlack': t.comment,
    'terminal.ansiBrightRed': bright('rose'),
    'terminal.ansiBrightGreen': p.brightAnsi === 'lighten' ? lighten(t.signal, 10) : t.signal,
    'terminal.ansiBrightYellow': bright('ember'),
    'terminal.ansiBrightBlue': bright('teal'),
    'terminal.ansiBrightMagenta': bright('rose'),
    'terminal.ansiBrightCyan': bright('teal'),
    'terminal.ansiBrightWhite': '#F4F3EE',

    // Status bar
    'statusBar.background': t.panel,
    'statusBar.foreground': t['on-panel'],
    'statusBar.border': border,
    'statusBar.focusBorder': t['on-panel'],
    'statusBar.noFolderBackground': t.panel,
    'statusBar.noFolderForeground': t['on-panel'],
    'statusBar.debuggingBackground': t['data-ember'],
    'statusBar.debuggingForeground': t['on-data'],
    'statusBar.debuggingBorder': border,
    'statusBarItem.hoverBackground': withAlpha(t['on-panel'], 0.12),
    'statusBarItem.activeBackground': withAlpha(t['on-panel'], 0.2),
    'statusBarItem.focusBorder': t['on-panel'],
    'statusBarItem.prominentBackground': withAlpha(t['on-panel'], 0.12),
    'statusBarItem.prominentForeground': t['on-panel'],
    'statusBarItem.prominentHoverBackground': withAlpha(t['on-panel'], 0.2),
    'statusBarItem.remoteBackground': t.signal,
    'statusBarItem.remoteForeground': t['on-signal'],
    'statusBarItem.remoteHoverBackground': lighten(t.signal, 8),
    'statusBarItem.remoteHoverForeground': t['on-signal'],
    'statusBarItem.errorBackground': t['data-rose'],
    'statusBarItem.errorForeground': t['on-data'],
    'statusBarItem.warningBackground': t['data-ember'],
    'statusBarItem.warningForeground': t['on-data'],
    'statusBarItem.offlineBackground': t['data-rose'],
    'statusBarItem.offlineForeground': t['on-data'],

    // Buttons
    'button.background': t.action,
    'button.foreground': t['on-action'],
    'button.hoverBackground': p.buttonHover,
    'button.border': t.line,
    'button.separator': withAlpha(t['on-action'], 0.4),
    'button.secondaryBackground': withAlpha(t['surface-raised'], 0.6),
    'button.secondaryForeground': t.ink,
    'button.secondaryHoverBackground': t['surface-raised'],
    'extensionButton.prominentBackground': t.action,
    'extensionButton.prominentForeground': t['on-action'],
    'extensionButton.prominentHoverBackground': p.buttonHover,
    'extensionBadge.remoteBackground': t.signal,
    'extensionBadge.remoteForeground': t['on-signal'],
    'extensionIcon.starForeground': t['syn-ember'],
    'extensionIcon.verifiedForeground': t['syn-teal'],

    // Inputs and form controls
    'input.background': t['surface-raised'],
    'input.foreground': t.ink,
    'input.border': inputBorder,
    'input.placeholderForeground': t.comment,
    'inputOption.activeBackground': lime(0.3),
    'inputOption.activeBorder': t['focus-ring'],
    'inputOption.activeForeground': t.ink,
    'inputOption.hoverBackground': soft,
    'inputValidation.errorBackground': t['surface-raised'],
    'inputValidation.errorForeground': t.ink,
    'inputValidation.errorBorder': t['syn-rose'],
    'inputValidation.warningBackground': t['surface-raised'],
    'inputValidation.warningForeground': t.ink,
    'inputValidation.warningBorder': t['syn-ember'],
    'inputValidation.infoBackground': t['surface-raised'],
    'inputValidation.infoForeground': t.ink,
    'inputValidation.infoBorder': t['syn-teal'],
    'dropdown.background': t['surface-raised'],
    'dropdown.listBackground': t['surface-raised'],
    'dropdown.foreground': t.ink,
    'dropdown.border': inputBorder,
    'checkbox.background': t['surface-raised'],
    'checkbox.foreground': t.ink,
    'checkbox.border': inputBorder,
    'checkbox.selectBackground': t['surface-raised'],
    'checkbox.selectBorder': t['focus-ring'],
    'radio.activeBackground': lime(0.3),
    'radio.activeForeground': t.ink,
    'radio.activeBorder': t['focus-ring'],
    'radio.inactiveBorder': inputBorder,
    'radio.inactiveHoverBackground': soft,
    'keybindingLabel.background': soft,
    'keybindingLabel.foreground': t.ink,
    'keybindingLabel.border': border,
    'keybindingLabel.bottomBorder': border,
    'searchEditor.findMatchBackground': lime(0.2),
    'searchEditor.textInputBorder': inputBorder,
    'search.resultsInfoForeground': t['ink-muted'],

    // Badges and progress
    'badge.background': t.ink,
    'badge.foreground': t.ground,
    'progressBar.background': t.signal,

    // Quick input (command palette)
    'quickInput.background': t['surface-raised'],
    'quickInput.foreground': t.ink,
    'quickInputTitle.background': t.surface,
    'quickInputList.focusBackground': suggestSelection,
    'quickInputList.focusForeground': t.ink,
    'quickInputList.focusIconForeground': t.ink,
    'pickerGroup.foreground': t['syn-teal'],
    'pickerGroup.border': border,

    // Notifications and banners
    'notifications.background': t['surface-raised'],
    'notifications.foreground': t.ink,
    'notifications.border': border,
    'notificationCenter.border': t.line,
    'notificationCenterHeader.background': t.surface,
    'notificationCenterHeader.foreground': t.ink,
    'notificationToast.border': t.line,
    'notificationLink.foreground': t['syn-teal'],
    'notificationsErrorIcon.foreground': t['syn-rose'],
    'notificationsWarningIcon.foreground': t['syn-ember'],
    'notificationsInfoIcon.foreground': t['syn-teal'],
    'banner.background': t.surface,
    'banner.foreground': t.ink,
    'banner.iconForeground': t['syn-teal'],

    // Settings editor
    'settings.headerForeground': t.ink,
    'settings.headerBorder': border,
    'settings.sashBorder': border,
    'settings.modifiedItemIndicator': t['syn-ember'],
    'settings.focusedRowBackground': soft,
    'settings.rowHoverBackground': soft,
    'settings.focusedRowBorder': t['focus-ring'],
    'settings.dropdownBackground': t['surface-raised'],
    'settings.dropdownBorder': inputBorder,
    'settings.checkboxBackground': t['surface-raised'],
    'settings.checkboxBorder': inputBorder,
    'settings.textInputBackground': t['surface-raised'],
    'settings.textInputBorder': inputBorder,
    'settings.numberInputBackground': t['surface-raised'],
    'settings.numberInputBorder': inputBorder,

    // Debug
    'debugToolBar.background': t['surface-raised'],
    'debugToolBar.border': t.line,
    'editor.stackFrameHighlightBackground': withAlpha(t['data-ember'], 0.18),
    'editor.focusedStackFrameHighlightBackground': withAlpha(t['data-teal'], 0.18),
    'debugIcon.breakpointForeground': t['syn-rose'],
    'debugIcon.breakpointDisabledForeground': t.comment,
    'debugIcon.breakpointUnverifiedForeground': t['ink-muted'],
    'debugIcon.breakpointCurrentStackframeForeground': t['syn-ember'],
    'debugIcon.breakpointStackframeForeground': t['ink-muted'],
    'debugIcon.startForeground': t['syn-teal'],
    'debugIcon.pauseForeground': t['syn-ember'],
    'debugIcon.stopForeground': t['syn-rose'],
    'debugIcon.disconnectForeground': t['syn-rose'],
    'debugIcon.restartForeground': t['syn-teal'],
    'debugIcon.stepOverForeground': t['syn-teal'],
    'debugIcon.stepIntoForeground': t['syn-teal'],
    'debugIcon.stepOutForeground': t['syn-teal'],
    'debugIcon.stepBackForeground': t['syn-teal'],
    'debugIcon.continueForeground': t['syn-teal'],
    'debugTokenExpression.name': t['syn-teal'],
    'debugTokenExpression.value': t.ink,
    'debugTokenExpression.string': t['syn-ember'],
    'debugTokenExpression.number': t['syn-ember'],
    'debugTokenExpression.boolean': t['syn-ember'],
    'debugTokenExpression.error': t['syn-rose'],
    'debugConsole.infoForeground': t['syn-teal'],
    'debugConsole.warningForeground': t['syn-ember'],
    'debugConsole.errorForeground': t['syn-rose'],
    'debugConsole.sourceForeground': t['ink-muted'],
    'debugConsoleInputIcon.foreground': t['ink-muted'],
    'debugView.stateLabelForeground': t.ink,
    'debugView.stateLabelBackground': soft,
    'debugView.valueChangedHighlight': withAlpha(t['data-ember'], 0.4),

    // Testing
    'testing.iconPassed': t['syn-teal'],
    'testing.iconFailed': t['syn-rose'],
    'testing.iconErrored': t['syn-rose'],
    'testing.iconQueued': t['syn-ember'],
    'testing.iconUnset': t.comment,
    'testing.iconSkipped': t.comment,
    'testing.runAction': t['syn-teal'],

    // Notebooks
    'notebook.cellBorderColor': border,
    'notebook.focusedCellBorder': t['focus-ring'],
    'notebook.focusedEditorBorder': t['focus-ring'],
    'notebook.selectedCellBorder': border,
    'notebook.cellEditorBackground': soft,
    'notebook.cellToolbarSeparator': border,
    'notebook.cellStatusBarItemHoverBackground': soft,
    'notebookStatusSuccessIcon.foreground': t['syn-teal'],
    'notebookStatusErrorIcon.foreground': t['syn-rose'],
    'notebookStatusRunningIcon.foreground': t['ink-muted'],

    // Welcome page
    'welcomePage.background': editor,
    'welcomePage.tileBackground': t['surface-raised'],
    'welcomePage.tileHoverBackground': t.surface,
    'welcomePage.tileBorder': border,
    'welcomePage.progress.foreground': t.signal,
    'walkThrough.embeddedEditorBackground': t.surface,

    // Symbol icons: same categories as the syntax colours
    ...symbolIcons(t),
  };
}

function symbolIcons(t) {
  const groups = {
    [t.ink]: ['class', 'interface', 'struct', 'enumerator', 'typeParameter', 'namespace', 'module', 'package'],
    [t['syn-teal']]: ['function', 'method', 'constructor', 'event'],
    [t['syn-rose']]: ['keyword', 'operator'],
    [t['syn-ember']]: ['string', 'number', 'boolean', 'constant', 'enumeratorMember', 'null'],
    [t['ink-muted']]: ['variable', 'field', 'property', 'key', 'text', 'unit', 'reference', 'file', 'folder', 'array', 'object', 'snippet', 'color'],
  };
  const out = {};
  for (const [color, names] of Object.entries(groups)) {
    for (const n of names) out[`symbolIcon.${n}Foreground`] = color;
  }
  return out;
}

// ---------------------------------------------------------------------------------------
// TextMate token colours
// ---------------------------------------------------------------------------------------

function tokenColors(p) {
  const { t } = p;
  const rule = (name, scope, foreground, fontStyle = '') => ({
    name,
    scope,
    settings: { ...(foreground ? { foreground } : {}), fontStyle },
  });
  const ink = t.ink, muted = t['ink-muted'], rose = t['syn-rose'], ember = t['syn-ember'], teal = t['syn-teal'];

  return [
    { settings: { foreground: ink, background: p.editor } },

    rule('Variables', [
      'variable', 'variable.other', 'support.variable',
      'entity.name.variable', 'meta.definition.variable',
    ], ink),

    rule('Function and method parameters (the only italic identifiers)', [
      'variable.parameter', 'entity.name.variable.parameter',
    ], ink, 'italic'),

    rule('Keywords, storage, control flow, modifiers', [
      'keyword', 'keyword.control', 'keyword.other', 'keyword.function', 'keyword.type',
      'storage', 'storage.type', 'storage.modifier', 'variable.language',
    ], rose),

    rule('Operators, punctuation, delimiters', [
      'keyword.operator', 'punctuation', 'meta.brace', 'meta.delimiter',
      'storage.type.function.arrow', 'meta.tag.sgml.doctype',
    ], muted),

    rule('Word operators read as keywords', [
      'keyword.operator.new', 'keyword.operator.expression', 'keyword.operator.wordlike',
      'keyword.operator.sizeof', 'keyword.operator.cast', 'keyword.operator.logical.python',
      'keyword.operator.logical.sql', 'keyword.operator.instanceof', 'keyword.operator.typeof',
      'keyword.operator.delete', 'keyword.operator.void',
    ], rose),

    rule('Interpolation delimiters', [
      'punctuation.definition.template-expression', 'punctuation.section.embedded',
      'punctuation.definition.interpolation',
    ], rose),

    rule('Functions and methods', [
      'entity.name.function', 'support.function', 'meta.function-call.generic',
      'entity.name.method', 'support.function.any-method',
    ], teal),

    rule('Strings, numbers, constants', [
      'string', 'constant', 'constant.numeric', 'constant.language', 'constant.character',
      'constant.other', 'support.constant.property-value', 'support.constant.font-name',
      'support.constant.color', 'variable.other.enummember', 'punctuation.definition.string',
    ], ember),

    rule('Escapes, placeholders and regular expressions', [
      'constant.character.escape', 'constant.other.placeholder', 'constant.character.format.placeholder',
      'string.regexp', 'keyword.control.anchor.regexp', 'keyword.operator.quantifier.regexp',
      'keyword.operator.or.regexp', 'keyword.operator.negation.regexp', 'keyword.other.back-reference.regexp',
      'punctuation.definition.group.regexp', 'punctuation.definition.group.assertion.regexp',
      'punctuation.definition.group.no-capture.regexp', 'punctuation.definition.character-class.regexp',
      'meta.assertion.look-ahead.regexp', 'meta.assertion.negative-look-ahead.regexp',
      'constant.other.character-class.regexp', 'constant.other.character-class.range.regexp',
      'constant.other.character-class.set.regexp', 'constant.character.character-class.regexp',
      'constant.character.numeric.regexp', 'constant.character.control.regexp',
    ], ember, 'bold'),

    rule('Types, classes, interfaces, namespaces', [
      'entity.name.type', 'entity.name.class', 'entity.name.interface', 'entity.name.struct',
      'entity.name.enum', 'entity.name.namespace', 'entity.name.scope-resolution',
      'entity.other.inherited-class', 'support.type', 'support.class',
      'storage.type.numeric.go', 'storage.type.string.go', 'storage.type.boolean.go',
      'storage.type.byte.go', 'storage.type.error.go', 'storage.type.rune.go',
      'storage.type.uintptr.go', 'entity.name.package.go', 'entity.name.function.sql',
    ], t['syn-lime'], 'bold'),

    rule('YAML anchors and aliases', [
      'variable.other.anchor.yaml', 'variable.other.alias.yaml', 'entity.name.type.anchor.yaml',
    ], ink, 'italic'),

    rule('Properties, fields, object keys', [
      'variable.other.property', 'variable.other.object.property', 'variable.object.property',
      'variable.other.member',
      'variable.other.constant.property', 'support.variable.property', 'meta.object-literal.key',
      'support.type.property-name', 'support.type.vendored.property-name', 'entity.name.tag.yaml',
      'entity.name.variable.field', 'entity.name.variable.property',
    ], t['syn-violet']),

    rule('SQL table and database names', [
      'constant.other.table-name.sql', 'constant.other.database-name.sql',
    ], ink),

    rule('Attributes, decorators, annotations', [
      'meta.attribute', 'meta.decorator', 'punctuation.decorator', 'entity.name.function.decorator',
      'meta.decorator entity.name.function', 'storage.type.annotation',
      'punctuation.definition.annotation', 'meta.annotation entity.name',
    ], teal, 'italic'),

    rule('Comments', ['comment', 'punctuation.definition.comment'], t.comment, 'italic'),

    rule('Doc-comment tags', [
      'storage.type.class.jsdoc', 'keyword.other.documentation', 'punctuation.definition.block.tag.jsdoc',
      'storage.type.class.doxygen', 'keyword.other.phpdoc',
      'comment.block.documentation entity.name.tag', 'comment.block.documentation keyword',
    ], rose, 'italic'),

    rule('Doc-comment names', [
      'comment.block.documentation variable', 'comment.block.documentation entity.name.type',
      'comment.block.documentation entity.other.attribute-name',
      'comment.block.documentation punctuation', 'comment.block.documentation string',
      'comment.block.documentation punctuation.definition.string',
      'comment.block.documentation string.quoted.double',
    ], t.comment, 'italic'),

    rule('Tags', ['entity.name.tag'], rose),
    rule('Tag attributes', ['entity.other.attribute-name'], teal),

    rule('Embedded code resets to default', [
      'meta.embedded', 'source.groovy.embedded',
      'markup.fenced_code.block.markdown meta.embedded', 'markup.fenced_code.block.markdown source',
    ], ink),

    rule('Markdown headings', [
      'markup.heading', 'entity.name.section.markdown', 'markup.heading.setext',
    ], ink, 'bold'),
    rule('Markdown heading marks', ['punctuation.definition.heading.markdown'], muted, 'bold'),
    rule('Markdown bold', ['markup.bold'], ink, 'bold'),
    rule('Markdown italic', ['markup.italic'], ink, 'italic'),
    rule('Markdown bold italic', ['markup.bold markup.italic', 'markup.italic markup.bold'], ink, 'bold italic'),
    rule('Markdown strikethrough', ['markup.strikethrough'], muted, 'strikethrough'),
    rule('Markdown code', [
      'markup.inline.raw', 'markup.inline.raw.string.markdown', 'markup.fenced_code.block.markdown',
      'markup.raw.block.markdown',
    ], ember),
    rule('Markdown code fences and language', [
      'punctuation.definition.markdown', 'fenced_code.block.language',
      'punctuation.definition.raw.markdown',
    ], muted),
    rule('Markdown link text', [
      'markup.link', 'string.other.link.title.markdown', 'string.other.link.description.markdown',
      'string.other.link.description.title.markdown',
    ], teal),
    rule('Markdown link URL', ['markup.underline.link'], teal, 'underline'),
    rule('Markdown quotes', ['markup.quote'], muted, 'italic'),
    rule('Markdown list and separators', [
      'punctuation.definition.list.begin.markdown', 'beginning.punctuation.definition.list.markdown',
      'meta.separator.markdown',
    ], muted),

    rule('Inserted', ['markup.inserted'], t['syn-lime']),
    rule('Deleted', ['markup.deleted'], rose),
    rule('Changed', ['markup.changed'], ember),
    rule('Diff headers', ['meta.diff.header', 'meta.diff.range', 'meta.diff.index'], muted),

    rule('Invalid', ['invalid', 'invalid.illegal', 'invalid.deprecated'], rose, 'underline'),

    // JSON gets its own colours (see `json` in src/tokens.json). The `.json` suffix makes
    // these more specific than the general rules above, and also covers JSONC.
    rule('JSON keys', [
      'support.type.property-name.json', 'punctuation.support.type.property-name.begin.json',
      'punctuation.support.type.property-name.end.json',
    ], p.json.key),
    rule('JSON string values', [
      'string.quoted.double.json', 'punctuation.definition.string.begin.json',
      'punctuation.definition.string.end.json',
    ], p.json.string),
    rule('JSON escapes', ['constant.character.escape.json'], p.json.string, 'bold'),
    rule('JSON numbers, booleans, null', ['constant.numeric.json', 'constant.language.json'], p.json.literal),
  ];
}

// ---------------------------------------------------------------------------------------
// Semantic token colours
// ---------------------------------------------------------------------------------------

function semanticTokenColors(p) {
  const { t } = p;
  const ink = t.ink, muted = t['ink-muted'], rose = t['syn-rose'], ember = t['syn-ember'], teal = t['syn-teal'];
  const bold = { foreground: t['syn-lime'], fontStyle: 'bold' }; // types
  return {
    // Standard token types
    class: bold,
    interface: bold,
    struct: bold,
    enum: bold,
    type: bold,
    typeParameter: bold,
    namespace: bold,
    function: teal,
    method: teal,
    macro: teal,
    decorator: { foreground: teal, fontStyle: 'italic' },
    keyword: rose,
    modifier: rose,
    operator: muted,
    string: ember,
    number: ember,
    regexp: { foreground: ember, fontStyle: 'bold' },
    enumMember: ember,
    variable: ink,
    parameter: { foreground: ink, fontStyle: 'italic' },
    property: t['syn-violet'],
    event: ink,
    label: ink,
    comment: { foreground: t.comment, fontStyle: 'italic' },
    '*.deprecated': { strikethrough: true },

    // C# (Roslyn / C# Dev Kit) custom token types
    recordClass: bold,
    recordStruct: bold,
    delegate: bold,
    extensionMethod: teal,
    controlKeyword: rose,
    preprocessorKeyword: rose,
    field: t['syn-violet'],
    local: ink,
    constant: ember,
    stringVerbatim: ember,
    stringEscapeCharacter: { foreground: ember, fontStyle: 'bold' },
    excludedCode: { foreground: t.comment, fontStyle: 'italic' },
    xmlDocCommentName: { foreground: rose, fontStyle: 'italic' },
    xmlDocCommentText: { foreground: t.comment, fontStyle: 'italic' },
    xmlDocCommentDelimiter: { foreground: t.comment, fontStyle: 'italic' },
    xmlDocCommentAttributeName: { foreground: t.comment, fontStyle: 'italic' },
    xmlDocCommentAttributeQuotes: { foreground: t.comment, fontStyle: 'italic' },
    xmlDocCommentAttributeValue: { foreground: t.comment, fontStyle: 'italic' },
  };
}

// ---------------------------------------------------------------------------------------

export function buildTheme(theme) {
  const p = palette(theme);
  return {
    $schema: 'vscode://schemas/color-theme',
    name: theme.name,
    type: theme.type,
    semanticHighlighting: true,
    colors: workbench(p),
    tokenColors: tokenColors(p),
    semanticTokenColors: semanticTokenColors(p),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(join(ROOT, 'themes'), { recursive: true });
  for (const theme of Object.values(SOURCE.themes)) {
    const out = join(ROOT, 'themes', theme.file);
    writeFileSync(out, JSON.stringify(buildTheme(theme), null, 2) + '\n');
    console.log(`wrote themes/${theme.file}`);
  }
}

export { SOURCE };
