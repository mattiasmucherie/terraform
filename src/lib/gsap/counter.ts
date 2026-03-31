import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { browser } from "$app/environment";

if (browser) {
	gsap.registerPlugin(ScrollTrigger);
}

interface CounterOptions {
	target: number;
	duration?: number;
	decimals?: number;
	prefix?: string;
	suffix?: string;
	scrollTrigger?: ScrollTrigger.Vars | boolean;
}

export function counter(node: HTMLElement, options: CounterOptions) {
	if (!browser) return { destroy() {}, update(o: CounterOptions) {} };

	const {
		target,
		duration = 1.2,
		decimals = 0,
		prefix = "",
		suffix = "",
		scrollTrigger,
	} = options;

	const obj = { val: 0 };
	const snap = decimals === 0 ? 1 : Math.pow(10, -decimals);

	const format = (n: number) => {
		const str = decimals > 0
			? n.toFixed(decimals)
			: String(Math.round(n));
		return `${prefix}${str}${suffix}`;
	};

	node.textContent = format(0);

	const tweenVars: gsap.TweenVars = {
		val: target,
		duration,
		ease: "power2.out",
		snap: { val: snap },
		onUpdate: () => {
			node.textContent = format(obj.val);
		},
	};

	if (scrollTrigger) {
		tweenVars.scrollTrigger = scrollTrigger === true
			? { trigger: node, start: "top 85%", toggleActions: "play none none none" }
			: { trigger: node, start: "top 85%", toggleActions: "play none none none", ...scrollTrigger };
	}

	const tween = gsap.to(obj, tweenVars);

	return {
		destroy() {
			tween.scrollTrigger?.kill();
			tween.kill();
		},
		update(newOptions: CounterOptions) {
			gsap.to(obj, {
				val: newOptions.target,
				duration: newOptions.duration ?? 0.6,
				ease: "power2.out",
				snap: { val: snap },
				onUpdate: () => {
					node.textContent = format(obj.val);
				},
			});
		},
	};
}
