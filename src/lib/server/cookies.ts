import type { Cookies } from "@sveltejs/kit";
import { createHmac } from "node:crypto";
import { env } from "$env/dynamic/private";

const COOKIE_NAME = "rooms";
const MAX_AGE = 365 * 24 * 60 * 60;

const COOKIE_OPTIONS = {
	httpOnly: true,
	path: "/",
	sameSite: "lax" as const,
	maxAge: MAX_AGE,
};

function getSecret(): string {
	const secret = env.COOKIE_SECRET;
	if (!secret) throw new Error("COOKIE_SECRET is not set");
	return secret;
}

function sign(payload: string): string {
	const sig = createHmac("sha256", getSecret()).update(payload).digest("hex");
	return `${payload}.${sig}`;
}

function verify(raw: string): string | null {
	const dotIndex = raw.lastIndexOf(".");
	if (dotIndex === -1) return null;
	const payload = raw.slice(0, dotIndex);
	const sig = raw.slice(dotIndex + 1);
	const expected = createHmac("sha256", getSecret()).update(payload).digest("hex");
	if (sig !== expected) return null;
	return payload;
}

export function getRoomNames(cookies: Cookies): string[] {
	const raw = cookies.get(COOKIE_NAME);
	if (!raw) return [];
	const payload = verify(raw);
	if (!payload) return [];
	try {
		const parsed = JSON.parse(payload);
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
	cookies.set(COOKIE_NAME, sign(JSON.stringify(names)), COOKIE_OPTIONS);
}
