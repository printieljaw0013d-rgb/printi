import { randomUUID } from 'node:crypto';
import type { AdminNfcJob, AdminNfcLink, NfcJobStatus } from '@printi/shared';

const demoJobs: AdminNfcJob[] = [
  {
    id: 'nfc-job-a001',
    orderReference: 'PJ-2026-A001',
    customerName: 'Sami Trabelsi',
    supportType: 'card',
    linkToProgram: 'https://printi-el-jaw.tn',
    logoPath: null,
    customText: 'Sami Trabelsi',
    status: 'to_program',
  },
  {
    id: 'nfc-job-a002',
    orderReference: 'PJ-2026-A002',
    customerName: 'Nour Gharbi',
    supportType: 'keychain',
    linkToProgram: 'https://instagram.com/printi',
    logoPath: null,
    customText: 'Nour Gharbi',
    status: 'programmed',
  },
];

const demoLinks: Array<Omit<AdminNfcLink, 'publicUrl' | 'qrSvg'> & { qrSvg?: string }> = [
  {
    id: 'nfc-link-demo',
    code: 'PRINTI01',
    destinationUrl: 'https://printi-el-jaw.tn',
    isActive: true,
    scanCount: 3,
  },
];

export function listDemoNfcJobs() {
  return [...demoJobs];
}

export function updateDemoNfcJob(id: string, status: NfcJobStatus, linkToProgram?: string | null) {
  const job = demoJobs.find((item) => item.id === id);
  if (!job) {
    return null;
  }
  job.status = status;
  if (linkToProgram !== undefined) {
    job.linkToProgram = linkToProgram;
  }
  return job;
}

export function listDemoNfcLinks() {
  return [...demoLinks];
}

export function createDemoNfcLink(destinationUrl: string) {
  const link = {
    id: randomUUID(),
    code: `PJ${String(demoLinks.length + 1).padStart(4, '0')}`,
    destinationUrl,
    isActive: true,
    scanCount: 0,
  };
  demoLinks.push(link);
  return link;
}

export function updateDemoNfcLink(
  id: string,
  input: { destinationUrl?: string | undefined; isActive?: boolean | undefined },
) {
  const link = demoLinks.find((item) => item.id === id);
  if (!link) {
    return null;
  }
  if (input.destinationUrl) {
    link.destinationUrl = input.destinationUrl;
  }
  if (input.isActive !== undefined) {
    link.isActive = input.isActive;
  }
  return link;
}

export function resolveDemoNfcLink(code: string) {
  const link = demoLinks.find((item) => item.code.toUpperCase() === code.toUpperCase());
  if (!link || !link.isActive) {
    return null;
  }
  link.scanCount += 1;
  return link;
}
