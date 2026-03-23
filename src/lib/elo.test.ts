import { describe, it, expect } from 'vitest';
import { elo } from './elo';

describe('elo', () => {
	it('2 equal players, clear winner — winner gains, loser loses by same amount', () => {
		const result = elo([1000, 1000], [10, 0]);
		expect(result[0]).toBeCloseTo(1016);
		expect(result[1]).toBeCloseTo(984);
	});

	it('2 equal players, tie — both ELOs unchanged', () => {
		const result = elo([1000, 1000], [5, 5]);
		expect(result[0]).toBeCloseTo(1000);
		expect(result[1]).toBeCloseTo(1000);
	});

	it('all zero VP (NaN path → score=0.5) — both ELOs unchanged', () => {
		const result = elo([1000, 1000], [0, 0]);
		expect(result[0]).toBeCloseTo(1000);
		expect(result[1]).toBeCloseTo(1000);
	});

	it('favourite wins (higher ELO) — gains less than equal case', () => {
		const result = elo([1200, 1000], [10, 0]);
		const gain = result[0] - 1200;
		expect(gain).toBeGreaterThan(0);
		expect(gain).toBeLessThan(16); // equal case gain is 16
	});

	it('upset (lower ELO wins) — winner gains more than equal case', () => {
		const result = elo([1000, 1200], [10, 0]);
		const gain = result[0] - 1000;
		expect(gain).toBeGreaterThan(16); // equal case gain is 16
	});

	it('3 players, one clear winner — winner > mid > loser', () => {
		const result = elo([1000, 1000, 1000], [15, 10, 5]);
		expect(result[0]).toBeGreaterThan(result[1]);
		expect(result[1]).toBeGreaterThan(result[2]);
	});
	it('3 players, three way tie — all ELOs unchanged', () => {
		const result = elo([1000, 1000, 1000], [10, 10, 10]);
		expect(result[0]).toBeCloseTo(1000);
		expect(result[1]).toBeCloseTo(1000);
		expect(result[2]).toBeCloseTo(1000);
	});

	it('output length matches input', () => {
		expect(elo([1000, 1000, 1000], [10, 5, 1]).length).toBe(3);
	});

	it('ELO sum is conserved (zero-sum)', () => {
		const players = [1000, 1000, 1200];
		const result = elo(players, [15, 10, 5]);
		const sumIn = players.reduce((a, b) => a + b, 0);
		const sumOut = result.reduce((a, b) => a + b, 0);
		expect(sumOut).toBeCloseTo(sumIn);
	});
});

describe('elo position mode', () => {
	it('same finish order, different margins → identical deltas', () => {
		const a = elo([1000, 1000], [50, 10], 'position');
		const b = elo([1000, 1000], [11, 10], 'position');
		expect(a[0]).toBeCloseTo(b[0]);
		expect(a[1]).toBeCloseTo(b[1]);
	});

	it('2 equal players, winner gains same as vp clear win (same K applies)', () => {
		const result = elo([1000, 1000], [10, 0], 'position');
		expect(result[0]).toBeCloseTo(1016);
		expect(result[1]).toBeCloseTo(984);
	});

	it('3 players, same order different margins → same deltas', () => {
		const a = elo([1000, 1000, 1000], [100, 50, 1], 'position');
		const b = elo([1000, 1000, 1000], [30, 20, 19], 'position');
		expect(a[0]).toBeCloseTo(b[0]);
		expect(a[1]).toBeCloseTo(b[1]);
		expect(a[2]).toBeCloseTo(b[2]);
	});

	it('ELO sum is conserved in position mode', () => {
		const players = [1000, 1000, 1200];
		const result = elo(players, [15, 10, 5], 'position');
		const sumIn = players.reduce((a, b) => a + b, 0);
		const sumOut = result.reduce((a, b) => a + b, 0);
		expect(sumOut).toBeCloseTo(sumIn);
	});

	it('vp mode default is unchanged', () => {
		const withDefault = elo([1000, 1000], [10, 0]);
		const withVP = elo([1000, 1000], [10, 0], 'vp');
		expect(withDefault[0]).toBeCloseTo(withVP[0]);
		expect(withDefault[1]).toBeCloseTo(withVP[1]);
	});
});
