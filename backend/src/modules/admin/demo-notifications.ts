import { randomUUID } from 'node:crypto';
import type { AdminNotification } from '@printi/shared';

const demoNotifications: AdminNotification[] = [
  {
    id: 'demo-notif-order',
    titleFr: 'Nouvelle commande PJ-2026-A001',
    titleEn: 'New order PJ-2026-A001',
    bodyFr: 'Sami Trabelsi — paiement à la livraison.',
    bodyEn: 'Sami Trabelsi — cash on delivery.',
    isRead: false,
    createdAt: '2026-12-28T08:15:00.000Z',
  },
  {
    id: 'demo-notif-quote',
    titleFr: 'Nouvelle demande de devis DV-2026-DEMO',
    titleEn: 'New quote request DV-2026-DEMO',
    bodyFr: 'Support mural logo',
    bodyEn: 'Wall logo stand',
    isRead: false,
    createdAt: '2026-12-21T09:00:00.000Z',
  },
];

export function listDemoNotifications() {
  return [...demoNotifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function markDemoNotificationRead(id: string) {
  const item = demoNotifications.find((notification) => notification.id === id);
  if (!item) {
    return null;
  }
  item.isRead = true;
  return item;
}

export function pushDemoNotification(input: Omit<AdminNotification, 'id' | 'isRead' | 'createdAt'>) {
  const notification: AdminNotification = {
    id: randomUUID(),
    isRead: false,
    createdAt: new Date().toISOString(),
    ...input,
  };
  demoNotifications.unshift(notification);
  return notification;
}
