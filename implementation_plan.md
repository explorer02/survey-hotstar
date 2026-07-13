# Survey UI Implementation Plan

<!-- autofill:from-fetch -->

> Copy this file to `./implementation_plan.md` in the project root. Fill every section before writing React code.
>
> **Auto-fill after INPUT 2:** `npx cfm-sdk fill-implementation-plan --from-fetch` patches §0, §3b–§3e from live fetch (non-blocking).
>
> Pipeline: [`agent-operating-contract.md`](../00-integration/agent-operating-contract.md) → [`agent-execution-flow.md`](../00-integration/agent-execution-flow.md)  
> Wiring hub: [`build-contract.md`](../00-integration/build-contract.md) · Mockup rules: [`mockup-ui-extraction.md`](../00-integration/mockup-ui-extraction.md)

## 0. Project Context

- **Framework:** [ ] Next.js App Router  [x] Vite  [ ] CRA  [ ] Existing app
- **Package import name:** @explorer02/cfm-survey-sdk
- **instanceId:** env var at INPUT 2 — `VITE_CFM_INSTANCE_ID` (Vite) or `NEXT_PUBLIC_CFM_INSTANCE_ID` (Next.js); see `instance-id-quick-wire.md`
- **Branding source:** (client prompt / mockup — **UI only**; mockup styling in `survey-ui-config.json` when image provided — see [`mockup-to-config-guide.md`](../00-integration/mockup-to-config-guide.md))
- **Chrome in mockup:** [ ] Header  [ ] Footer  [ ] Progress  [ ] Language selector (intro/content)
- **Layout seed:** Set `global.layout.showHeader/showFooter/showProgressBar/showLanguageSwitcher` to `true` only for checked items above; copy chrome templates either way
- **Logo file provided:** [ ] yes → `public/{file}` + `global.logo.fileName`  [ ] no → copy `logo-placeholder.svg`, style `--cfm-header-logo-box-bg` from mockup

## 1. Data Fetching & State

- [ ] `useSurveySDK` options: instanceId, language, placeholders, `partialSave` (`resolveSavePartialResponse()`), debug
- [ ] `surveyOptions` wrapped in `useMemo` (stable refs for placeholders / customFieldValues)
- [ ] `customFieldValues` map when survey logic references `CUSTOM_FIELD` entities (see `custom-field-logic-and-navigation.md`)
- [ ] Draft `survey-ui-config.json` includes `partialSave.enabled` (default `false`) — client can change in wizard Tokens step
- [ ] Monorepo: `packages/sdk` built (`npm run build`) before client dev
- [ ] `SurveyPage` phase router: loading / error / empty / intro / paused / end / terminal / content (`special-pages-wiring.md`)
- [ ] Intro Start in `IntroPage` — `onAction({ type: 'START' })`, not in content nav
- [ ] **CTA wiring (all phases):** Start button on intro · `state.navCta` Back/Next on content · `SpecialPageCtaSection` on intro/end/paused — see [`cta-handling.md`](../00-integration/cta-handling.md)
- [ ] `surveyQueryResults.isLoading`, `.error`, `.data` handling
- [ ] `submitSurveyResults.isLoading`, `.error`, `.data` handling
- [ ] Answers read from `state.answers` (`SurveyAnswers`); changes via `payload.answerValue`

## 2. Pagination, Actions & Flow

- [ ] `onAction` START / NEXT / PREVIOUS / SUBMIT wiring
- [ ] `onAction(SCROLL)` once on first scroll (mark as started)
- [ ] `onAction(RECORD_QUESTION_VIEW)` via IntersectionObserver on question wrappers
- [ ] `SurveyStickyChrome` (sticky Header + ProgressBar) on content phase — see `19-survey-sticky-chrome.md`
- [ ] `ProgressBar` bound to `state.progressPercentage` (path-scoped — see `00-integration/progress.md`)
- [ ] Back via `state.canGoBack`; primary label via `state.primaryButtonType`
- [ ] Read `00-integration/skip-logic-and-navigation.md` for skip/Back behavior
- [ ] Read `00-integration/client-integration-guide.md` for full wiring map

## 1b. Lifecycle & Analytics

- [ ] `onAction(SCROLL)` once on first scroll (see `survey-lifecycle-analytics.md`)
- [ ] First `CHANGE` auto mark-as-started (SDK — no extra client call)
- [ ] `onAction(RECORD_QUESTION_VIEW)` via IntersectionObserver on `#question-{id}` wrappers
- [ ] Effect re-runs when `currentQuestions` changes (multi-page / display logic)
- [ ] Partial save: `partialSave.enabled` in config → `savePartialResponse` via `resolveSavePartialResponse()` + monitor `partialSaveResults` if enabled (see `partial-save-and-recovery.md`)
- [ ] Placeholders: stable `SURVEY_PLACEHOLDERS` ref + `useMemo` on hook options (see `placeholders-and-tokens.md`)

## 3. Question Dispatching (`Question.tsx`)

Exhaustive switch — check each (**11** `QUESTION_TYPE` literals):

- [ ] `NPS_SCALE` → `RatingScale`
- [ ] `MCQ` → inline MCQ
- [ ] `TEXTFIELD` → inline textarea/input
- [ ] `CFM_MATRIX` → `LikertMatrixScale`
- [ ] `CSAT_MATRIX`, `RATING_MATRIX` → `CsatMatrixScale`
- [ ] `SLIDER_MATRIX` → `SliderMatrixScale`
- [ ] `FILE_UPLOAD` → `FileUploadScale`
- [ ] `TEXT_AND_MEDIA` → inline media (no scale)
- [ ] `HEATMAP` → `HeatmapScale`
- [ ] `RANK_ORDER` → `RankOrderScale` via `onAction` (`RANK_ORDER_SET_RANK` / `RANK_ORDER_REORDER`)
- [ ] Render `question.questionText`, `question.options`, `question.statementRows`, `question.scaleColumns` from `state.currentQuestions` as-is (hook resolves placeholders + answer-logic filtering)
- [ ] Pass `onAction` prop for rank mutations; `onSelect` → `onAction({ type: 'CHANGE', … })` for other types
- [ ] `customFieldValues` in `useSurveySDK` options only — not a Question prop
- [ ] `dangerouslySetInnerHTML` for `question.questionText` / `questionDescription`
- [ ] `validationError` banner per question
- [ ] `id={question.id}` on every question wrapper
- [ ] Copied from `survey-ui/bundle/Question.tsx` — no stub/default fallback branches

## 3a. Value Derivation (client-side)

Read `02-reference/value-derivation.md`:

- [ ] Import `matrixColumnStoredValue` from `@/lib/surveyUi/scaleValues` (local lib — not SDK export)
- [ ] Matrix keys = `statementRows[].id`; values = column **`id`** or `null`
- [ ] NPS: derive numeric value from `optionLabel` or index
- [ ] MCQ: store `option.id`

## 3b. Required Component Files (from fetched survey)

Fill from `00-integration/component-checklist.md`:

| Component file | Required if survey contains | Created? |
|----------------|----------------------------|----------|

| `IntroPage.tsx` | intro page | |
| `EndPage.tsx` | end pages | |
| `PausedPage.tsx` | paused flag | |
| `RatingScale.tsx` | NPS_SCALE | |
| `SliderMatrixScale.tsx` | SLIDER_MATRIX **blocking** | |
| `CustomSliderTrack.tsx` | SLIDER_MATRIX or matrix graphics | |
| `lib/surveyUi/scaleValues.ts + getAccentColor.ts` | NPS/matrix colors | |

## 3c. Matrix variant inventory (from fetched survey)

Read `00-integration/canonical-survey-fixtures.md`. For each matrix question note:

| questionId | type | displayStyle | statementLayout | transposeTable | selectionMode | Labels visible? |
|------------|------|--------------|-----------------|----------------|---------------|---------------|

| 3b8636ca-7578-4529-a527-e92cef7c0934 | SLIDER_MATRIX | — | — | — | — | |

## 3d. Custom field inventory (mandatory when `_c_…` ids found)

After fetch, scan `skipLogics`, `displayLogic`, `answerLogic`, `endPages`, **and** question copy (`questionText`, `questionRichText`, display variants) for `_c_…` ids / `{{_c_…}}` tokens.  
**Do not** infer ids from mockup — see [`placeholders-and-custom-fields-wiring.md`](../00-integration/placeholders-and-custom-fields-wiring.md).

| `_c_` id | fieldType | used in (skip/display/answer/end/copy token) | logic field (e.g. CASE_SENSITIVE_TEXT) | CRM value | populated in `lib/customFieldValues.ts`? |
|----------|-----------|----------------------------------------------|----------------------------------------|-----------|---------------------------------------------|

| (no _c_ ids in fetch) | | | | | |

## 3d-b. Placeholder inventory (from fetched question text)

Scan fetched survey for `{{TOKEN}}`, `{{SURVEY_QUESTION-:-id}}`, and `{{_c_…}}` — **not** from mockup. See [`placeholders-and-custom-fields-wiring.md`](../00-integration/placeholders-and-custom-fields-wiring.md).

| Token in fetch | Key in map | Example value | Question ids |
|----------------|------------|---------------|--------------|

| (no {{TOKEN}} in fetch) | | | |

## 3e. Logic inventory (from fetched survey)

Scan `survey.pages` for logic flags. Fill after fetch — **not** from mockup:

| questionId | skipLogics | displayLogic | answerLogic (options/rows/cols) | customField refs (`_c_…`) |
|------------|------------|--------------|----------------------------------|---------------------------|

| (no logic flags in fetch) | | | | |

## 3f. Per-Type SDK Integration (from fetched survey)

Fill from `00-integration/question-type-sdk-matrix.md`:

| questionId | type | answer shape | render-ready fields | customField refs | component files |
|------------|------|--------------|---------------------|------------------|-----------------|
| | | | | | |

## 4. Component Architecture Checklist

| Component | In survey? | Blueprint doc |
|-----------|------------|---------------|
| IntroPage / EndPage / PausedPage | | `14` / `15` / `16` |
| RatingScale | | `03-rating-scale.md` |
| CsatMatrixScale | | `05-csat-matrix-scale.md` |
| LikertMatrixScale | | `06-likert-matrix-scale.md` |
| SliderMatrixScale | | `07-slider-matrix-scale.md` |
| FileUploadScale | | `08-file-upload-scale.md` |
| Header / Footer / SurveyStickyChrome / LanguageSelector | | `10`–`12`, `19` |

## 3e. Interaction dependencies (from survey inventory)

| Package | Install when |
|---------|--------------|
| `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | Survey contains `RANK_ORDER` |
| `react-icons` | Always (shared setup) + CSAT emoji/star matrix |

After `fill-implementation-plan --from-fetch`, the CLI prints one combined `npm install` line for missing survey-type packages.

Run bash survey-ui/copy-survey-ui.sh — see component-checklist.md`.

## 4b. Per-Question Config & UI Coverage

Inventory required config fields per type:

| type | must inventory |
|------|----------------|
| MCQ | `selectionMode`, `minSelections`, `maxSelections`, `defaultOptionIds`, `shuffleOptions`, answer-logic on options |
| RANK_ORDER | `interactionMode`, `optionDisplay`, `requireRankAll`, `shuffleOptions` |
| CFM/CSAT/RATING | `gridLayout`, `displayStyle`, `selectionMode`, `hasNotApplicableOption`, `statementLayout` |
| SLIDER_MATRIX | `enableInputBox`, `hasNotApplicableOption`, `sliderStyle`, `statementRows`, `ticks` |
| FILE_UPLOAD | `maxFileCount`, `fileSizeLimit`, `fileSizeLimitType`, upload API configured? |
| HEATMAP | `maxClicksAllowed`, image URL |

| questionId | type | configs detected | uiSpec read | component files | branches implemented |
|------------|------|------------------|-------------|-----------------|---------------------|
| | | | | | |

## 5. Theme, Brand & Logo

- [ ] Logo: always `<img data-cfm-logo src={getLogoSrc()} />` — placeholder `./logo-placeholder.svg` when no file; style slot via `--cfm-header-logo-box-bg` — see `wizard-preview-build-guide.md`; no external URLs
- [ ] Primary / hover colors from client prompt
- [ ] `src/styles/survey-theme.css` with `--cfm-*` CSS variables (full template set)
- [ ] **Wizard preview contract:** `var(--cfm-*)` in chrome/scales + `data-cfm-*` on editable text/logo — see `00-integration/wizard-preview-build-guide.md`
- [ ] **Wizard per-type styling:** `selectionStyles.ts`, `labelStyles.ts`, per-type tokens — see `00-integration/wizard-question-type-styling.md`
- [ ] **Wizard `surveyTypes`:** all 11 literals in seed (mockup may show NPS only — wizard still customizes all types)
- [ ] `previewBridge.ts` wired for wizard live preview (see `ui-customization-wizard.md`)
- [ ] **Wizard export (INPUT 3 = yes):** see [`phase-5-6-build-gate.md`](../00-integration/phase-5-6-build-gate.md) §4
- [ ] If `survey-ui-config.json` exists: apply per `apply-ui-config.md` (Phase 5 draft or Phase 6c final)

## 5a. Component presentation pass (Phase 5b — Tier 2, allowlist gap only)

See [`component-presentation-pass.md`](../00-integration/component-presentation-pass.md). **Skip** when all mockup/prompt styling maps to `survey-ui-config.json` allowlist paths.

| Component file | Mockup/prompt gap (no config path) | Tier | Immutable layers OK? |
|----------------|-----------------------------------|------|----------------------|
| `SurveyPage.tsx` | framer-motion phase/page transitions, question stagger, ghost/gradient nav buttons, SpaceScene mount, orbit loader | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `IntroPage.tsx` | Hero entrance stagger, motion Start button, eyebrow badge, SpaceScene | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `EndPage.tsx` | Mission-complete redesign: orbit-ring emblem, transmission chip, gradient title, confetti on mount; page.title label and email-capture CTA intentionally not rendered (client request) | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `PausedPage.tsx` | SpaceScene + glass card class | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `Question.tsx` | Custom presentation shell: number chip, custom MCQ orb options, custom textarea + counter, SpaceNpsScale for NPS; dispatcher switch, answer shapes, onAction wiring unchanged | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `SpaceNpsScale.tsx` (new) | Custom NPS cell row; reuses scaleValues helpers + onSelect(value) contract | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `Header.tsx` | Slim glass mission bar: wordmark + status chip; data-cfm-logo/company hooks kept (logo hidden) | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `ProgressBar.tsx` | Gradient comet progress + % readout; track/fill stay on config tokens | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `SurveyStickyChrome.tsx` | Transparent slim chrome wrapper | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `SliderMatrixScale.tsx` | Added `cfm-matrix-row` className (CSS hook only; bundle hardcodes #fff row bg inline); hide row label column for single-statement sliders | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `LanguageSelector.tsx` | Themed dark-glass dropdown (globe pill + menu, click-outside/Esc); data contract unchanged — onChange(code)→SurveyPage state→hook `language` option→SDK client re-map. `layout.showLanguageSwitcher` enabled in config | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `Header.tsx` / `SurveyStickyChrome.tsx` | Thread `languages`/`selectedLanguage`/`onLanguageChange`; render switcher in header mission bar (content phase), status chip fallback for single-language | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `IntroPage.tsx` | Language switcher placed top-right (absolute) so language can be set before Start | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `SpaceScene.tsx` (new) | Canvas scene: stardust, ringed planet + orbiting satellite, horizon planet, shooting stars; time-based, reduced-motion static frame, willReadFrequently for capture-safe raster | 2 | [x] config vars [x] SDK [x] data [x] logic |
| `src/lib/spaceCelebration.ts` (new) | Confetti fireworks module (main-thread canvas, reduced-motion aware) | 2 | [x] config vars [x] SDK [x] data [x] logic |

- [x] `src/styles/component-overrides.css` created only if needed (imported after `survey-theme.css` in globals) — starfield, glass cards, glows, progress shimmer, unselected-control repaint via `:has()`, matrix row + tick badge fixes, reduced-motion support
- [x] No component-only keys added to `survey-ui-config.json`
- [x] No hand-edit `survey-theme.css` for Tier 2 rules (only the v0.7.8 `#e20074` fallback re-patch after each regen — SDK template bug, see AGENTS notes)

## 5b. Wizard handoff (Phase 6b–6c — when client uses wizard)

See `wizard-config-handoff.md`.

- [ ] `npx cfm-sdk customize` ran (default) and exited 0 — client saved on same machine
- [ ] OR `customize-ui` + EC2 link if client on remote device
- [ ] `survey-ui-config.json` written (or `.final.json` + `.diff.md` for EC2)
- [ ] Applied per `apply-ui-config.md`
- [ ] Verify + build re-run after apply

## 6. Submit & Thank You

- [ ] `onAction({ type: 'NEXT' })` when `primaryButtonType === 'submit'`
- [ ] End UI when `state.phase.kind === 'end'` with `EndPage`

## 7. Pre-Build Verification

- [ ] No imports from `.../src/` internal paths
- [ ] All mutations via `onAction`
- [ ] Stable `customFieldValues` ref; passed to hook options only (via `buildSurveySdkOptions`)
- [ ] `npx cfm-sdk verify-build` passes
- [ ] `grep -r "not yet implemented"` → zero matches

## 8. AWS Deploy Readiness (fill if client prompt mentions AWS / CloudFront / S3 / EC2 / Sprinklr, or wizard deploy.target is aws)

- [ ] Next.js `output: "export"` + `assetPrefix: "./"` configured (see `setup.md#nextjs-aws-static-export`)
- [ ] `images.unoptimized: true` in `next.config.js`
- [ ] Build produces `out/index.html` (+ `index.html.txt` copy step in build script)
- [ ] Env JWT matches deploy `CFM_INSTANCE_ID` (`VITE_CFM_INSTANCE_ID` / `NEXT_PUBLIC_CFM_INSTANCE_ID`)
- [ ] Logo/media paths are relative (no leading `/`)
- [ ] Rank-order uses `option.imageUrl` before `option.previewImageUrl`
- [ ] `CFM_DEPLOY_API_BASE=http://43.204.26.213:3000` noted in plan
- [ ] Static file count ≤ 500 (`find out -type f | wc -l`)
