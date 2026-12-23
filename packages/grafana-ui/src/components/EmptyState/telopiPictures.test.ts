import { readFileSync } from 'fs';
import { join } from 'path';

import { createTheme } from '@grafana/data';

const TELOPI_BLUE = '#4e80ee';
const root = join(__dirname, '../../../../..');

// Telopi (PLT-351): no Grafana character and no orange markers.
// These fail when an upgrade restores upstream's pictures or colours.
describe('Telopi pictures and markers', () => {
  it.each([
    'packages/grafana-ui/src/components/EmptyState/GrotCTA/grot-cta.svg',
    'packages/grafana-ui/src/components/EmptyState/GrotCompleted/grot-completed.svg',
    'packages/grafana-ui/src/components/EmptyState/GrotNotFound/grot-not-found.svg',
    // eslint-disable-next-line @grafana/no-restricted-img-srcs -- read from the source, not shown
    'public/img/grot-news.svg',
  ])('%s is drawn by Telopi', (file) => {
    const svg = readFileSync(join(root, file), 'utf8').toLowerCase();
    const colours = new Set(svg.match(/#[0-9a-f]{3,8}\b/g));

    expect(svg).toContain(TELOPI_BLUE);
    // Upstream's drawings use many more colours than the few of our mark.
    expect(colours.size).toBeLessThanOrEqual(4);
  });

  it.each([
    ['dark', TELOPI_BLUE],
    ['light', '#3871dc'],
  ] as const)('marks what is selected in blue in the %s theme', (mode, border) => {
    const { action, gradients } = createTheme({ colors: { mode } }).colors;
    const marker = `linear-gradient(${TELOPI_BLUE}, ${TELOPI_BLUE})`;

    expect(gradients).toEqual({ brandHorizontal: marker, brandVertical: marker });
    expect(action.selectedBorder).toBe(border);
  });

  // This flag swaps the dark and light themes for new ones, whose markers are orange. Before it goes on,
  // here or upstream, change visual_refresh_dark.json and visual_refresh_light.json too.
  it('keeps the visual refresh themes off', () => {
    const registry = readFileSync(join(root, 'pkg/services/featuremgmt/registry.go'), 'utf8');
    const flag = registry.split('"grafana.visualDesignRefresh"')[1]?.split('Name:')[0];

    expect(flag).toMatch(/Expression:\s+"false"/);
  });

  it('keeps warnings orange', () => {
    expect(createTheme().colors.warning.main).toBe('#ff9900');
  });
});
