// Draws the graph tab with its view at %X%, %Y% (pixels) and zoom %SCALE%, and writes the BGRA pixels to %OUT%.
// Runs on the GL thread: a parked graph window does not repaint on its own.
var g = (GUI.Types.GLViewers.GLGraphViewer)Viewer;
g.Position = new System.Numerics.Vector2(%X%f, %Y%f);
g.TextureScale = %SCALE%f;
g.TextureScaleChangeTime = 10f;
g.Draw(false);
g.Draw(false);
using var bmp = g.ReadWindowPixels();
System.IO.File.WriteAllBytes(@"%OUT%", bmp.Bytes);
return new { w = bmp.Width, h = bmp.Height };
