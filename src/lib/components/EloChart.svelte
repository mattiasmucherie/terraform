<script lang="ts">
	import { onMount } from "svelte";

	type ChartPoint = { x: number; y: number };
	type MemberData = { memberId: string; displayName: string; points: ChartPoint[] };

	let { chartData }: { chartData: MemberData[] } = $props();

	const COLORS = [
		"#e07b39",
		"#4a9c6d",
		"#6b9bc4",
		"#c4a03a",
		"#9a6bc4",
		"#c1440e",
	];

	let canvas: HTMLCanvasElement;

	onMount(async () => {
		if (!chartData.length) return;

		const {
			Chart,
			LineController,
			LineElement,
			PointElement,
			LinearScale,
			CategoryScale,
			Tooltip,
			Legend,
		} = await import("chart.js");

		Chart.register(
			LineController,
			LineElement,
			PointElement,
			LinearScale,
			CategoryScale,
			Tooltip,
			Legend,
		);

		const maxX = Math.max(...chartData.flatMap((m) => m.points.map((p) => p.x)));
		const labels = Array.from({ length: maxX }, (_, i) => String(i + 1));

		new Chart(canvas, {
			type: "line",
			data: {
				labels,
				datasets: chartData.map((member, i) => ({
					label: member.displayName,
					data: labels.map((_, idx) => {
						const point = member.points.find((p) => p.x === idx + 1);
						return point ? point.y : null;
					}),
					borderColor: COLORS[i % COLORS.length],
					backgroundColor: COLORS[i % COLORS.length] + "20",
					borderWidth: 2,
					pointRadius: 4,
					tension: 0.3,
					spanGaps: true,
				})),
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: {
					legend: {
						labels: {
							color: "#9a8878",
							font: { family: "monospace", size: 11 },
						},
					},
					tooltip: {
						backgroundColor: "#1a1108",
						borderColor: "#2a1f14",
						borderWidth: 1,
						titleColor: "#f0e6d3",
						bodyColor: "#9a8878",
					},
				},
				scales: {
					x: {
						ticks: { color: "#9a8878", font: { size: 11 } },
						grid: { color: "#2a1f14" },
						title: {
							display: true,
							text: "GAME",
							color: "#9a8878",
							font: { family: "monospace", size: 10 },
						},
					},
					y: {
						ticks: { color: "#9a8878", font: { size: 11 } },
						grid: { color: "#2a1f14" },
						title: {
							display: true,
							text: "ELO",
							color: "#9a8878",
							font: { family: "monospace", size: 10 },
						},
					},
				},
			},
		});
	});
</script>

<div class="chart-wrap">
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	.chart-wrap {
		position: relative;
		height: 280px;
	}
</style>
