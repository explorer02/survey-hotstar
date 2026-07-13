/** Footer link columns — copy to `src/lib/footerLinkColumns.ts` with Footer.tsx */

export interface FooterLink {
  label: string;
  url: string;
}

export interface FooterLinkColumn {
  show: boolean;
  heading: string;
  links: FooterLink[];
}

export function getVisibleFooterLinkColumns(
  columns: FooterLinkColumn[] | undefined,
): FooterLinkColumn[] {
  if (!Array.isArray(columns)) return [];
  return columns.filter(
    (col) => col.show !== false && Array.isArray(col.links) && col.links.length > 0,
  );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderFooterLinkColumnHtml(col: FooterLinkColumn, index: number): string {
  const heading = col.heading?.trim() ?? '';
  const headingHtml = heading
    ? `<p class="cfm-footer-column-heading" data-cfm-footer-column-heading>${escapeHtml(heading)}</p>`
    : '';
  const linksHtml = col.links
    .map(
      (link) =>
        `<li><a href="${escapeHtml(link.url)}" class="cfm-footer-link" data-cfm-footer-link target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a></li>`,
    )
    .join('');
  return (
    `<div class="cfm-footer-link-column" data-cfm-footer-link-column data-column-index="${index}">` +
    `${headingHtml}<ul class="cfm-footer-column-links">${linksHtml}</ul></div>`
  );
}

export function renderFooterLinkColumnsHtml(columns: FooterLinkColumn[] | undefined): string {
  return getVisibleFooterLinkColumns(columns)
    .map((col, index) => renderFooterLinkColumnHtml(col, index))
    .join('');
}
