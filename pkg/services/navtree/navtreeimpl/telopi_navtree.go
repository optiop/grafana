package navtreeimpl

import "github.com/grafana/grafana/pkg/services/navtree"

// telopiAppsAtRoot moves every app plugin that Grafana would put under "More
// apps" to the top level of the menu, beside Dashboards and Alerting, and
// drops the then empty "More apps" section. Telopi installs its own app
// plugins (optiop/telopi-rum and those after it) and shows each as a
// first-class entry of the menu, never one level down.
//
// Apps keep their own weight (navtree.WeightPlugin unless configured), so
// they follow Grafana's own sections and come before Administration and
// Help, in the order Grafana added them. An app whose section is configured
// ([navigation.app_sections] or Grafana's own defaults) is not under "More
// apps" and so stays where it is.
//
// Telopi's change: see TELOPI.md, "Menu".
func telopiAppsAtRoot(treeRoot *navtree.NavTreeRoot) {
	var appsNode *navtree.NavLink
	for _, child := range treeRoot.Children {
		if child.Id == navtree.NavIDApps {
			appsNode = child
			break
		}
	}
	if appsNode == nil {
		return
	}
	treeRoot.RemoveSection(appsNode)
	for _, app := range appsNode.Children {
		treeRoot.AddSection(app)
	}
}
