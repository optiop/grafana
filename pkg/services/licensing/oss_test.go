package licensing

import (
	"testing"

	"github.com/stretchr/testify/require"

	"github.com/grafana/grafana/pkg/setting"
)

func TestOSSLicensingService_LicenseURL(t *testing.T) {
	l := &OSSLicensingService{Cfg: &setting.Cfg{AppSubURL: "/grafana"}}

	require.Equal(t, "/grafana/admin/upgrading", l.LicenseURL(true))
	// Telopi: the licence text, not Grafana's product page (PLT-346).
	require.Equal(t, "https://github.com/optiop/grafana/blob/HEAD/LICENSE", l.LicenseURL(false))
}
