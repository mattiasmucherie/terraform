<script lang="ts">
	import { onMount } from "svelte";

	type ChartPoint = { x: number; y: number };
	type MemberData = { memberId: string; displayName: string; points: ChartPoint[] };

	let { chartData }: { chartData: MemberData[] } = $props();

	const COLORS = [
		"#ff9062", // primary
		"#ff793e", // primary-container
		"#D4583A", // error/red
		"#ffd709", // secondary/yellow
		"#8BA4B8", // steel blue
		"#C49A6C", // amber/sand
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
						backgroundColor: "#140d09",
						borderColor: "rgba(255,144,98,0.15)",
						borderWidth: 1,
						titleColor: "#feede7",
						bodyColor: "#9A8878",
					},
				},
				scales: {
					x: {
						ticks: { color: "#9A8878", font: { size: 11 } },
						grid: { color: "#221915" },
						title: {
							display: true,
							text: "GAME",
							color: "#9A8878",
							font: { family: "Space Grotesk, sans-serif", size: 10 },
						},
					},
					y: {
						ticks: { color: "#9A8878", font: { size: 11 } },
						grid: { color: "#221915" },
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
