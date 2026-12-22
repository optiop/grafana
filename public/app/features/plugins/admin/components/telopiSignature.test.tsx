import { render, screen } from 'test/test-utils';

import { PluginSignatureStatus } from '@grafana/data';

import { getCatalogPluginMock } from '../mocks/mockHelpers';

import { PluginDetailsSignature } from './PluginDetailsSignature';

// Telopi (PLT-351): no warning from Grafana Labs on our own plugins, only on others without a signature.
describe('Signature warning on plugin pages', () => {
  it.each([
    ['optiop-telopi-app', 0],
    ['someone-else-app', 1],
  ])('%s', (id, warnings) => {
    render(<PluginDetailsSignature plugin={getCatalogPluginMock({ id, signature: PluginSignatureStatus.missing })} />);
    expect(screen.queryAllByText('Invalid plugin signature')).toHaveLength(warnings);
  });
});
