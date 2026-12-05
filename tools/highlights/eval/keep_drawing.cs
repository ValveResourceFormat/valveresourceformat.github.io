using System.Collections;
using System.Reflection;
using GUI.Types.GLViewers;

// %ON%: true or false. A parked window is inactive, and an inactive viewer pauses its render loop and prints
// "Paused" over the view. A frame request that never completes keeps it drawing, so window captures show the live
// view with its overlay text. Also hides the FPS text. Scene time still only advances through pause and step.
var flags = BindingFlags.NonPublic | BindingFlags.Static;
var t = typeof(RenderLoopThread);
var list = (IList)t.GetField("FrameRequests", flags).GetValue(null);
var countField = t.GetField("FrameRequestCount", flags);
var requestType = t.GetNestedType("FrameRequest", BindingFlags.NonPublic);
var on = %ON%;
using (((System.Threading.Lock)t.GetField("FrameRequestsLock", flags).GetValue(null)).EnterScope())
{
	if (on && !State.ContainsKey("keep_drawing"))
	{
		var request = System.Activator.CreateInstance(requestType, new object[] { Viewer, long.MaxValue, int.MaxValue, null, null });
		list.Add(request);
		State["keep_drawing"] = request;
	}
	else if (!on && State.TryGetValue("keep_drawing", out var request))
	{
		list.Remove(request);
		State.Remove("keep_drawing");
	}
	countField.SetValue(null, list.Count);
}
GUI.Utils.Settings.Config.DisplayFps = 0;
var signal = t.GetField("renderSignal", flags).GetValue(null);
signal.GetType().GetMethod("Set", System.Type.EmptyTypes).Invoke(signal, null);
return new { count = list.Count };
