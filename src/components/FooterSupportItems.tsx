import {
  FOOTER_SUPPORT_HEADING,
  type FooterContactSupportConfig,
} from '../lib/footerSupportContent';

const ICON_PATHS = {
  phone:
    'M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24 11.36 11.36 0 003.56.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.36 11.36 0 00.57 3.56 1 1 0 01-.24 1.01l-2.2 2.22z',
  email:
    'M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm0 2v.01L12 13l8-6.99V6H4zm0 4.25V18h16v-7.75l-8 7-8-7z',
};

export function FooterSupportItems({ support }: { support: FooterContactSupportConfig }) {
  if (!support.show) return null;

  return (
    <>
      <p className="cfm-footer-support-heading">{FOOTER_SUPPORT_HEADING}</p>
      {(support.phone || support.email) && (
        <div className="cfm-footer-support-items">
          {support.phone ? (
            <a
              href={`tel:${support.phone.replace(/\s+/g, '')}`}
              className="cfm-footer-support-item cfm-footer-support-item--phone"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d={ICON_PATHS.phone} />
              </svg>
              <span>{support.phone}</span>
            </a>
          ) : null}
          {support.email ? (
            <a
              href={`mailto:${support.email}`}
              className="cfm-footer-support-item cfm-footer-support-item--email"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d={ICON_PATHS.email} />
              </svg>
              <span>{support.email}</span>
            </a>
          ) : null}
        </div>
      )}
    </>
  );
}
