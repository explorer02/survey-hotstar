/**
 * Live preview bridge for cfm-sdk customize wizard.
 * Copy to src/lib/previewBridge.ts and import once via PreviewBridgeInit in layout.tsx.
 *
 * Message constants: templates/preview-bridge.constants.json (run npm run sync-preview-bridge).
 * Must stay in sync with templates/preview-harness/preview-bridge.inline.js (injected into export-previews HTML).
 */
import {
  renderFooterSocialHtml,
  type FooterSocialConfig,
} from "./footerSocialIcons";
import {
  renderFooterSupportHtml,
  type FooterContactSupportConfig,
} from "./footerSupportContent";
import {
  renderFooterLinkColumnsHtml,
  type FooterLinkColumn,
} from "./footerLinkColumns";
import { getTrafficBadgeColor } from "./surveyUi/getAccentColor";
export const PREVIEW_BRIDGE_SNAPSHOT = "CFM_UI_CONFIG_SNAPSHOT";
export const PREVIEW_BRIDGE_DELTA = "CFM_UI_CONFIG_DELTA";
/** @deprecated use SNAPSHOT/DELTA */
export const PREVIEW_BRIDGE_MESSAGE = PREVIEW_BRIDGE_SNAPSHOT;

export interface ContentPatch {
  logoUrl?: string | null;
  surveyTitle?: string;
  companyName?: string;
  browserTabTitle?: string;
  thankYouMessage?: string;
  buttonLabels?: { next?: string; back?: string; submit?: string };
  layoutFlags?: Record<string, boolean | string>;
  footerLinks?: { label: string; url: string }[];
  footerLinkColumns?: FooterLinkColumn[];
  copyrightText?: string;
  headerDescription?: { show?: boolean; text?: string };
  footerSocial?: {
    showLinkedIn?: boolean;
    linkedInUrl?: string;
    showInstagram?: boolean;
    instagramUrl?: string;
    showX?: boolean;
    xUrl?: string;
  };
  footerContactSupport?: { show?: boolean; phone?: string; email?: string };
  domAttributes?: Record<string, string>;
  previewState?: Record<string, unknown>;
}

interface PreviewBridgePayload {
  type: string;
  cssVars?: Record<string, string>;
  contentPatch?: ContentPatch;
}

let rafId: number | null = null;
const pendingVars: Record<string, string> = {};
let liveEditClass = false;

const PREVIEW_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;600;700&family=Open+Sans:wght@400;500;600;700&family=Lato:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Nunito:wght@400;500;600;700&family=Raleway:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600;700&family=Merriweather:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap";

function ensurePreviewFonts(): void {
  if (document.getElementById("cfm-preview-fonts")) return;
  const link = document.createElement("link");
  link.id = "cfm-preview-fonts";
  link.rel = "stylesheet";
  link.href = PREVIEW_FONTS_HREF;
  document.head.appendChild(link);
}

function flushCssVars(): void {
  rafId = null;
  const root = document.documentElement;
  for (const [key, value] of Object.entries(pendingVars)) {
    if (root.style.getPropertyValue(key) !== value) {
      root.style.setProperty(key, value);
    }
    delete pendingVars[key];
  }
  applyThemeSideEffects();
  syncCompanyNameVisibility();
  syncHeaderDescriptionVisibility();
  syncQuestionChromeVisibility();
}

function queueCssVars(vars: Record<string, string>): void {
  Object.assign(pendingVars, vars);
  if (rafId == null) {
    rafId = requestAnimationFrame(flushCssVars);
  }
}

function applyCssVarsImmediate(vars: Record<string, string>): void {
  const root = document.documentElement;
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }
  applyThemeSideEffects();
  syncCompanyNameVisibility();
  syncHeaderDescriptionVisibility();
  syncQuestionChromeVisibility();
}

function readCssVar(name: string, fallback: string): string {
  return (
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() ||
    fallback
  );
}

function setHookVisibility(
  el: HTMLElement,
  visible: boolean,
  display = "block",
): void {
  if (visible) {
    el.classList.remove("hidden");
    el.style.setProperty("display", display, "important");
  } else {
    el.classList.add("hidden");
    el.style.setProperty("display", "none", "important");
  }
}

/** Show company name when toggle is on and text is present (identity block is separate from logo). */
function syncCompanyNameVisibility(layoutShowCompany?: boolean): void {
  const showFromCss = readCssVar("--cfm-header-show-company", "1") !== "0";
  const showFromDom =
    document.documentElement.getAttribute("data-cfm-show-company") !== "0";
  const showToggle =
    layoutShowCompany !== undefined
      ? Boolean(layoutShowCompany)
      : showFromCss && showFromDom;

  document.querySelectorAll("[data-cfm-company]").forEach((el) => {
    const htmlEl = el as HTMLElement;
    const hasName = Boolean(htmlEl.textContent?.trim());
    setHookVisibility(htmlEl, showToggle && hasName);
  });
}

function syncHeaderDescriptionVisibility(): void {
  const showFromCss = readCssVar("--cfm-header-show-description", "0") === "1";
  const showFromDom =
    document.documentElement.getAttribute(
      "data-cfm-show-header-description",
    ) === "1";
  const show = showFromCss || showFromDom;
  document.documentElement.setAttribute(
    "data-cfm-show-header-description",
    show ? "1" : "0",
  );
  document.querySelectorAll("[data-cfm-header-description]").forEach((el) => {
    const htmlEl = el as HTMLElement;
    const hasText = Boolean(htmlEl.textContent?.trim());
    setHookVisibility(htmlEl, show && hasText);
  });
}

function applyFooterLinkColumns(
  columns?: ContentPatch["footerLinkColumns"],
): void {
  const container = document.querySelector(
    "[data-cfm-footer-link-columns], [data-cfm-footer-links]",
  );
  if (!container) return;
  if (!columns?.length) {
    (container as HTMLElement).innerHTML = "";
    return;
  }
  (container as HTMLElement).innerHTML = renderFooterLinkColumnsHtml(columns);
}

function applyFooterSocial(social?: ContentPatch["footerSocial"]): void {
  const container = document.querySelector("[data-cfm-footer-social]");
  if (!container) return;
  if (!social) {
    (container as HTMLElement).style.display = "none";
    (container as HTMLElement).innerHTML = "";
    return;
  }
  const html = renderFooterSocialHtml(social as FooterSocialConfig);
  if (!html) {
    (container as HTMLElement).innerHTML = "";
    (container as HTMLElement).style.display = "none";
    return;
  }
  (container as HTMLElement).innerHTML = html;
  (container as HTMLElement).style.display = "";
}

function applyFooterContactSupport(
  support?: ContentPatch["footerContactSupport"],
): void {
  const container = document.querySelector("[data-cfm-footer-support]");
  if (!container) return;
  if (!support?.show) {
    (container as HTMLElement).style.display = "none";
    (container as HTMLElement).innerHTML = "";
    return;
  }
  const html = renderFooterSupportHtml(support as FooterContactSupportConfig);
  (container as HTMLElement).innerHTML = html;
  (container as HTMLElement).style.display = "";
}

function syncQuestionChromeVisibility(layoutShowNumbers?: boolean): void {
  const showNumbers =
    layoutShowNumbers !== undefined
      ? Boolean(layoutShowNumbers)
      : readCssVar("--cfm-show-question-numbers", "1") !== "0";

  document.querySelectorAll("[data-cfm-question-number]").forEach((el) => {
    const htmlEl = el as HTMLElement;
    const hasNumber = Boolean(htmlEl.textContent?.trim());
    htmlEl.style.display = showNumbers && hasNumber ? "" : "none";
  });

  // Agent client Question.tsx — same layout as template docs, without data-cfm hooks
  document.querySelectorAll("section[id] > h2").forEach((h2) => {
    const numberEl = h2.querySelector(":scope > span.font-semibold");
    if (numberEl && !numberEl.hasAttribute("data-cfm-question-number")) {
      const hasNumber = Boolean(numberEl.textContent?.trim());
      (numberEl as HTMLElement).style.display =
        showNumbers && hasNumber ? "" : "none";
    }
  });
}

function syncLayoutDomAttributes(
  flags: NonNullable<ContentPatch["layoutFlags"]>,
): void {
  const root = document.documentElement;
  if (flags.showHeader !== undefined) {
    root.setAttribute("data-cfm-show-header", flags.showHeader ? "1" : "0");
  }
  if (flags.showFooter !== undefined) {
    root.setAttribute("data-cfm-show-footer", flags.showFooter ? "1" : "0");
  }
  if (flags.showProgressBar !== undefined) {
    root.setAttribute(
      "data-cfm-show-progress",
      flags.showProgressBar ? "1" : "0",
    );
  }
  if (flags.showLanguageSwitcher !== undefined) {
    root.setAttribute(
      "data-cfm-show-language",
      flags.showLanguageSwitcher ? "1" : "0",
    );
  }
  if (flags.showFooterLogo !== undefined) {
    root.setAttribute(
      "data-cfm-show-footer-logo",
      flags.showFooterLogo ? "1" : "0",
    );
  }
  if (flags.showQuestionNumbers !== undefined) {
    root.setAttribute(
      "data-cfm-show-question-numbers",
      flags.showQuestionNumbers ? "1" : "0",
    );
  }
  if (flags.showCompanyName !== undefined) {
    root.setAttribute(
      "data-cfm-show-company",
      flags.showCompanyName ? "1" : "0",
    );
  }
}

/** React Footer.tsx mounts structured social/support — skip innerHTML injection. */
export function isReactChromeFooter(): boolean {
  if (typeof document === "undefined") return false;
  return Boolean(
    document.querySelector(".cfm-footer .cfm-footer-social-block"),
  );
}

export type ApplyContentPatchOptions = {
  /** When true, skip footer innerHTML patches (React chrome owns social/columns/support). */
  reactChrome?: boolean;
};

export function applyContentPatch(
  patch: ContentPatch,
  options: ApplyContentPatchOptions = {},
): void {
  const reactFooter = options.reactChrome ?? isReactChromeFooter();
  if (patch.logoUrl !== undefined) {
    document
      .querySelectorAll("[data-cfm-logo], [data-cfm-footer-logo]")
      .forEach((el) => {
        const img = el as HTMLImageElement;
        if (patch.logoUrl) {
          img.src = patch.logoUrl;
          img.style.display = "";
          img.style.background = "transparent";
        }
      });
    document.querySelectorAll("[data-cfm-logo-text]").forEach((el) => {
      if (patch.logoUrl) {
        (el as HTMLElement).textContent = "";
      }
    });
  }

  if (patch.companyName !== undefined) {
    const name = patch.companyName ?? "";
    document.querySelectorAll("[data-cfm-company]").forEach((el) => {
      (el as HTMLElement).textContent = name;
    });
    document.querySelectorAll("[data-cfm-logo-text]").forEach((el) => {
      (el as HTMLElement).textContent = name;
    });
  }

  if (patch.surveyTitle !== undefined) {
    document.querySelectorAll("[data-cfm-survey-title]").forEach((el) => {
      el.textContent = patch.surveyTitle ?? "";
    });
  }

  if (patch.browserTabTitle) {
    document.title = patch.browserTabTitle;
  }

  if (patch.thankYouMessage !== undefined) {
    document.querySelectorAll("[data-cfm-thank-you]").forEach((el) => {
      el.textContent = patch.thankYouMessage ?? "";
    });
  }

  if (patch.buttonLabels?.next) {
    document.querySelectorAll("[data-cfm-btn-next]").forEach((el) => {
      el.textContent = patch.buttonLabels!.next!;
    });
  }

  if (patch.buttonLabels?.back) {
    document.querySelectorAll("[data-cfm-btn-back]").forEach((el) => {
      el.textContent = patch.buttonLabels!.back!;
    });
  }

  if (patch.copyrightText !== undefined) {
    document.querySelectorAll("[data-cfm-copyright]").forEach((el) => {
      el.textContent = patch.copyrightText ?? "";
    });
  }

  if (patch.headerDescription !== undefined) {
    const desc = patch.headerDescription;
    const text = desc.text ?? "";
    document.querySelectorAll("[data-cfm-header-description]").forEach((el) => {
      (el as HTMLElement).textContent = text;
    });
    if (desc.show !== undefined) {
      document.documentElement.setAttribute(
        "data-cfm-show-header-description",
        desc.show ? "1" : "0",
      );
    }
    syncHeaderDescriptionVisibility();
  }

  if (patch.footerSocial !== undefined && !reactFooter) {
    applyFooterSocial(patch.footerSocial);
  }

  if (patch.footerContactSupport !== undefined && !reactFooter) {
    applyFooterContactSupport(patch.footerContactSupport);
  }

  if (!reactFooter) {
    if (patch.footerLinkColumns !== undefined) {
      applyFooterLinkColumns(patch.footerLinkColumns);
    } else if (patch.footerLinks) {
      applyFooterLinkColumns([
        { show: true, heading: "", links: patch.footerLinks },
      ]);
    }
  }

  if (patch.layoutFlags) {
    const flags = patch.layoutFlags;
    syncLayoutDomAttributes(flags);
    if (flags.showCompanyName !== undefined) {
      syncCompanyNameVisibility(Boolean(flags.showCompanyName));
    }
    if (flags.showQuestionNumbers !== undefined) {
      syncQuestionChromeVisibility(Boolean(flags.showQuestionNumbers));
    }
  }

  if (patch.domAttributes) {
    const root = document.documentElement;
    for (const [attr, value] of Object.entries(patch.domAttributes)) {
      root.setAttribute(attr, value);
    }
  }

  const placeholder = patch.previewState?.textfieldPlaceholder;
  if (typeof placeholder === "string") {
    document.querySelectorAll("[data-cfm-textfield]").forEach((el) => {
      el.setAttribute("placeholder", placeholder);
    });
  }
  const hintMin = patch.previewState?.hintMinText;
  if (typeof hintMin === "string") {
    document
      .querySelectorAll("[data-cfm-hint-min], .cfm-hint-min")
      .forEach((el) => {
        (el as HTMLElement).textContent = hintMin;
      });
  }
  const hintMax = patch.previewState?.hintMaxText;
  if (typeof hintMax === "string") {
    document
      .querySelectorAll("[data-cfm-hint-max], .cfm-hint-max")
      .forEach((el) => {
        (el as HTMLElement).textContent = hintMax;
      });
  }
  if (patch.previewState?.multiStatement !== undefined) {
    const show = Boolean(patch.previewState.multiStatement);
    document.querySelectorAll("[data-cfm-matrix-row-extra]").forEach((el) => {
      (el as HTMLElement).style.display = show ? "" : "none";
    });
  }
  syncCompanyNameVisibility();
  syncHeaderDescriptionVisibility();
  syncQuestionChromeVisibility();
  applyThemeSideEffects();
}

function isReactPreview(): boolean {
  return (
    typeof window !== "undefined" &&
    !!(window as { __CFM_REACT_PREVIEW__?: boolean }).__CFM_REACT_PREVIEW__
  );
}

type ScopedBadgeConfig = {
  selector: string;
  attr: string;
  modeVar: string;
  monoVar: string;
  colorPrefix: string;
  scopeAttr?: string;
  scopeValue?: string;
};

function resolveBadgeBackground(
  index: number,
  modeVar: string,
  monoVar: string,
  colorPrefix: string,
): string {
  const mode = readCssVar(modeVar, "traffic");
  const mono = readCssVar(monoVar, "#9ca3af");
  if (mode === "monochrome") return mono;
  if (mode === "individual")
    return readCssVar(`${colorPrefix}${index}`, "#9ca3af");
  return getTrafficBadgeColor(index);
}

function applyScopedBadgeColors(config: ScopedBadgeConfig): void {
  if (isReactPreview()) return;
  document.querySelectorAll(config.selector).forEach((el) => {
    if (config.scopeAttr && config.scopeValue) {
      if (el.getAttribute(config.scopeAttr) !== config.scopeValue) return;
    }
    if (el.classList.contains("selected")) return;
    const i = parseInt(el.getAttribute(config.attr) ?? "", 10);
    if (Number.isNaN(i)) return;
    const bg = resolveBadgeBackground(
      i,
      config.modeVar,
      config.monoVar,
      config.colorPrefix,
    );
    (el as HTMLElement).style.backgroundColor = bg;
  });
}

function applyButtonColors(): void {
  const textColor = readCssVar("--cfm-button-text", "#ffffff");
  const primary = readCssVar("--cfm-primary", "#1A1F36");
  document
    .querySelectorAll("[data-cfm-btn-next], .cfm-btn-primary")
    .forEach((el) => {
      const node = el as HTMLElement;
      node.style.backgroundColor = primary;
      node.style.color = textColor;
    });
}

export function applyThemeSideEffects(): void {
  applyScopedBadgeColors({
    selector: "[data-cfm-number-badge]",
    attr: "data-cfm-number-badge",
    modeVar: "--cfm-number-label-mode",
    monoVar: "--cfm-number-mono-color",
    colorPrefix: "--cfm-number-color-",
  });
  applyScopedBadgeColors({
    selector: "[data-cfm-nps-badge]",
    attr: "data-cfm-number-badge",
    modeVar: "--cfm-nps-number-label-mode",
    monoVar: "--cfm-nps-number-mono-color",
    colorPrefix: "--cfm-nps-number-color-",
  });
  applyScopedBadgeColors({
    selector: "[data-cfm-matrix-number-badge]",
    attr: "data-cfm-matrix-number-badge",
    modeVar: "--cfm-csat-number-label-mode",
    monoVar: "--cfm-csat-number-mono-color",
    colorPrefix: "--cfm-csat-number-color-",
    scopeAttr: "data-cfm-badge-scope",
    scopeValue: "csat",
  });
  applyScopedBadgeColors({
    selector: "[data-cfm-matrix-number-badge]",
    attr: "data-cfm-matrix-number-badge",
    modeVar: "--cfm-rating-number-label-mode",
    monoVar: "--cfm-rating-number-mono-color",
    colorPrefix: "--cfm-rating-number-color-",
    scopeAttr: "data-cfm-badge-scope",
    scopeValue: "rating",
  });
  applyScopedBadgeColors({
    selector: "[data-cfm-slider-tick-badge]",
    attr: "data-cfm-slider-tick-badge",
    modeVar: "--cfm-slider-number-label-mode",
    monoVar: "--cfm-slider-number-mono-color",
    colorPrefix: "--cfm-slider-number-color-",
  });
  const dropStyle = readCssVar("--cfm-upload-border-style", "dashed");
  document
    .querySelectorAll("[data-cfm-dropzone], .cfm-dropzone")
    .forEach((el) => {
      (el as HTMLElement).style.borderStyle = dropStyle;
    });
  applyButtonColors();
}

function setLiveEditMode(on: boolean): void {
  if (liveEditClass === on) return;
  liveEditClass = on;
  if (on) ensurePreviewFonts();
  document.documentElement.classList.toggle("cfm-live-edit", on);
}

function handleMessage(event: MessageEvent<PreviewBridgePayload>): void {
  const data = event.data;
  if (!data?.type) return;
  if (
    data.type !== PREVIEW_BRIDGE_SNAPSHOT &&
    data.type !== PREVIEW_BRIDGE_DELTA &&
    data.type !== PREVIEW_BRIDGE_MESSAGE
  ) {
    return;
  }

  setLiveEditMode(true);

  if (data.cssVars) {
    if (data.type === PREVIEW_BRIDGE_DELTA) {
      queueCssVars(data.cssVars);
    } else {
      applyCssVarsImmediate(data.cssVars);
    }
  }

  if (data.contentPatch) {
    applyContentPatch(data.contentPatch);
  }
}

export function initPreviewBridge(): () => void {
  if (typeof window === "undefined") return () => {};

  window.addEventListener("message", handleMessage);

  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel("cfm-wizard-preview");
    channel.addEventListener("message", (event) =>
      handleMessage(event as MessageEvent<PreviewBridgePayload>),
    );
  } catch {
    /* BroadcastChannel unavailable */
  }

  return () => {
    window.removeEventListener("message", handleMessage);
    channel?.close();
  };
}
