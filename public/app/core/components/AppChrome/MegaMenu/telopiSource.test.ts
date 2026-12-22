import { config } from '@grafana/runtime';

import { Branding } from '../../Branding/Branding';
import { getSourceUrl } from '../../Footer/Footer';

import { getEnrichedHelpItem } from './utils';

// Telopi (PLT-310): Grafana is AGPL-3.0 and Telopi changes it, so everyone who
// uses it must be able to find the source of what runs. These fail when an
// upgrade removes the way there, or brings Grafana's name back as the app's.
describe('Telopi source link and name', () => {
  const { commit } = config.buildInfo;

  afterEach(() => {
    config.buildInfo.commit = commit;
  });

  it("links to the build's own commit in the help menu", () => {
    config.buildInfo.commit = 'abc1234';

    expect(getEnrichedHelpItem({ id: 'help', text: 'Help' }).children).toContainEqual(
      expect.objectContaining({ text: 'Source code', url: 'https://github.com/optiop/grafana/tree/abc1234' })
    );
  });

  it('links to the repository when the version is hidden', () => {
    config.buildInfo.commit = '';

    expect(getSourceUrl()).toBe('https://github.com/optiop/grafana');
  });

  it('is called Telopi', () => {
    expect(Branding.AppTitle).toBe('Telopi');
    expect(Branding.LoginTitle).toBe('Welcome to Telopi');
  });
});
