import { getFooterCopyright, getFooterLinkColumns } from '../lib/uiConfig';
import { getVisibleFooterLinkColumns } from '../lib/footerLinkColumns';

/**
 * Slim space-theme footer — single glass row with a gradient hairline:
 * copyright on the left, flattened config links on the right.
 */
export default function Footer() {
  const copyright = getFooterCopyright();
  const links = getVisibleFooterLinkColumns(getFooterLinkColumns()).flatMap(col => col.links);

  return (
    <footer className="cfm-footer space-footer">
      <div className="space-footer-inner">
        <p className="space-footer-copy" data-cfm-copyright>
          <span className="space-footer-glyph" aria-hidden="true">✦</span>
          {copyright}
        </p>
        {links.length > 0 && (
          <nav className="space-footer-links" aria-label="Footer">
            {links.map(link => (
              <a
                key={`${link.label}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="space-footer-link"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </footer>
  );
}
