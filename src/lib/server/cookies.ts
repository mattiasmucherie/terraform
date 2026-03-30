import type { Cookies } from "@sveltejs/kit";

const COOKIE_NAME = "rooms";
const MAX_AGE = 365 * 24 * 60 * 60;

const COOKIE_OPTIONS = {
	httpOnly: true,
	path: "/",
	sameSite: "lax" as const,
	maxAge: MAX_AGE,
};

export function getRoomNames(cookies: Cookies): string[] {
	const raw = cookies.get(COOKIE_NAME);
	if (!raw) return [];
	try {
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
	} catch {
		return [];
	}
}

export function addRoomName(cookies: Cookies, name: string): void {
	const names = getRoomNames(cookies);
	if (!names.includes(name)) {
		names.push(name);
	}
	cookies.set(COOKIE_NAME, JSON.stringify(names), COOKIE_OPTIONS);
}
