using System.Linq;
using GUI.Types.GLViewers;
using ValveResourceFormat.Renderer.SceneNodes;

// Restarts the animation of one map entity from its first frame. It then holds its last frame instead of looping.
// %HAMMER_ID%: the hammeruniqueid of the entity.
var world = ((GLWorldViewer)Viewer).LoadedWorld;
var entity = world.Entities.Single(e => e.GetStringProperty("hammeruniqueid") == "%HAMMER_ID%");
var node = (ModelSceneNode)Renderer.FindNode(entity);
var controller = node.AnimationController;
controller.Looping = false;
controller.SetAnimation(controller.ActiveAnimation, 0f);
return 0;
