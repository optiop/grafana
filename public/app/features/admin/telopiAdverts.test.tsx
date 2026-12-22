import { render, screen, waitFor } from 'test/test-utils';

import { PluginType, type DataSourceSettings } from '@grafana/data';
import { GrafanaEdition } from '@grafana/data/internal';
import { config } from '@grafana/runtime';
import { getFooterLinks } from 'app/core/components/Footer/Footer';
import { EntityNotFound } from 'app/core/components/PageNotFound/EntityNotFound';
import IRMCard from 'app/features/alerting/unified/home/IRMCard';
import SyntheticMonitoringCard from 'app/features/alerting/unified/home/SyntheticMonitoringCard';
import { CloudInfoBox as DataSourceCloudInfoBox } from 'app/features/datasources/components/CloudInfoBox';
import { getMockDataSource } from 'app/features/datasources/mocks/dataSourcesMocks';
import { buildNavModel } from 'app/features/datasources/state/navModel';
import { CloudInfoBox as GitSyncCloudInfoBox } from 'app/features/provisioning/Shared/CloudInfoBox';

import { EnterpriseAuthFeaturesCard } from './EnterpriseAuthFeaturesCard';
import { UpgradePage } from './UpgradePage';

const mockGetItem = jest.fn().mockResolvedValue(null);
jest.mock('@grafana/runtime/internal', () => ({
  ...jest.requireActual('@grafana/runtime/internal'),
  useUserStorage: () => ({ getItem: mockGetItem, setItem: jest.fn() }),
}));

jest.mock('./ServerStats', () => ({ ServerStats: () => <div>server stats</div> }));

// Telopi (PLT-346): the open source build must not advertise Grafana Cloud or Enterprise.
// These fail when an upgrade restores upstream's behaviour.
describe('Telopi shows no Grafana Labs adverts', () => {
  const prometheus: DataSourceSettings = { ...getMockDataSource(), type: 'prometheus', version: 1, readOnly: false };

  beforeAll(() => {
    config.buildInfo.edition = GrafanaEdition.OpenSource;
  });

  it.each([
    ['enterprise authentication card', <EnterpriseAuthFeaturesCard key="auth" page="users" />],
    ['alerting IRM card', <IRMCard key="irm" />],
    ['alerting Synthetic Monitoring card', <SyntheticMonitoringCard key="sm" />],
    ['data source Cloud box', <DataSourceCloudInfoBox key="ds" dataSource={prometheus} />],
    ['Git Sync Cloud box', <GitSyncCloudInfoBox key="git" />],
  ])('hides the %s', async (_, advert) => {
    render(
      <>
        <div>page</div>
        {advert}
      </>
    );

    // Dismissable cards decide after reading the user storage
    await waitFor(() => expect(screen.getByText('page')).toBeInTheDocument());
    expect(screen.queryByText(/cloud|enterprise|learn more/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('adds no Permissions, Insights and Cache tabs to data sources', () => {
    const { children } = buildNavModel(prometheus, {
      meta: {
        id: 'prometheus',
        name: 'Prometheus',
        type: PluginType.datasource,
        module: '',
        baseUrl: '',
        info: {
          author: { name: '' },
          description: '',
          links: [],
          logos: { large: '', small: '' },
          screenshots: [],
          updated: '',
          version: '',
        },
      },
    });

    expect(children?.map(({ text }) => text)).toEqual(['Settings']);
  });

  it('shows only the statistics on the Stats and license page', () => {
    render(<UpgradePage navModel={{ main: { text: 'Stats' }, node: { text: 'Stats' } }} />);

    expect(screen.getByText('server stats')).toBeInTheDocument();
    expect(screen.queryByText(/enterprise|free trial/i)).not.toBeInTheDocument();
  });

  it("does not send people to Grafana's community from a page that is not found", () => {
    render(<EntityNotFound />);

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Back to Home' })).toBeInTheDocument();
  });

  it('links only to the documentation in the footer and help menu', () => {
    expect(getFooterLinks().map(({ id }) => id)).toEqual(['documentation']);
  });
});
