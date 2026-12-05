using System.Reflection;

// Whether texture streaming of this tab ran short of video memory, which makes it hold smaller mips than the view needs.
var streaming = Viewer.RendererContext.TextureStreaming;
var field = streaming.GetType().GetField("loggedLowVideoMemory", BindingFlags.NonPublic | BindingFlags.Instance);
return (bool)field.GetValue(streaming);
