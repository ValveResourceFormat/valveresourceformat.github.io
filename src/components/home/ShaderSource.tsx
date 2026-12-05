import type { ReactNode } from 'react';

/** Shader source in the format the viewer reconstructs; the shader itself is made up. */
const SOURCE = `HEADER
{
	Description = "HLX Shader";
	DevShader = true;
	Version = 3;
}

MODES
{
	Default();
	Forward(S_MODE_FORWARD);
	Depth(S_MODE_DEPTH);
	ToolsVis(S_MODE_TOOLS_VIS);
	ToolsWireframe(S_MODE_TOOLS_WIREFRAME);
}

FEATURES
{
	Feature( F_RENDER_BACKFACES, 0..1, "2-Sided Rendering" );
	Feature( F_TRANSLUCENT, 0..1, "Translucency" );
	Feature( F_ALPHA_TEST, 0..1, "Translucency" );
	Feature( F_SPECULAR_CUBE_MAP, 0..1, "Specular" );
	Feature( F_ENABLE_CLOAK, 0..1, "Cloak" );
	Feature( F_MORPH_SUPPORTED, 0..1, "Morph" );
	Feature( F_HEV_SUIT, 0..1, "Hazardous Environments" );
	Feature( F_CROWBAR, 0..1, "Rise and Shine" );
	Feature( F_GRAVITY_GLOVES, 0..1, "Russells" );
	Feature( F_RESONANCE_CASCADE, 0..1, "Unforeseen Consequences" );
	Feature( F_EPISODE, 0..2 (0="None", 1="One", 2="Two"), "Episodes" );
	Feature( F_COUNT_TO_THREE, 0..2, "Not Supported" );
	Feature( F_DECOMPILED, 0..1, "s2v.app" );
	FeatureRule( Requires( F_CROWBAR, F_HEV_SUIT ), "Wear the suit" );
}

COMMON
{
	#include "system.fxc"
	#include "hlx.fxc"
}

VS
{
	StaticCombo( S_TOOLS_ENABLED, 0..1 );
	StaticCombo( S_MODE_FORWARD, 0..1 );
	StaticCombo( S_MODE_DEPTH, 0..1 );
	StaticCombo( S_TRANSLUCENT, F_TRANSLUCENT );
	StaticCombo( S_ALPHA_TEST, F_ALPHA_TEST );
	StaticCombo( S_MORPH_SUPPORTED, F_MORPH_SUPPORTED );
	StaticCombo( S_HEV_SUIT, F_HEV_SUIT );
	StaticCombo( S_RESONANCE_CASCADE, F_RESONANCE_CASCADE );
	StaticComboRule( Allow1( S_TRANSLUCENT, S_ALPHA_TEST ) );
	DynamicCombo( D_BLEND_WEIGHT_COUNT, 0..4 );
	DynamicCombo( D_MORPH, 0..1 );
	DynamicCombo( D_HEADCRAB_COUNT, 0..3 );
	DynamicComboRule( Requires( D_MORPH, S_MORPH_SUPPORTED ) );
	DynamicComboRule( Requires( D_HEADCRAB_COUNT, S_HEV_SUIT ) );

	#if (S_RESONANCE_CASCADE == 1)
		BoolAttribute(PrepareForUnforeseenConsequences, true);
	#endif
}
`;

/** Strings, combo names, then directives, call names and block names. */
const TOKEN =
	/(?<string>"[^"]*")|(?<combo>\b[FSD]_[A-Z0-9_]+\b)|#\w+|\b[A-Za-z]\w*(?=\()|^[A-Z]+$/gm;

function TokenClass(match: RegExpMatchArray) {
	if (match.groups?.string) {
		return 'hljs-string';
	}

	if (match.groups?.combo) {
		return 'hljs-built_in';
	}

	return 'hljs-keyword';
}

function Highlight(source: string) {
	const nodes: ReactNode[] = [];
	let end = 0;

	for (const match of source.matchAll(TOKEN)) {
		nodes.push(source.slice(end, match.index));
		nodes.push(
			<span key={match.index} className={TokenClass(match)}>
				{match[0]}
			</span>,
		);
		end = match.index + match[0].length;
	}

	nodes.push(source.slice(end));

	return nodes;
}

interface ShaderSourceProps {
	/** Describes the frame to screen readers, which skip the code. */
	label: string;
	className: string;
}

/** Shader source that the stylesheet scrolls down and back inside a highlight frame. */
export function ShaderSource({ label, className }: ShaderSourceProps) {
	return (
		<figure
			className={`hl-frame shader-source ${className}`}
			aria-label={label}
		>
			<pre aria-hidden="true">
				<code>{Highlight(SOURCE)}</code>
			</pre>
		</figure>
	);
}
