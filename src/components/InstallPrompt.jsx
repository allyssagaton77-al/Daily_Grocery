import { useEffect, useState } from 'react';
import Icon from './Icon';

export default function InstallPrompt() {
  const [event, setEvent] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setEvent(e);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  if (!event || dismissed) return null;

  return (
    <div className="install-prompt" role="dialog" aria-label="Install Daily Grocery">
      <Icon name="bag" />
      <div>
        <strong>Install Daily Grocery</strong>
        <span>Faster access, works offline</span>
      </div>
      <button
        className="button small"
        onClick={async () => {
          await event.prompt();
          setEvent(null);
        }}
      >
        Install
      </button>
      <button className="icon-button tiny" onClick={() => setDismissed(true)} aria-label="Dismiss install prompt">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
