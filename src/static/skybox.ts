const SvgNamespace = 'http://www.w3.org/2000/svg';
const SkyboxTileSize = 128;
const SkyboxLineHeight = 13;
const SkyboxWaveDelay = 60;
const ReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const FlipTiming = {
	duration: 700,
	easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)',
};

interface ToolTexture {
	name: string;
	/** Red, green and blue, 0 to 255. */
	color: number[];
}

interface SkyboxFace {
	element: HTMLElement;
	svg: SVGSVGElement;
	/** The `text` of the cloned pattern, redrawn for each tool texture. */
	label: SVGTextElement;
}

interface SkyboxTile {
	element: HTMLElement;
	/** The front and back of the tile; each flip shows the other one. */
	faces: SkyboxFace[];
	name: string;
	flips: number;
}

/** Direction the tile turns around, as a rotation axis in the plane of the tile. */
interface FlipAxis {
	x: number;
	y: number;
}

const VerticalAxis: FlipAxis = { x: 0, y: 1 };

// The labels and colors Source 2 Viewer generates for tools materials and triggers
const ToolTextures: ToolTexture[] = [
	{ name: 'post process volume', color: [0, 254, 186] },
	{ name: 'audio blocker', color: [0, 232, 203] },
	{ name: 'audio modifier', color: [37, 189, 252] },
	{ name: 'camera clip', color: [40, 152, 153] },
	{ name: 'climb', color: [0, 0, 0] },
	{ name: 'nav walkable', color: [25, 120, 0] },
	{ name: 'fog volume', color: [197, 0, 255] },
	{ name: 'no nav clip', color: [211, 59, 33] },
	{ name: 'sky vis blocker', color: [93, 195, 255] },
	{ name: 'conveyor', color: [0, 254, 58] },
	{ name: 'func occluder', color: [161, 178, 255] },
	{ name: 'spawn volume', color: [255, 128, 0] },
	{ name: 'block los', color: [0, 0, 255] },
	{ name: 'block bullets', color: [255, 130, 5] },
	{ name: 'block light', color: [110, 150, 12] },
	{ name: 'block sound', color: [116, 148, 2] },
	{ name: 'clip', color: [211, 58, 33] },
	{ name: 'control clip', color: [210, 32, 173] },
	{ name: 'creature clip', color: [219, 93, 8] },
	{ name: 'fog', color: [150, 146, 145] },
	{ name: 'grenade clip', color: [185, 255, 18] },
	{ name: 'ignore npc', color: [186, 109, 156] },
	{ name: 'invisible', color: [254, 141, 193] },
	{ name: 'ladder', color: [254, 152, 123] },
	{ name: 'light probe volume', color: [255, 200, 16] },
	{ name: 'light volume boundary', color: [115, 191, 255] },
	{ name: 'nav clip', color: [197, 8, 166] },
	{ name: 'nodraw', color: [252, 217, 35] },
	{ name: 'nodraw grate', color: [178, 251, 35] },
	{ name: 'npc clip', color: [140, 32, 210] },
	{ name: 'occluder', color: [112, 228, 37] },
	{ name: 'player clip', color: [197, 0, 123] },
	{ name: 'precipitation', color: [141, 191, 224] },
	{ name: 'render portal', color: [0, 254, 254] },
	{ name: 'skip', color: [37, 189, 252] },
	{ name: 'skybox', color: [178, 224, 252] },
	{ name: 'skybox occluder', color: [203, 177, 252] },
	{ name: 'slide', color: [210, 142, 32] },
	{ name: 'teleport clip', color: [1, 152, 164] },
	{ name: 'trigger', color: [255, 156, 0] },
	{ name: 'vis blocker', color: [93, 195, 255] },
	{ name: 'trigger once', color: [255, 156, 0] },
	{ name: 'trigger multiple', color: [255, 156, 0] },
	{ name: 'trigger push', color: [70, 200, 255] },
	{ name: 'trigger teleport', color: [190, 120, 255] },
	{ name: 'trigger hurt', color: [255, 80, 70] },
	{ name: 'trigger gravity', color: [70, 200, 255] },
	{ name: 'trigger catapult', color: [70, 200, 255] },
	{ name: 'trigger changelevel', color: [100, 220, 110] },
	{ name: 'trigger autosave', color: [100, 220, 110] },
	{ name: 'trigger look', color: [255, 230, 140] },
	{ name: 'trigger soundscape', color: [0, 232, 203] },
	{ name: 'buyzone', color: [150, 230, 70] },
	{ name: 'bomb target', color: [255, 90, 130] },
	{ name: 'hostage rescue', color: [90, 230, 220] },
	{ name: 'regenerate', color: [100, 220, 110] },
	{ name: 'water', color: [40, 120, 255] },
	{ name: 'trigger resonance cascade', color: [255, 170, 40] },
	{ name: 'hlx', color: [255, 128, 0] },
	{ name: 'crowbar', color: [190, 40, 30] },
	{ name: 'headcrab clip', color: [214, 196, 150] },
	{ name: 'combine clip', color: [70, 110, 140] },
	{ name: 'rise and shine', color: [40, 60, 80] },
	{ name: 'the cake is a lie', color: [255, 255, 255] },
	{ name: 'companion cube', color: [255, 150, 200] },
	{ name: 'aperture science', color: [235, 235, 235] },
	{ name: 'lambda', color: [255, 140, 0] },
	{ name: 'xpaw', color: [99, 161, 255] },
	{ name: 'the end is never', color: [0, 0, 0] },
];

function DrawToolTexture(face: SkyboxFace, texture: ToolTexture) {
	const label = face.label;
	// A missing x attribute means 0
	const x = label.getAttribute('x') ?? '0';
	const words = texture.name.toUpperCase().split(' ');
	let y =
		Number(label.getAttribute('y')) -
		((words.length - 1) * SkyboxLineHeight) / 2;

	label.replaceChildren();

	for (const word of words) {
		const line = document.createElementNS(SvgNamespace, 'tspan');
		line.setAttribute('x', x);
		line.setAttribute('y', String(y));
		line.textContent = word;
		label.append(line);
		y += SkyboxLineHeight;
	}

	face.svg.style.setProperty('--tool-color', `rgb(${texture.color.join(' ')})`);
}

function PickRandomTexture(currentName: string) {
	let texture: ToolTexture;

	do {
		texture = ToolTextures[Math.floor(Math.random() * ToolTextures.length)];
	} while (texture.name === currentName);

	return texture;
}

function GetFlipTransform(axis: FlipAxis, angle: number) {
	return `rotate3d(${axis.x}, ${axis.y}, 0, ${angle}deg)`;
}

function IsFlipping(tile: SkyboxTile) {
	for (const animation of tile.element.getAnimations({ subtree: true })) {
		const progress = animation.effect?.getComputedTiming().progress;

		if (progress === undefined) {
			continue;
		}

		// Once the eased progress reaches 1 the face is flat and only its overshoot remains
		if (progress === null || progress < 1) {
			return true;
		}
	}

	return false;
}

function FlipSkyboxTile(
	tile: SkyboxTile,
	texture: ToolTexture,
	axis: FlipAxis = VerticalAxis,
) {
	if (texture.name === tile.name) {
		return;
	}

	const outgoing = tile.faces[tile.flips % 2];
	tile.flips++;
	tile.name = texture.name;

	const incoming = tile.faces[tile.flips % 2];

	DrawToolTexture(incoming, texture);

	const outgoingEnd = GetFlipTransform(axis, 180);
	const incomingStart = GetFlipTransform(axis, -180);
	const incomingEnd = GetFlipTransform(axis, 0);

	outgoing.element.style.transform = outgoingEnd;
	incoming.element.style.transform = incomingEnd;

	if (ReducedMotion.matches) {
		return;
	}

	for (const animation of tile.element.getAnimations({ subtree: true })) {
		animation.cancel();
	}

	outgoing.element.animate(
		{ transform: [incomingEnd, outgoingEnd] },
		FlipTiming,
	);
	incoming.element.animate(
		{ transform: [incomingStart, incomingEnd] },
		FlipTiming,
	);
}

function CreateFilter(
	audio: AudioContext,
	type: BiquadFilterType,
	frequency: number,
	q: number,
	output: AudioNode,
) {
	const filter = audio.createBiquadFilter();
	filter.type = type;
	filter.frequency.value = frequency;
	filter.Q.value = q;
	filter.connect(output);

	return filter;
}

function CreateNoiseBuffer(audio: AudioContext) {
	const noise = audio.createBuffer(1, audio.sampleRate * 0.1, audio.sampleRate);
	const samples = noise.getChannelData(0);

	for (let i = 0; i < samples.length; i++) {
		samples[i] = Math.random() * 2 - 1;
	}

	return noise;
}

function PlayTick(
	audio: AudioContext,
	noise: AudioBuffer,
	filters: AudioNode[],
	time: number,
	level: number,
	decay: number,
) {
	const source = audio.createBufferSource();
	source.buffer = noise;

	const envelope = audio.createGain();
	envelope.gain.setValueAtTime(level, time);
	envelope.gain.setTargetAtTime(0, time, decay);
	source.connect(envelope);

	for (const filter of filters) {
		envelope.connect(filter);
	}

	source.start(time);
	source.stop(time + decay * 6);
}

function PlayFlipSound(
	audio: AudioContext,
	noise: AudioBuffer,
	volume: number,
	time: number,
) {
	const pitch = 0.95 + Math.random() * 0.1;

	const output = audio.createGain();
	output.gain.value = volume;
	output.connect(audio.destination);

	const filters = [
		CreateFilter(audio, 'highpass', 2000, 1, output),
		CreateFilter(audio, 'bandpass', 2750 * pitch, 2, output),
		CreateFilter(audio, 'bandpass', 6000 * pitch, 2, output),
	];

	const secondTickTime = time + 0.026 + Math.random() * 0.008;

	PlayTick(audio, noise, filters, time, 0.7, 0.006);
	PlayTick(audio, noise, filters, secondTickTime, 1, 0.012);
}

/** Makes the page's skybox element flip its tiles on hover, click and at random. */
export function InitSkybox() {
	const skybox = document.querySelector('.skybox');
	const pattern = skybox?.querySelector('pattern');

	if (skybox instanceof HTMLElement && pattern) {
		StartSkybox(skybox, pattern);
	}
}

function StartSkybox(skybox: HTMLElement, pattern: SVGPatternElement) {
	const tiles = new Map<string, SkyboxTile>();
	let hoveredCell = '';
	let waveName = 'skybox';
	let audio: AudioContext | null = null;
	let noise: AudioBuffer | null = null;
	let flipTimer: ReturnType<typeof setInterval> | undefined;
	let tileSize = 0;
	let columns = 0;
	let rows = 0;

	function FitTiles() {
		columns = Math.max(1, Math.round(skybox.clientWidth / SkyboxTileSize));
		// Whole device pixels keep tile edges from blending into their neighbours, the last column is cut off by a few pixels
		tileSize =
			Math.ceil((skybox.clientWidth / columns) * devicePixelRatio) /
			devicePixelRatio;
		rows = Math.ceil(skybox.clientHeight / tileSize);

		skybox.style.setProperty('--tile-size', `${tileSize}px`);
		pattern.setAttribute(
			'patternTransform',
			`scale(${tileSize / SkyboxTileSize})`,
		);
	}

	new ResizeObserver(FitTiles).observe(skybox);

	function GetTile(column: number, row: number): SkyboxTile {
		const cell = `${column},${row}`;
		let tile = tiles.get(cell);

		if (tile) {
			return tile;
		}

		const element = document.createElement('div');
		element.className = 'skybox-tile';
		element.style.setProperty('--column', String(column));
		element.style.setProperty('--row', String(row));

		const faces: SkyboxFace[] = [];

		for (let i = 0; i < 2; i++) {
			const faceElement = document.createElement('div');
			faceElement.className = 'skybox-face';

			const svg = document.createElementNS(SvgNamespace, 'svg');
			svg.setAttribute('viewBox', `0 0 ${SkyboxTileSize} ${SkyboxTileSize}`);

			for (const child of pattern.children) {
				svg.append(child.cloneNode(true));
			}

			const label = svg.querySelector('text');

			if (!label) {
				throw new Error('The skybox pattern has no text label');
			}

			faceElement.append(svg);
			element.append(faceElement);
			faces.push({ element: faceElement, svg, label });
		}

		skybox.append(element);
		tile = { element, faces, name: 'skybox', flips: 0 };
		tiles.set(cell, tile);

		return tile;
	}

	function FlipIdleCell(column: number, row: number) {
		const tile = GetTile(column, row);

		if (!IsFlipping(tile)) {
			FlipSkyboxTile(tile, PickRandomTexture(tile.name));
		}
	}

	function GetCellAt(e: MouseEvent) {
		const bounds = skybox.getBoundingClientRect();
		const column = Math.floor((e.clientX - bounds.left) / tileSize);
		const row = Math.floor((e.clientY - bounds.top) / tileSize);

		return { column, row };
	}

	skybox.addEventListener('pointermove', (e) => {
		// No cells exist until the skybox has a size
		if (tileSize === 0) {
			return;
		}

		const { column, row } = GetCellAt(e);
		const cell = `${column},${row}`;

		if (cell === hoveredCell) {
			return;
		}

		hoveredCell = cell;
		FlipIdleCell(column, row);
	});

	skybox.addEventListener('click', (e) => {
		if (tileSize === 0) {
			return;
		}

		if (!audio || !noise) {
			audio = new AudioContext();
			noise = CreateNoiseBuffer(audio);
		}

		void audio.resume();

		const origin = GetCellAt(e);
		const texture = PickRandomTexture(waveName);
		waveName = texture.name;

		for (let row = 0; row < rows; row++) {
			for (let column = 0; column < columns; column++) {
				const offsetX = column - origin.column;
				const offsetY = row - origin.row;
				const distance = Math.hypot(offsetX, offsetY);

				let axis: FlipAxis | undefined;

				if (Math.abs(offsetY) > Math.abs(offsetX)) {
					axis = { x: -Math.sign(offsetY), y: 0 };
				} else if (offsetX !== 0) {
					axis = { x: 0, y: Math.sign(offsetX) };
				}

				setTimeout(
					() => FlipSkyboxTile(GetTile(column, row), texture, axis),
					distance * SkyboxWaveDelay,
				);
			}
		}

		const farthestColumn = Math.max(origin.column, columns - 1 - origin.column);
		const farthestRow = Math.max(origin.row, rows - 1 - origin.row);
		const rings = Math.ceil(Math.hypot(farthestColumn, farthestRow)) + 1;
		const start = audio.currentTime;

		for (let ring = 0; ring < rings; ring++) {
			const volume = 0.05 * (1 - ring / rings);
			const time = start + (ring * SkyboxWaveDelay) / 1000;
			PlayFlipSound(audio, noise, volume, time);
		}
	});

	function FlipRandomCell() {
		if (document.hidden) {
			return;
		}

		FlipIdleCell(
			Math.floor(Math.random() * columns),
			Math.floor(Math.random() * rows),
		);
	}

	new IntersectionObserver((entries) => {
		clearInterval(flipTimer);

		if (entries[0].isIntersecting && !ReducedMotion.matches) {
			flipTimer = setInterval(FlipRandomCell, 2000);
		}
	}).observe(skybox);

	skybox.addEventListener('pointerleave', () => {
		hoveredCell = '';
	});
}
