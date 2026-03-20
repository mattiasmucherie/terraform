<script lang="ts">
	import { onMount } from "svelte";

	type ChartPoint = { x: number; y: number };
	type MemberData = { memberId: string; displayName: string; points: ChartPoint[] };

	let { chartData }: { chartData: MemberData[] } = $props();

	const COLORS = [
		"#FFB77D", // primary
		"#FF8C00", // primary-container
		"#D4583A", // error/red
		"#4A9C6D", // success/green
		"#8BA4B8", // martian sky blue-gray
		"#C49A6C", // dust/sand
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
							color: "#9A8878",
							font: { family: "Space Grotesk, sans-serif", size: 11 },
						},
					},
					tooltip: {
						backgroundColor: "#1b1b1b",
						borderColor: "rgba(255,183,125,0.15)",
						borderWidth: 1,
						titleColor: "#F0E6D3",
						bodyColor: "#9A8878",
					},
				},
				scales: {
					x: {
						ticks: { color: "#9A8878", font: { size: 11 } },
						grid: { color: "#272727" },
						title: {
							display: true,
							text: "GAME",
							color: "#9A8878",
							font: { family: "Space Grotesk, sans-serif", size: 10 },
						},
					},
					y: {
						ticks: { color: "#9A8878", font: { size: 11 } },
						grid: { color: "#272727" },
						title: {
							display: true,
							text: "ELO",
							color: "#9A8878",
							font: { family: "Space Grotesk, sans-serif", size: 10 },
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
