using System.Windows.Forms;

// Package tab: goes to the folder %FOLDER% as typing it into the path box and pressing Enter does, scrolls the tree
// so the folder has six rows above it, shows the file list as thumbnails and clears the selection.
// Returns the list view's window handle. Runs on the UI thread.
var tv = (GUI.Types.PackageViewer.TreeViewWithSearchResults)Tab.Controls["TreeViewWithSearchResults"];
MainForm.mainTabs.SelectedTab = Tab;
tv.searchTextBox.Text = "%FOLDER%";
tv.OnSearchTextBoxKeyDown(tv.searchTextBox, new KeyEventArgs(Keys.Enter));
var tree = tv.mainTreeView;
var top = tree.SelectedNode;
for (var i = 0; i < 6 && top?.PrevVisibleNode != null; i++)
{
	top = top.PrevVisibleNode;
}
tree.TopNode = top;
tv.gridRadioButton.Checked = true;
tv.mainListView.SelectedIndices.Clear();
return (long)tv.mainListView.Handle;
