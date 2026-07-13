import { FiHome, FiSearch, FiMonitor, FiGift, FiFilm, FiGrid, FiUser } from 'react-icons/fi';
import { getLogoSrc } from '../lib/uiConfig';

/**
 * Decorative JioHotstar-style left navigation rail — evokes the streaming app
 * shell. Purely presentational (aria-hidden, non-interactive); shown only on
 * wide viewports where it sits in the left margin beside the centred survey.
 */
export default function AppRail() {
  const icons = [
    { Icon: FiHome, active: true },
    { Icon: FiSearch, active: false },
    { Icon: FiMonitor, active: false },
    { Icon: FiGift, active: false },
    { Icon: FiFilm, active: false },
    { Icon: FiGrid, active: false },
  ];

  return (
    <aside className="hs-rail" aria-hidden="true">
      <div className="hs-rail-logo">
        <img src={getLogoSrc()} alt="" width={26} height={26} />
      </div>
      <nav className="hs-rail-nav">
        {icons.map(({ Icon, active }, i) => (
          <span key={i} className={`hs-rail-item${active ? ' hs-rail-item--active' : ''}`}>
            <Icon />
          </span>
        ))}
      </nav>
      <span className="hs-rail-item hs-rail-profile">
        <FiUser />
      </span>
    </aside>
  );
}
