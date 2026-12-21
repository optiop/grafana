import { act, render, screen } from 'test/test-utils';

import { setBackendSrv } from '@grafana/runtime';
import { setupMockServer } from '@grafana/test-utils/server';
import { setMockStarredDashboards, setTestFlags } from '@grafana/test-utils/unstable';
import { backendSrv } from 'app/core/services/backend_srv';

import { MegaMenu } from './MegaMenu';
import { customisableNavTree } from './__mocks__/fixtures';

jest.mock('../OrganizationSwitcher/OrganizationSwitcher', () => ({
  OrganizationSwitcher: () => null,
}));

setBackendSrv(backendSrv);
setupMockServer();

// Telopi (PLT-343): fails when an upgrade brings Starred back to the menu.
describe('Telopi menu', () => {
  beforeEach(() => {
    setMockStarredDashboards([]);
  });

  afterEach(async () => {
    await act(async () => {
      setTestFlags({});
    });
  });

  it.each([false, true])('does not list Starred (customizable menu: %s)', async (customizable) => {
    setTestFlags({ 'grafana.customizableMegaMenu': customizable });
    expect(customisableNavTree.some((item) => item.id === 'starred')).toBe(true);

    render(<MegaMenu onClose={() => {}} />, { preloadedState: { navBarTree: customisableNavTree } });

    expect(await screen.findByRole('link', { name: 'Dashboards' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Starred' })).not.toBeInTheDocument();
  });
});
