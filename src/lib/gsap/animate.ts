import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { browser } from '$app/environment';

if (browser) {
	gsap.registerPlugin(ScrollTrigger);
}

interface AnimateOptions {
	y?: number;
	x?: number;
	opacity?: number;
	scale?: number;
	duration?: number;
	delay?: number;
	ease?: string;
	scrollTrigger?: ScrollTrigger.Vars | boolean;
}

export function animate(node: HTMLElement, options: AnimateOptions) {
	if (!browser) return { destroy() {} };

	const {
		y = 20,
		x = 0,
		opacity = 0,
		scale,
		duration = 0.6,
		delay = 0,
		ease = 'power2.out',
		scrollTrigger
	} = options;

	const vars: gsap.TweenVars = {
		y,
		x,
		opacity,
		duration,
		delay,
		ease
	};

	if (scale !== undefined) vars.scale = scale;

	if (scrollTrigger) {
		vars.scrollTrigger =
			scrollTrigger === true
				? { trigger: node, start: 'top 80%', toggleActions: 'play none none none' }
				: {
						trigger: node,
						start: 'top 80%',
						toggleActions: 'play none none none',
						...scrollTrigger
					};
	}

	const tween = gsap.from(node, vars);

	return {
		destroy() {
			tween.scrollTrigger?.kill();
			tween.kill();
		}
	};
}
