import Icon from './Icon';
import { useNetworkStatus } from '../context/NetworkStatusContext';

export default function OfflineBanner() {
  const { online } = useNetworkStatus();
  if (online) return null;
  return (
    <div className="offline-banner" role="status">
      <Icon name="offline" size={16} />
      <span>Offline mode — showing cached items. Checkout, pay &amp; AI are paused.</span>
    </div>
  );
}
