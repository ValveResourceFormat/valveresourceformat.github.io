using System.Linq;
using GUI.Types.GLViewers;

// Selects the scene nodes of map entities, so their outlines and the helpers of their classes are drawn.
// %HAMMER_IDS%: comma-separated hammeruniqueid values, each of exactly one entity.
var world = ((GLWorldViewer)Viewer).LoadedWorld;
Viewer.Selection.Clear();
foreach (var hammerId in "%HAMMER_IDS%".Split(','))
{
	var entity = world.Entities.Single(e => e.GetStringProperty("hammeruniqueid") == hammerId);
	Viewer.Selection.Toggle(Renderer.FindNode(entity));
}

return 0;
