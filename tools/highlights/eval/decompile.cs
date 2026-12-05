// Decompiles the tab's resource as Decompile & export does and writes the main file to %OUT%.
var resource = (ValveResourceFormat.Resource)FileViewer.GetType()
	.GetField("resource", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance).GetValue(FileViewer);
using var file = ValveResourceFormat.IO.FileExtract.Extract(resource, GuiContext);
System.IO.File.WriteAllBytes(@"%OUT%", file.Data);
return new { name = file.FileName, bytes = file.Data.Length };
