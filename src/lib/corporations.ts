export const CORPORATIONS: Record<string, string[]> = {
	Base: [
		'CrediCor',
		'EcoLine',
		'Helion',
		'Interplanetary Cinematics',
		'Inventrix',
		'Mining Guild',
		'PhoboLog',
		'Saturn Systems',
		'Teractor',
		'Tharsis Republic',
		'Thorgate',
		'United Nations Mars Initiative'
	],
	'Venus Next': ['Aphrodite', 'Celestic', 'Manutech', 'Morning Star Inc.', 'Viron'],
	Prelude: ['Cheung Shing Mars', 'Point Luna', 'Robinson Industries', 'Valley Trust', 'Vitor'],
	Colonies: ['Aridor', 'Arklight', 'Polyphemos', 'Poseidon', 'Stormcraft Incorporated'],
	Turmoil: ['Lakefront Resorts', 'Pristar', 'Septum Tribus', 'Terralabs Research', 'Utopia Invest'],
	'Prelude 2': [
		'EcoTec',
		'Nirgal Enterprises',
		'Palladin Shipping',
		'Sagitta Frontier Services',
		'Spire'
	],
	Promo: [
		'Arcadian Communities',
		'Astrodrill',
		'Factorum',
		'Kuiper Cooperative',
		'Mons Insurance',
		'Pharmacy Union',
		'Philares',
		'Poldertech Dutch',
		'Recyclon',
		'Splice',
		'Tycho Magnetics'
	],
	'The Moon': [
		'Crescent Research Association',
		'Intragen Sanctuary Headquarters',
		'Luna First Incorporated',
		'Luna Hyperloop Corporation',
		'Luna Trade Federation',
		'Nanotech Industries',
		'Tempest Consultancy',
		'The Archaic Foundation Institute',
		'The Darkside of the Moon Syndicate',
		'The Grand Luna Capital Group'
	],
	Pathfinders: [
		'Adhai High Orbit Constructions',
		'Ambient',
		'Aurorai',
		'Bio-Sol',
		'Chimera',
		'Collegium Copernicus',
		'Gagarin Mobile Base',
		'Habitat Marte',
		'Mars Direct',
		'Mars Frontier Alliance',
		'Mars Maths',
		'Martian Insurance Group',
		'Mind Set Mars',
		'Odyssey',
		'Planet PR',
		'Polaris',
		'Ringcom',
		'Robin Haulings',
		'Sistemas Seebeck',
		'SolBank',
		'Soylent Seedling Systems',
		'Steelaris'
	],
	Community: [
		'Agricola Inc',
		'Athena',
		'Curiosity II',
		'Eris',
		'Incite',
		'Junk Ventures',
		'Midas',
		'Playwrights',
		'Project Workshop',
		'United Nations Mission One'
	],
	Underworld: [
		'Aeron Genomics',
		'Anubis Securities',
		'Arborist Collective',
		'Ares Media',
		'Demetron Labs',
		'Hadesphere',
		'Hecate Speditions',
		'Henkei Genetics',
		'Jenson-Boyle & Co',
		'Keplertec',
		'Kingdom of Tauraro',
		'Voltagon'
	]
};

export const ALL_CORPORATIONS = Object.entries(CORPORATIONS).flatMap(([expansion, corps]) =>
	corps.map((name) => ({ name, expansion }))
);
