// Package tab: renders the thumbnails the file list shows now. Runs on the UI thread.
var tv = (GUI.Types.PackageViewer.TreeViewWithSearchResults)Tab.Controls["TreeViewWithSearchResults"];
_ = tv.UpdateLargeImageListIconsAsync(tv.ThumbnailRenderTokenSource.Token);
return 0;
