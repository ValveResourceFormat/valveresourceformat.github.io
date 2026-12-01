import { SITE_URL } from '../../../build/site.ts';

const API_URL = `${SITE_URL}ValveResourceFormat/api/`;

export function CodeSample() {
	return (
		<div className="code-sample">
			<span className="hljs-language">C#</span>
			<pre className="hljs">
				<code>
					<span className="hljs-comment">// Open package and read a file</span>
					{'\n'}
					<span className="hljs-keyword">using var</span>
					{' package = '}
					<span className="hljs-keyword">new</span>{' '}
					<a
						className="hljs-built_in"
						href="https://github.com/ValveResourceFormat/ValvePak/blob/master/ValvePak/ValvePak/Package.cs"
					>
						Package
					</a>
					{'();\npackage.'}
					<span className="hljs-built_in">Read</span>(
					<span className="hljs-string">"pak01_dir.vpk"</span>
					{');\n\n'}
					<span className="hljs-keyword">var</span>
					{' packageEntry = package.'}
					<span className="hljs-built_in">FindEntry</span>(
					<span className="hljs-string">"textures/debug.vtex_c"</span>
					{');\npackage.'}
					<span className="hljs-built_in">ReadEntry</span>
					{'(packageEntry, '}
					<span className="hljs-keyword">out var</span>
					{' rawFile);\n\n'}
					<span className="hljs-comment">// Read file as a resource</span>
					{'\n'}
					<span className="hljs-keyword">using</span>
					{' var ms = '}
					<span className="hljs-keyword">new</span>{' '}
					<span className="hljs-built_in">MemoryStream</span>
					{'(rawFile);\n'}
					<span className="hljs-keyword">using</span>
					{' var resource = '}
					<span className="hljs-keyword">new</span>{' '}
					<a
						className="hljs-built_in"
						href={`${API_URL}ValveResourceFormat.Resource.html`}
					>
						Resource
					</a>
					{'();\nresource.'}
					<a
						className="hljs-built_in"
						href={`${API_URL}ValveResourceFormat.Resource.html#ValveResourceFormat_Resource_Read_System_IO_Stream_System_Boolean_System_Boolean_`}
					>
						Read
					</a>
					{'(ms);\n\nDebug.'}
					<span className="hljs-built_in">Assert</span>(resource.
					<span className="hljs-built_in">ResourceType</span>
					{' == '}
					<a
						className="hljs-built_in"
						href={`${API_URL}ValveResourceFormat.ResourceType.html`}
					>
						ResourceType
					</a>
					{'.Texture);\n\n'}
					<span className="hljs-comment">// Get a png from the texture</span>
					{'\n'}
					<span className="hljs-keyword">var</span>
					{' texture = ('}
					<a
						className="hljs-built_in"
						href={`${API_URL}ValveResourceFormat.ResourceTypes.Texture.html`}
					>
						Texture
					</a>
					{')resource.DataBlock;\n'}
					<span className="hljs-keyword">using var</span>
					{' bitmap = texture.'}
					<a
						className="hljs-built_in"
						href={`${API_URL}ValveResourceFormat.ResourceTypes.Texture.html#ValveResourceFormat_ResourceTypes_Texture_GenerateBitmap_System_UInt32_ValveResourceFormat_ResourceTypes_Texture_CubemapFace_System_UInt32_ValveResourceFormat_TextureDecoders_TextureCodec_`}
					>
						GenerateBitmap
					</a>
					{'();\n'}
					<span className="hljs-keyword">var</span>
					{' png = TextureExtract.'}
					<a
						className="hljs-built_in"
						href={`${API_URL}ValveResourceFormat.IO.TextureExtract.html#ValveResourceFormat_IO_TextureExtract_ToPngImage_SkiaSharp_SKBitmap_`}
					>
						ToPngImage
					</a>
					{'(bitmap);\n\nFile.'}
					<span className="hljs-built_in">WriteAllBytes</span>(
					<span className="hljs-string">"image.png"</span>, png);
				</code>
			</pre>
		</div>
	);
}
