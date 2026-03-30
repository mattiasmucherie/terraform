import { redirect } from "@sveltejs/kit";
import type { LayoutServerLoad } from "./$types";
import { getRoomNames } from "$lib/server/cookies";

export const load: LayoutServerLoad = async (event) => {
	const names = getRoomNames(event.cookies);
	if (!names.includes(event.params.name)) {
		redirect(302, "/");
	}
};
