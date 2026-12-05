using System.Windows.Forms;

// Blanks the saved camera field of the tab it runs on. Runs on the UI thread.
void Blank(Control control)
{
	if (control is ComboBox combo && combo.Text.StartsWith("Camera at"))
	{
		combo.Items.Clear();
		combo.Text = "";
	}

	foreach (Control child in control.Controls)
	{
		Blank(child);
	}
}

Blank(Tab);
return 0;
