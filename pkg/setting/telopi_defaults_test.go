package setting

import (
	"testing"

	"github.com/stretchr/testify/require"
)

// Telopi's image does not contain the standalone Canvas plugin, so Canvas must
// load from Grafana's own source, or customers lose the panel (TELOPI.md).
func TestTelopiCanvasIsLoadedFromCore(t *testing.T) {
	cfg := NewCfg()
	require.NoError(t, cfg.Load(CommandLineArgs{HomePath: "../../"}))
	require.Equal(t, "false", cfg.PluginSettings["canvas"]["as_external"])
}
