import { useState } from 'react';
export function Preferences() {
  const [message, setMessage] = useState('');
  function save(value) {
    try {
      localStorage.setItem('ffh-count', value ? 'yes' : 'no');
      setMessage(
        value
          ? 'Optional measurement allowed on this browser when available.'
          : 'Optional measurement declined.',
      );
    } catch {
      setMessage('Storage unavailable. Optional measurement stays off.');
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className="rounded-lg border px-3 py-2"
        onClick={() => save(false)}
      >
        Decline measurement
      </button>
      <button
        type="button"
        className="rounded-lg border px-3 py-2"
        onClick={() => save(true)}
      >
        Allow measurement
      </button>
      <button
        type="button"
        className="rounded-lg border px-3 py-2"
        onClick={() => {
          const cmp = Reflect.get(window, 'ffhConsent');
          if (cmp?.open) cmp.open();
          else setMessage('Advertising consent is unavailable. Ads stay off.');
        }}
      >
        Ad preferences
      </button>
      <span role="status">{message}</span>
    </div>
  );
}
