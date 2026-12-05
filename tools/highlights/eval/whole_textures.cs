using System.Collections;
using System.Reflection;

// Makes the streamed textures this tab has drawn hold their whole mip chains, or returns every texture to demand streaming.
// Demand streaming picks a mip from the mesh's UV density, which leaves some textures soft.
// A tab keeps whole chains while it is hidden, so turn this off before leaving the tab.
// %ON%: true or false.
var streaming = Viewer.RendererContext.TextureStreaming;
var streams = (IList)streaming.GetType().GetField("streams", BindingFlags.NonPublic | BindingFlags.Instance).GetValue(streaming);
var on = %ON%;
var whole = 0;
foreach (var stream in streams)
{
	var type = stream.GetType();
	var drawn = (float)type.GetField("SmoothedDemandPixels").GetValue(stream) > 0f;
	type.GetField("NeedsWholeChain").SetValue(stream, on && drawn);
	if (on && drawn)
	{
		whole++;
	}
}

return whole;
