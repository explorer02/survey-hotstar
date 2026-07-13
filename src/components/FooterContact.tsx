import type { FooterContactConfig } from './footerConfig';

const ICONS = {
  phone:
    'M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24 11.36 11.36 0 003.56.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.36 11.36 0 00.57 3.56 1 1 0 01-.24 1.01l-2.2 2.22z',
  email:
    'M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm0 2v.01L12 13l8-6.99V6H4zm0 4.25V18h16v-7.75l-8 7-8-7z',
  support:
    'M12 1a3 3 0 00-3 3v1H6a2 2 0 00-2 2v11a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-3V4a3 3 0 00-3-3zm0 2a1 1 0 011 1v1h-2V4a1 1 0 011-1zm-1 9a1 1 0 112 0 1 1 0 01-2 0zm4 0a1 1 0 112 0 1 1 0 01-2 0z',
  hours: 'M12 2a10 10 0 100 20 10 10 0 000-20zm1 11h4v-2h-3V7h-2v6z',
};

function ContactRow({
  icon,
  label,
  value,
  href,
}: {
  icon: keyof typeof ICONS;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <>
      <span className="cfm-footer-contact-icon" aria-hidden>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={ICONS[icon]} />
        </svg>
      </span>
      <span className="cfm-footer-contact-copy">
        <span className="cfm-footer-contact-label">{label}</span>
        <span className="cfm-footer-contact-value">{value}</span>
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className="cfm-footer-contact-row">
        {content}
      </a>
    );
  }

  return <div className="cfm-footer-contact-row">{content}</div>;
}

type FooterContactProps = {
  contact: FooterContactConfig;
};

export function FooterContact({ contact }: FooterContactProps) {
  if (!contact.show) return null;

  const rows = [
    contact.phone
      ? { icon: 'phone' as const, label: 'Phone', value: contact.phone, href: `tel:${contact.phone.replace(/\s+/g, '')}` }
      : null,
    contact.email
      ? { icon: 'email' as const, label: 'Email', value: contact.email, href: `mailto:${contact.email}` }
      : null,
    contact.supportId
      ? { icon: 'support' as const, label: 'Support ID', value: contact.supportId }
      : null,
    contact.workingHours
      ? { icon: 'hours' as const, label: 'Hours', value: contact.workingHours }
      : null,
  ].filter(Boolean) as Array<{
    icon: keyof typeof ICONS;
    label: string;
    value: string;
    href?: string;
  }>;

  return (
    <div data-cfm-footer-support className="cfm-footer-contact">
      {rows.map((row) => (
        <ContactRow key={row.label} {...row} />
      ))}
    </div>
  );
}
