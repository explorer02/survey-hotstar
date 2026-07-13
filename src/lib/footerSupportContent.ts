/** Footer contact support — copy to `src/lib/footerSupportContent.ts` with Footer.tsx */

export interface FooterContactSupportConfig {
  show: boolean;
  phone: string;
  email: string;
}

export const FOOTER_SUPPORT_HEADING = 'Contact us';

export const FOOTER_SUPPORT_SVG = {
  phone: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24 11.36 11.36 0 003.56.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.36 11.36 0 00.57 3.56 1 1 0 01-.24 1.01l-2.2 2.22z"/></svg>`,
  email: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm0 2v.01L12 13l8-6.99V6H4zm0 4.25V18h16v-7.75l-8 7-8-7z"/></svg>`,
};

export function renderFooterSupportHtml(support: FooterContactSupportConfig): string {
  if (!support.show) return '';

  const items: string[] = [];
  const phone = support.phone?.trim() ?? '';
  const email = support.email?.trim() ?? '';

  if (phone) {
    items.push(
      `<a href="tel:${phone.replace(/\s+/g, '')}" class="cfm-footer-support-item cfm-footer-support-item--phone">` +
        `${FOOTER_SUPPORT_SVG.phone}<span>${phone}</span></a>`,
    );
  }
  if (email) {
    items.push(
      `<a href="mailto:${email}" class="cfm-footer-support-item cfm-footer-support-item--email">` +
        `${FOOTER_SUPPORT_SVG.email}<span>${email}</span></a>`,
    );
  }

  const itemsHtml = items.length
    ? `<div class="cfm-footer-support-items">${items.join('')}</div>`
    : '';

  return (
    `<p class="cfm-footer-support-heading">${FOOTER_SUPPORT_HEADING}</p>${itemsHtml}`
  );
}
