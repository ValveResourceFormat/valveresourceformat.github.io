using System.Collections.Generic;
using System.Linq;
using System.Windows.Forms;

// Blanks the saved camera field of the tab it runs on. When %DIFFERS% is true, the tab shows a stock map in the light
// take and a workshop map in the dark take, so it also makes their sidebar and sub tabs match. Runs on the UI thread.
// %THEME%: light or dark. %DIFFERS%: true or false.
var theme = "%THEME%";
var differs = %DIFFERS%;
var removed = 0;
var all = new List<Control>();
void Walk(Control c)
{
	all.Add(c);
	foreach (Control child in c.Controls)
	{
		Walk(child);
	}
}
Walk(Tab);

void RemoveNodes(TreeNodeCollection nodes, string[] texts)
{
	foreach (var node in nodes.Cast<TreeNode>().ToList())
	{
		if (texts.Contains(node.Text))
		{
			nodes.Remove(node);
			removed++;
		}
		else
		{
			RemoveNodes(node.Nodes, texts);
		}
	}
}

if (differs)
{
	var removeTexts = theme == "light" ? new[] { "Bombsite A blast flow map", "Bombsite B blast flow map" } : new[] { "blocksound" };
	foreach (var tree in all.OfType<TreeView>())
	{
		var before = removed;
		RemoveNodes(tree.Nodes, removeTexts);
		var treeRemoved = removed - before;
		if (treeRemoved > 0)
		{
			tree.Parent.Parent.Height -= treeRemoved * tree.ItemHeight;
		}
	}

	if (theme == "light")
	{
		foreach (var tabs in all.OfType<TabControl>())
		{
			foreach (var page in tabs.TabPages.Cast<TabPage>().Where(p => p.Text == "PULSE GRAPH").ToList())
			{
				tabs.TabPages.Remove(page);
			}
		}
	}
}

foreach (var combo in all.OfType<ComboBox>().Where(c => c.Text.StartsWith("Camera at")))
{
	combo.Items.Clear();
	combo.Text = "";
}
return 0;
