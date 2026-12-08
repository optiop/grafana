package navtreeimpl

import (
	"testing"

	"github.com/stretchr/testify/require"

	"github.com/grafana/grafana/pkg/services/navtree"
)

func TestTelopiAppsAtRoot(t *testing.T) {
	t.Run("moves More apps' apps to the top level and removes the section", func(t *testing.T) {
		rum := &navtree.NavLink{Id: "plugin-page-optiop-telopirum-app", Text: "Telopi RUM", SortWeight: navtree.WeightPlugin}
		other := &navtree.NavLink{Id: "plugin-page-other-app", Text: "Other", SortWeight: navtree.WeightPlugin}
		root := &navtree.NavTreeRoot{Children: []*navtree.NavLink{
			{Id: navtree.NavIDDashboards, SortWeight: navtree.WeightDashboard},
			{Id: navtree.NavIDAlerting, SortWeight: navtree.WeightAlerting},
			{Id: navtree.NavIDApps, Text: "More apps", SortWeight: navtree.WeightApps, Children: []*navtree.NavLink{rum, other}},
			{Id: navtree.NavIDCfg, SortWeight: navtree.WeightConfig},
		}}

		telopiAppsAtRoot(root)
		root.Sort()

		require.Nil(t, root.FindById(navtree.NavIDApps))
		ids := make([]string, 0, len(root.Children))
		for _, c := range root.Children {
			ids = append(ids, c.Id)
		}
		require.Equal(t, []string{
			navtree.NavIDDashboards,
			navtree.NavIDAlerting,
			"plugin-page-optiop-telopirum-app",
			"plugin-page-other-app",
			navtree.NavIDCfg,
		}, ids)
	})

	t.Run("leaves a menu without More apps unchanged", func(t *testing.T) {
		root := &navtree.NavTreeRoot{Children: []*navtree.NavLink{{Id: navtree.NavIDDashboards}}}
		telopiAppsAtRoot(root)
		require.Len(t, root.Children, 1)
	})
}
