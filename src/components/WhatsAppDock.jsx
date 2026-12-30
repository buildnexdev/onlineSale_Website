import { useState } from 'react';
import { useShop } from '../context/ShopContext.jsx';

function WaIcon({ size = 26 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path fill="currentColor" d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.9-4.44 9.9-9.9S17.5 2 12.04 2zm5.79 14.14c-.24.68-1.4 1.25-1.93 1.33-.49.07-1.1.1-1.77-.11-.41-.13-.93-.3-1.6-.59-2.82-1.22-4.66-4.06-4.8-4.25-.14-.19-1.15-1.53-1.15-2.92 0-1.39.73-2.08 1-2.36.24-.26.64-.4 1.02-.4.12 0 .23 0 .33.01.3.01.44.03.64.5.24.58.83 2.02.9 2.17.07.15.12.32.02.51-.09.19-.14.31-.27.48-.14.17-.29.37-.41.5-.12.12-.25.26-.11.5.14.24.62 1.02 1.33 1.65 1.08.96 1.89 1.27 2.16 1.41.27.14.43.12.59-.07.16-.19.69-.8.87-1.08.18-.27.37-.23.62-.14.25.09 1.57.74 1.84.87.27.14.45.2.51.31.07.11.07.64-.17 1.32z" />
    </svg>
  );
}

export default function WhatsAppDock() {
  const { whatsapp } = useShop();
  const [open, setOpen] = useState(false);
  if (!whatsapp?.length) return null;

  return (
    <div className={'wa-dock' + (open ? ' open' : '')}>
      {open && (
        <div className="wa-panel">
          <p>Contact us</p>
          {whatsapp.map((w, i) => (
            <a key={w.id} href={w.url} target="_blank" rel="noreferrer">
              <span className="wa-dot"><WaIcon size={18} /></span>
              Contact {i + 1}
            </a>
          ))}
        </div>
      )}
      <button className="wa-fab" type="button" aria-label="Contact" onClick={() => setOpen((v) => !v)}>
        {open ? '×' : <WaIcon />}
      </button>
    </div>
  );
}
