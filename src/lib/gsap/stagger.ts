import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { browser } from '$app/environment';

if (browser) {
	gsap.registerPlugin(ScrollTrigger);
}

interface StaggerOptions {
	selector: string;
	y?: number;
	x?: number;
	opacity?: number;
	duration?: number;
	delay?: number;
	staggerDelay?: number;
	ease?: string;
	scrollTrigger?: ScrollTrigger.Vars | boolean;
}

export function stagger(node: HTMLElement, options: StaggerOptions) {
	if (!browser) return { destroy() {} };

	const {
		selector,
		y = 20,
		x = 0,
		opacity = 0,
		duration = 0.5,
		delay = 0,
		staggerDelay = 0.08,
		ease = 'power2.out',
		scrollTrigger
	} = options;

	const children = node.querySelectorAll(selector);
	if (children.length === 0) return { destroy() {} };

	const vars: gsap.TweenVars = {
		y,
		x,
		opacity,
		duration,
		delay,
		ease,
		stagger: staggerDelay
	};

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

	const tween = gsap.from(children, vars);

	return {
		destroy() {
			tween.scrollTrigger?.kill();
			tween.kill();
		}
	};
}
