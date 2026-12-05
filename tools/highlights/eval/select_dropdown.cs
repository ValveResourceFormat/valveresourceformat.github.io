using System.Linq;
using System.Windows.Forms;

// Selects the item %ITEM% in the sidebar dropdown that lists it. Runs on the UI thread.
ComboBox Find(Control c)
{
	if (c is ComboBox box && box.Items.Cast<object>().Any(i => i.ToString() == @"%ITEM%"))
	{
		return box;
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
var combo = Find(Tab);
combo.SelectedIndex = combo.Items.Cast<object>().Select(i => i.ToString()).ToList().IndexOf(@"%ITEM%");
return combo.SelectedItem.ToString();
