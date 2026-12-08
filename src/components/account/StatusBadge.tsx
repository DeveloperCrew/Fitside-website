import type { ComponentType } from 'react';
import { DeliveredSentIcon, CheckmarkCircleIcon } from './AccountIcons';
import type { OrderStatus } from '../../types';

// Status pill used by My Orders ("Shipped", blue) and Order Details ("Completed", green)
const KINDS: Record<OrderStatus, { label: string; tone: string; Icon: ComponentType }> = {
  confirmed: { label: 'Confirmed', tone: 'blue', Icon: DeliveredSentIcon },
  packing: { label: 'Packing', tone: 'blue', Icon: DeliveredSentIcon },
  pending: { label: 'Pending', tone: 'blue', Icon: DeliveredSentIcon },
  cancelled: { label: 'Cancelled', tone: 'blue', Icon: DeliveredSentIcon },
  returned: { label: 'Returned', tone: 'blue', Icon: DeliveredSentIcon },
  shipped: { label: 'Shipped', tone: 'blue', Icon: DeliveredSentIcon },
  completed: { label: 'Completed', tone: 'green', Icon: CheckmarkCircleIcon },
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, tone, Icon } = KINDS[status];
  return (
    <span className={`status status--${tone}`}>
      <span className="status__in"><Icon /> {label}</span>
    </span>
  );
}
