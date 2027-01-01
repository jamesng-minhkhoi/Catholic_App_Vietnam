import { useState, useSyncExternalStore } from 'react';
import { requestTip, subscribeSupport, supportSnapshot } from '@/services/support';

export function useSupport() {
  const { status, products, requestedId } = useSyncExternalStore(subscribeSupport, supportSnapshot, supportSnapshot);
  const [index, select] = useState(0);
  const enabled = status === 'ready' || status === 'cancelled' || status === 'preview';
  const selected = enabled ? products[index] : products.find(product => product.id === requestedId);
  return { status, products, selected, select, enabled, submit: () => selected && requestTip(selected.id) };
}
