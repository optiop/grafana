package pluginsources

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/require"

	"github.com/grafana/grafana/pkg/plugins/config"
	"github.com/grafana/grafana/pkg/plugins/manager/sources"
	"github.com/grafana/grafana/pkg/setting"
)

func TestTelopiNewestCopyWins(t *testing.T) {
	installed, bundled := t.TempDir(), t.TempDir()
	add := func(dir, id, version string) string {
		t.Helper()
		path := filepath.Join(dir, id)
		require.NoError(t, os.MkdirAll(path, 0o750))
		plugin := fmt.Sprintf(`{"id": %q, "name": %q, "type": "app", "info": {"version": %q}}`, id, id, version)
		require.NoError(t, os.WriteFile(filepath.Join(path, "plugin.json"), []byte(plugin), 0o600))
		return path
	}

	add(installed, "older", "13.2.6")
	add(installed, "same", "1.0.0")
	add(bundled, "newer", "0.9.0")
	add(bundled, "pinned-older", "2.0.0")
	noVersion := filepath.Join(installed, "no-version")
	require.NoError(t, os.MkdirAll(noVersion, 0o750))
	want := []string{
		noVersion,
		add(installed, "newer", "0.10.0"),
		add(installed, "pinned-older", "1.0.0"),
		add(installed, "only-installed", "1.0.0"),
		add(installed, "unknown", "%VERSION%"),
		add(bundled, "older", "13.10.0"),
		add(bundled, "only-bundled", "1.0.0"),
		add(bundled, "same", "1.0.0"),
		add(bundled, "unknown", "1.0.0"),
	}

	cfg := &setting.Cfg{
		StaticRootPath:         t.TempDir(),
		PreinstallPluginsAsync: []setting.InstallPlugin{{ID: "pinned-older", Version: "1.0.0"}, {ID: "older"}},
	}
	s := ProvideService(cfg, &config.PluginManagementCfg{PluginsPaths: []string{installed, bundled}})
	var got []string
	for _, src := range s.List(context.Background())[1:] {
		local, ok := src.(*sources.LocalSource)
		require.True(t, ok)
		got = append(got, local.Paths()...)
	}
	require.ElementsMatch(t, want, got)
}

func TestTelopiPinnedVersions(t *testing.T) {
	// The environment variable only works because conf/defaults.ini names the setting.
	t.Setenv("GF_PLUGINS_TELOPI_PINNED", "loki@13.2.0, optiop-telopi-app@0.4.0,no-version,")
	cfg, err := setting.NewCfgFromArgs(setting.CommandLineArgs{HomePath: "../../../.."})
	require.NoError(t, err)
	cfg.PreinstallPluginsAsync = []setting.InstallPlugin{{ID: "loki", Version: "13.1.0"}, {ID: "tempo", Version: "13.5.1"}}
	cfg.PreinstallPluginsSync = nil

	require.Equal(t, map[string]string{"loki": "13.2.0", "tempo": "13.5.1", "optiop-telopi-app": "0.4.0"}, telopiPinnedVersions(cfg))
}
