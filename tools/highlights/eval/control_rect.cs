using System.Windows.Forms;

// The rectangle of a control relative to the window's top left, and optionally collapses the first panel of the
// split container around it. The control is the tab's GL view. %COLLAPSE%: true or false. Runs on the UI thread.
bool Wanted(Control c) => c.GetType().Name == "GLControl";
Control Find(Control c)
{
	if (Wanted(c) && c.Visible)
	{
		return c;
	}
	foreach (Control child in c.Controls)
	{
		var found = Find(child);
		if (found != null)
		{
			return found;
		}
	}
	return null;
}
var control = Find(Tab);
if (%COLLAPSE%)
{
	var parent = control.Parent;
	while (parent is not SplitContainer)
	{
		parent = parent.Parent;
	}
	((SplitContainer)parent).Panel1Collapsed = true;
	MainForm.PerformLayout();
}
var p = control.PointToScreen(System.Drawing.Point.Empty);
var f = MainForm.PointToScreen(System.Drawing.Point.Empty);
return new { x = p.X - f.X, y = p.Y - f.Y, w = control.Width, h = control.Height };
