using System.Linq;

// Removes every map entity of one class from the world, with its scene nodes.
// %CLASSNAME%: the classname of the entities.
var system = Renderer.EntitySystem;
var matching = system.Entities.Where(e => e.Classname == "%CLASSNAME%").ToList();
if (matching.Count == 0)
{
	throw new System.InvalidOperationException("No entity has the classname %CLASSNAME%.");
}

foreach (var entity in matching)
{
	system.Remove(entity);
}

return matching.Count;
