'use server';

import { unstable_cache } from 'next/cache';

function delay(ms: number) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldSimulateError(chance: number) {
	return Math.random() < chance;
}

function withCache<T>(fn: () => Promise<T>, key: string, revalidate: number) {
	const cached = unstable_cache(fn, [key], { revalidate });
	return async (refresh = false) => (refresh ? fn() : cached());
}

// --- Core implementations ---
async function fetchTemplateCount() {
	await delay(Math.floor(Math.random() * 1500) + 500);
	if (shouldSimulateError(0.15))
		throw new Error('Failed to fetch template count');
	return { total: Math.floor(Math.random() * 141) + 10, row: [] };
}

async function fetchIssuedCertificates() {
	await delay(Math.floor(Math.random() * 1500) + 500);
	if (shouldSimulateError(0.15))
		throw new Error('Failed to fetch issued certificates');
	return { total: Math.floor(Math.random() * 141) + 10, row: [] };
}

async function fetchPendingCertificates() {
	await delay(Math.floor(Math.random() * 1500) + 500);
	if (shouldSimulateError(0.15))
		throw new Error('Failed to fetch pending certificates');
	return { total: Math.floor(Math.random() * 141) + 10, row: [] };
}

export async function getAllTemplates() {
	await delay(Math.floor(Math.random() * 1500) + 500);
	if (shouldSimulateError(0.15))
		throw new Error('Failed to fetch pending all templates');
  
	return [
		{
			id: 'b7f1b7b0-1',
			name: 'Certificate of Achievement',
			preview: '/previews/cert1.png',
			json: 'dbf12a10-9',
			meta: {
				date_created: '2025-01-10T08:30:00Z',
				date_modified: '2025-01-12T15:45:00Z',
				orientation: 1,
				size: { w: 1123, h: 794, label: 'A4 Landscape' },
				tags: ['certificate', 'award', 'education', 'a4'],
				isShared: true,
				author: 'auth-shared-001',
			},
		},
		{
			id: 'b7f1b7b0-2',
			name: 'Business Invoice',
			preview: '/previews/invoice.png',
			json: 'dbf12a10-8',
			meta: {
				date_created: '2025-01-15T10:00:00Z',
				date_modified: '2025-01-16T11:20:00Z',
				orientation: 0,
				size: { w: 794, h: 1123, label: 'A4 Portrait' },
				tags: ['invoice', 'finance', 'business', 'billing'],
				isShared: false,
				author: 'auth-local-001',
			},
		},
		{
			id: 'b7f1b7b0-3',
			name: 'Event Ticket',
			preview: '/previews/ticket.png',
			json: 'dbf12a10-7',
			meta: {
				date_created: '2025-02-01T09:00:00Z',
				date_modified: '2025-02-02T14:15:00Z',
				orientation: 1,
				size: { w: 600, h: 300, label: 'Ticket' },
				tags: ['event', 'ticket', 'entry', 'concert'],
				isShared: true,
				author: 'auth-shared-002',
			},
		},
		{
			id: 'b7f1b7b0-4',
			name: 'Flyer Promo',
			preview: '/previews/flyer.png',
			json: 'dbf12a10-6',
			meta: {
				date_created: '2025-02-05T08:00:00Z',
				date_modified: '2025-02-05T12:00:00Z',
				orientation: 0,
				size: { w: 612, h: 792, label: 'Letter' },
				tags: ['flyer', 'promo', 'marketing', 'advertisement'],
				isShared: false,
				author: 'auth-local-001',
			},
		},
		{
			id: 'b7f1b7b0-5',
			name: 'ID Card',
			preview: '/previews/idcard.png',
			json: 'dbf12a10-5',
			meta: {
				date_created: '2025-02-07T10:00:00Z',
				date_modified: '2025-02-07T10:30:00Z',
				orientation: 1,
				size: { w: 350, h: 200, label: 'ID Card' },
				tags: ['id', 'card', 'identity', 'access'],
				isShared: false,
				author: 'auth-local-001',
			},
		},
		{
			id: 'b7f1b7b0-6',
			name: 'Menu Layout',
			preview: '/previews/menu.png',
			json: 'dbf12a10-4',
			meta: {
				date_created: '2025-02-10T11:00:00Z',
				date_modified: '2025-02-10T12:30:00Z',
				orientation: 0,
				size: { w: 612, h: 1008, label: 'Legal Portrait' },
				tags: ['menu', 'restaurant', 'food', 'design'],
				isShared: true,
				author: 'auth-shared-003',
			},
		},
		{
			id: 'b7f1b7b0-7',
			name: 'Resume Layout',
			preview: '/previews/resume.png',
			json: 'dbf12a10-3',
			meta: {
				date_created: '2025-02-12T09:20:00Z',
				date_modified: '2025-02-13T10:00:00Z',
				orientation: 0,
				size: { w: 794, h: 1123, label: 'A4 Portrait' },
				tags: ['resume', 'cv', 'career', 'profile'],
				isShared: false,
				author: 'auth-local-001',
			},
		},
		{
			id: 'b7f1b7b0-8',
			name: 'Newsletter',
			preview: '/previews/newsletter.png',
			json: 'dbf12a10-2',
			meta: {
				date_created: '2025-02-14T08:15:00Z',
				date_modified: '2025-02-14T09:00:00Z',
				orientation: 0,
				size: { w: 612, h: 792, label: 'Letter' },
				tags: ['newsletter', 'email', 'campaign', 'print'],
				isShared: true,
				author: 'auth-shared-004',
			},
		},
		{
			id: 'b7f1b7b0-9',
			name: 'Poster Layout',
			preview: '/previews/poster.png',
			json: 'dbf12a10-1',
			meta: {
				date_created: '2025-02-18T12:00:00Z',
				date_modified: '2025-02-18T13:00:00Z',
				orientation: 0,
				size: { w: 1200, h: 1800, label: 'Poster' },
				tags: ['poster', 'advertisement', 'art', 'event'],
				isShared: false,
				author: 'auth-local-001',
			},
		},
		{
			id: 'b7f1b7b0-10',
			name: 'Invitation Card',
			preview: '/previews/invite.png',
			json: 'dbf12a10-0',
			meta: {
				date_created: '2025-02-20T14:30:00Z',
				date_modified: '2025-02-20T15:10:00Z',
				orientation: 1,
				size: { w: 600, h: 400, label: 'Invitation' },
				tags: ['invitation', 'wedding', 'party', 'card'],
				isShared: true,
				author: 'auth-shared-005',
			},
		},
	];
}

// --- Exported API (short, with refresh support) ---
export const getTemplateCount = withCache(
	fetchTemplateCount,
	'templateCount',
	600,
); // 10 min
export const getIssuedCertificates = withCache(
	fetchIssuedCertificates,
	'issuedCertificates',
	120,
); // 2 min
export const getPendingCertificates = withCache(
	fetchPendingCertificates,
	'pendingCertificates',
	120,
); // 2 min
