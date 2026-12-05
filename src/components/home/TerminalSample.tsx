import { Fragment } from 'react';

/** An option name; a lone dash is a value. */
const OPTION = /^--?[a-z]/;

function Argument({ word }: { word: string }) {
	if (OPTION.test(word)) {
		return <span className="hljs-keyword">{word}</span>;
	}

	return word;
}

/** Space-separated arguments with the option names coloured. */
function Arguments({ children }: { children: string }) {
	const words = children.split(' ');

	return words.map((word, index) => (
		<Fragment key={index}>
			{' '}
			<Argument word={word} />
		</Fragment>
	));
}

function Command({ children }: { children: string }) {
	return (
		<>
			<span className="terminal-prompt">$ </span>
			<span className="hljs-built_in">Source2Viewer-CLI</span>
			<Arguments>{children}</Arguments>
			{'\n'}
		</>
	);
}

export function TerminalSample() {
	return (
		<figure
			className="terminal-sample"
			aria-label="Example Source2Viewer-CLI session"
		>
			<div className="terminal-bar">
				<span className="terminal-dots" aria-hidden="true" />
				<span className="terminal-title">Source2Viewer-CLI</span>
			</div>
			<pre className="hljs">
				<code>
					<Command>-i pak01_dir.vpk --vpk_list -f maps/</Command>
					<span className="terminal-output">
						{`  maps/ar_baggage.vjs_c CRC:0067601afc size:12230
  ...
`}
					</span>
					{'\n'}
					<Command>-i pak01_dir.vpk -f maps/ar_baggage.vjs_c -o -</Command>
					<span className="terminal-output">
						{`  --- maps/ar_baggage.js
  import { Instance } from "cs_script/point_script";
  ...
`}
					</span>
					{'\n'}
					<Command>-i pak01_dir.vpk -f maps/ -d -o out --quiet</Command>
					<span className="terminal-output">{'  --- Wrote 28 files\n'}</span>
					{'\n'}
					<Command>-i pak01_dir.vpk --vpk_search ammo -e vdata_c</Command>
					<span className="terminal-output">
						{'  scripts/weapons.vdata_c\n'}
					</span>
					{'\n'}
					<Command>{'-i pak01_dir.vpk -f models/chicken/ \\'}</Command>
					{'     '}
					<Arguments>-o gltf --gltf_export_format glb --quiet</Arguments>
					{'\n'}
					<span className="terminal-output">{'  --- Wrote 13 files'}</span>
				</code>
			</pre>
		</figure>
	);
}
