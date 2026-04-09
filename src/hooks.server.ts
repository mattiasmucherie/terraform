import { env } from '$env/dynamic/private';
import type { Handle } from '@sveltejs/kit';

const REQUIRED = ['DATABASE_URL', 'COOKIE_SECRET', 'ORIGIN'] as const;
const missing = REQUIRED.filter((key) => !env[key]);
if (missing.length > 0) {
	throw new Error(`Missing required env vars: ${missing.join(', ')}`);
}

export const handle: Handle = async ({ event, resolve }) => {
	return resolve(event);
};
