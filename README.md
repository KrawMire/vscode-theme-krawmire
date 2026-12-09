# KrawMire Theme

**Calm systems, clear boundaries.** A neo-brutalist theme for VS Code with one accent, in two variants: **KrawMire Carbon** (dark) and **KrawMire Bone** (light).

![KrawMire Carbon and KrawMire Bone](images/theme-preview.png)

## Install

1. Open the Extensions view (`Ctrl+Shift+X` / `⌘⇧X`) and search for **KrawMire Theme**.
2. Click **Install**.
3. Open the Command Palette (`Ctrl+Shift+P` / `⌘⇧P`), run **Preferences: Color Theme** and pick **KrawMire Carbon** or **KrawMire Bone**.

Or from the command line:

```sh
code --install-extension krawmire.krawmire-theme
```

To switch between the variants with your OS appearance, add this to `settings.json`:

```json
"window.autoDetectColorScheme": true,
"workbench.preferredDarkColorTheme": "KrawMire Carbon",
"workbench.preferredLightColorTheme": "KrawMire Bone"
```

## Design

- **One accent.** Lime means "you are here": the cursor, the selection, the active tab, focus and the primary button. In code, a darker or lighter step of lime marks types, and nothing else.
- **Every colour has one job.** Rose, ember and teal carry meaning (syntax categories, diagnostics, git state) and are never decoration.
- **Lines, not shadows.** Parts of the workbench are separated by borders. Nothing is rounded or blurred.
- **Readable everywhere.** Every text colour is at least 4.5:1 against each background it appears on, including the current line and hover widgets.

## Syntax

| What                                          | Colour     | Style   |
| --------------------------------------------- | ---------- | ------- |
| Text, local variables                         | ink        | regular |
| Function and method parameters                | ink        | italic  |
| Properties, fields, object keys               | syn-violet | regular |
| Types, classes, interfaces, enums, namespaces | syn-lime   | bold    |
| Keywords, storage, modifiers                  | syn-rose   | regular |
| Functions and methods                         | syn-teal   | regular |
| Strings, numbers, constants, `null`           | syn-ember  | regular |
| Escapes, regular expressions                  | syn-ember  | bold    |
| Decorators, annotations                       | syn-teal   | italic  |
| Operators, punctuation                        | ink-muted  | regular |
| Comments                                      | comment    | italic  |
| Doc-comment tags                              | syn-rose   | italic  |

Types are the one place lime appears in syntax, so a variable and its type never share a colour. Semantic highlighting is on and follows the same table.

### Language notes

- **C#**: the C# grammar gives attributes such as `[HttpGet]` no scope of their own, and Roslyn reports them as classes, so they show as bold lime types instead of teal italic. Built-in types like `int` and `string` are keywords in C# and show in rose.
- **Go**: struct field declarations are violet, and struct tags are raw strings, so they're ember. Predeclared types (`string`, `error`, `float64`) are bold lime like any other type. In `s.orders`, the grammar can't tell a field from a variable, so selector fields stay ink unless you turn on `"gopls": { "ui.semanticTokens": true }`.
- **YAML**: keys are violet and values are ember, so a long Helm values file reads as key/value pairs. Anchors and aliases are ink italic.
- **SQL**: upper-case keywords are rose. Table names in `CREATE` are bold lime. Aggregate functions are teal.
- **JSON**: on Carbon, keys are violet, strings are cyan `#88D1CF`, and numbers, booleans and `null` are rose. On Bone, keys are ink and values are ember.

## Recommended font

The theme doesn't set fonts. It is designed with [JetBrains Mono](https://www.jetbrains.com/lp/mono/):

```json
"editor.fontFamily": "'JetBrains Mono', ui-monospace, Menlo, monospace",
"editor.fontLigatures": true,
"editor.fontSize": 14,
"editor.lineHeight": 1.55,
"terminal.integrated.fontFamily": "'JetBrains Mono'"
```

## Palette

| Token          | Bone        | Carbon      | Job                                                                    |
| -------------- | ----------- | ----------- | ---------------------------------------------------------------------- |
| ground         | `#E6E4DC`   | `#2A2C30`   | Page ground. Editor on Carbon, side bar and panels on Bone             |
| surface        | `#F4F3EE`   | `#34363B`   | One step off the ground. Editor on Bone, side bar and panels on Carbon |
| surface-raised | `#FFFFFF`   | `#3A3C42`   | Widgets, inputs, menus                                                 |
| ink            | `#2A2C30`   | `#F4F3EE`   | Text, variables                                                        |
| ink-muted      | `#4A4C52`   | `#B9B8B0`   | Operators, punctuation, secondary text                                 |
| line           | `#2A2C30`   | `#E6E4DC`   | Outline of widgets, find match border                                  |
| line-soft      | `#2A2C301A` | `#F4F3EE14` | Current line, indent guides, list hover                                |
| panel          | `#2A2C30`   | `#3A3C42`   | Status bar                                                             |
| signal         | `#C9E66B`   | `#C9E66B`   | The accent                                                             |
| data-rose      | `#EE6A9E`   | `#EE6A9E`   | Error and deleted fills                                                |
| data-ember     | `#EE8A4E`   | `#EE8A4E`   | Warning and debugging fills                                            |
| data-teal      | `#6FD3D0`   | `#6FD3D0`   | Diff insert fills                                                      |

The data colours are designed as fills with dark text on top, so they don't work as text on paper. Syntax uses darker or lighter steps of the same hues:

| Derived    | Bone      | Carbon    | Used for                                       |
| ---------- | --------- | --------- | ---------------------------------------------- |
| syn-rose   | `#BB1557` | `#F183AE` | Keywords, storage, tags, doc tags, errors      |
| syn-ember  | `#A0460F` | `#EF8F55` | Strings, numbers, constants, warnings          |
| syn-teal   | `#1E6260` | `#6FD3D0` | Functions, decorators, attributes, links, info |
| syn-lime   | `#546912` | `#C9E66B` | Types (bold), git "added"                      |
| syn-violet | `#7F3ABF` | `#C09DE1` | Properties, fields, object keys                |
| comment    | `#616266` | `#A6A69F` | Comments, line numbers, placeholders           |

## Contrast

Every text colour is at least 4.5:1 (WCAG AA) against each background it appears on. The current line is `line-soft` composited over the editor. On Carbon, the find-match highlight is lime at 35% with a full-strength line border, so text on a match stays at 5.0:1.

<details>
<summary>Contrast ratios for KrawMire Carbon</summary>

| Token                      | editor `#2A2C30` | current line `#3A3C3F` | side bar `#34363B` | widget `#3A3C42` |
| -------------------------- | ---------------: | ---------------------: | -----------------: | ---------------: |
| ink `#F4F3EE`              |            12.59 |                   9.96 |              10.88 |             9.92 |
| ink-muted `#B9B8B0`        |             7.02 |                   5.56 |               6.07 |             5.54 |
| syn-rose `#F183AE`         |             5.73 |                   4.53 |               4.95 |             4.51 |
| syn-teal `#6FD3D0`         |             7.93 |                   6.27 |               6.85 |             6.25 |
| syn-ember `#EF8F55`        |             5.81 |                   4.60 |               5.03 |             4.58 |
| syn-lime (types) `#C9E66B` |            10.00 |                   7.91 |               8.64 |             7.88 |
| comment `#A6A69F`          |             5.71 |                   4.52 |               4.94 |             4.50 |
| syn-violet `#C09DE1`       |             6.10 |                   4.82 |               5.27 |             4.80 |

</details>

<details>
<summary>Contrast ratios for KrawMire Bone</summary>

| Token                      | editor `#F4F3EE` | current line `#DFDFDB` | side bar `#E6E4DC` | widget `#FFFFFF` |
| -------------------------- | ---------------: | ---------------------: | -----------------: | ---------------: |
| ink `#2A2C30`              |            12.59 |                  10.47 |              10.99 |            13.99 |
| ink-muted `#4A4C52`        |             7.73 |                   6.42 |               6.74 |             8.58 |
| syn-rose `#BB1557`         |             5.63 |                   4.68 |               4.91 |             6.25 |
| syn-teal `#1E6260`         |             6.36 |                   5.29 |               5.55 |             7.07 |
| syn-ember `#A0460F`        |             5.60 |                   4.65 |               4.88 |             6.22 |
| syn-lime (types) `#546912` |             5.55 |                   4.61 |               4.84 |             6.16 |
| comment `#616266`          |             5.48 |                   4.56 |               4.79 |             6.09 |
| syn-violet `#7F3ABF`       |             5.80 |                   4.82 |               5.06 |             6.44 |

</details>

## Feedback

Found a colour that's hard to read, or a language that looks off? [Open an issue](https://github.com/KrawMire/vscode-theme-krawmire/issues), ideally with a screenshot and the file type.

## Development

Both theme files are generated from `src/tokens.json`. Don't edit `themes/*.json` by hand.

```sh
npm run build    # src/tokens.json -> themes/*.json
npm run check    # contrast, where lime is allowed, no colours outside the token set
npm run package  # builds a .vsix with @vscode/vsce
```

`src/tokens.json` holds the design tokens, the derived editor colours and a small `roles` block that picks between tokens per variant (for example, the cursor is lime on Carbon and ink on Bone). `scripts/build.mjs` maps them onto the workbench and syntax with the same mapping for both variants. No dependencies beyond Node 18+.

To try changes, open this folder in VS Code and press `F5`. The Extension Development Host opens the `samples/` folder with code in several languages.

## License

[MIT](LICENSE)
