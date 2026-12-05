// Draws the texture tab with texture pixel %X%, %Y% at the centre of the 1920x1080 view at zoom %SCALE%, and
// writes the BGRA pixels to %OUT%. Runs on the GL thread.
Viewer.TextureScale = %SCALE%f;
Viewer.TextureScaleOld = %SCALE%f;
Viewer.Position = new System.Numerics.Vector2(%X%f * %SCALE%f - 960f, %Y%f * %SCALE%f - 540f);
Viewer.PositionOld = Viewer.Position;
Viewer.TextureScaleChangeTime = 10f;
Viewer.InvalidateRender();
Viewer.Draw(false);
byte[] px = null;
var size = Viewer.ReadWindowPixels(ref px);
System.IO.File.WriteAllBytes(@"%OUT%", px);
return new { w = size.Value.Width, h = size.Value.Height };
