package pluginsources

import (
	"os"
	"path/filepath"
	"slices"
	"strings"

	"github.com/Masterminds/semver/v3"

	"github.com/grafana/grafana/pkg/plugins"
	"github.com/grafana/grafana/pkg/plugins/log"
	"github.com/grafana/grafana/pkg/plugins/manager/sources"
	"github.com/grafana/grafana/pkg/setting"
)

// telopiNewestCopies leaves out one copy of each plugin that is both in the plugins folder (installed)
// and in the bundled folder (part of the image): the bundled copy when the installed one is newer or is the version
// the settings pin (telopiPinnedVersions), and the installed copy otherwise.
//
// Telopi: upstream always takes the installed copy. A Grafana that once downloaded its data sources
// would keep those old copies for good, however new the image is (TELOPI.md, "Plugins in the image").
func telopiNewestCopies(srcs []*sources.LocalSource, installedDir, bundledDir string, pins map[string]string, logger log.Logger) []*sources.LocalSource {
	type copyOf struct {
		path    string
		version *semver.Version
	}
	installed, bundled := map[string]copyOf{}, map[string]copyOf{}
	for _, src := range srcs {
		for _, path := range src.Paths() {
			id, version := telopiPluginVersion(path)
			if version == nil {
				continue
			}
			switch filepath.Dir(path) {
			case filepath.Clean(installedDir):
				installed[id] = copyOf{path, version}
			case filepath.Clean(bundledDir):
				bundled[id] = copyOf{path, version}
			}
		}
	}

	skip := map[string]bool{}
	for id, b := range bundled {
		i, both := installed[id]
		if !both {
			continue
		}
		if i.version.GreaterThan(b.version) || i.version.Original() == pins[id] {
			skip[b.path] = true
			continue
		}
		skip[i.path] = true
		logger.Info("Using the plugin in the image, not the installed copy", "pluginId", id, "version", b.version, "installedVersion", i.version)
	}

	kept := make([]*sources.LocalSource, 0, len(srcs))
	for _, src := range srcs {
		if paths := src.Paths(); len(paths) == 1 && skip[paths[0]] {
			continue
		}
		kept = append(kept, src)
	}
	return kept
}

// telopiPinnedVersions are the versions the settings name, by plugin id: plugins.preinstall, which Grafana also
// downloads, and plugins.telopi_pinned, for plugins put on the disk before Grafana starts. The latter wins.
func telopiPinnedVersions(cfg *setting.Cfg) map[string]string {
	pins := map[string]string{}
	for _, p := range append(slices.Clone(cfg.PreinstallPluginsAsync), cfg.PreinstallPluginsSync...) {
		pins[p.ID] = p.Version
	}
	if cfg.Raw == nil {
		return pins
	}
	for _, p := range strings.Split(cfg.Raw.Section("plugins").Key("telopi_pinned").String(), ",") {
		if id, version, ok := strings.Cut(p, "@"); ok {
			pins[strings.TrimSpace(id)] = strings.TrimSpace(version)
		}
	}
	return pins
}

// telopiPluginVersion reads the id and version of the plugin in dir. The version is nil when dir holds
// no plugin Grafana can read or its version is not a semantic one: such a copy is left as it is.
func telopiPluginVersion(dir string) (string, *semver.Version) {
	for _, file := range []string{filepath.Join(dir, "dist", "plugin.json"), filepath.Join(dir, "plugin.json")} {
		// The folder comes from Grafana's own settings.
		// nolint:gosec
		f, err := os.Open(file)
		if err != nil {
			continue
		}
		data, err := plugins.ReadPluginJSON(f)
		_ = f.Close()
		if err != nil {
			continue
		}
		version, err := semver.NewVersion(data.Info.Version)
		if err != nil {
			return data.ID, nil
		}
		return data.ID, version
	}
	return "", nil
}
