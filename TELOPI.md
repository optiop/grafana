# Telopi Grafana

Optiop's fork of [grafana/grafana](https://github.com/grafana/grafana), built into the Telopi Grafana image.
Telopi is based on **Grafana releases**, never on upstream `main`.

## Branches

| Branch        | Purpose |
|---------------|---------|
| `main`        | Untouched mirror of upstream `grafana/grafana` `main`. Never commit here. |
| `telopi-X.Y`  | Upstream release tag `vX.Y.Z` + Telopi commits (CI, branding, features). The newest one is the default branch. |

Upstream CI workflows are removed on `telopi-*` branches; only `.github/workflows/telopi-*.yml` live there.

## Branding

Taken from telopi.com (logo `icon.svg`, brand blue `#4e80ee`). Everything Telopi-specific lives in:

| File | What |
|------|------|
| `public/img/telopi_icon.svg` | Logo: sidebar, login page, loading screen |
| `public/img/telopi_fav32.png`, `telopi_apple-touch-icon.png`, `telopi_mask_icon.svg` | Browser icons (rendered from the logo) |
| `public/app/core/components/Branding/Branding.tsx` | Logo, app title `Telopi`, login title, login background |
| `pkg/api/index.go` | Tab title, favicon and loading logo served by the backend |
| `public/views/index.html`, `public/views/error.html` | Mask icon colour and loader/error texts |
| `public/img/grafana_icon.svg`, `public/img/icons/mono/grafana.svg`, `packages/grafana-ui/src/components/PageLoader/grafana_icon.svg` | Grafana's icon, replaced by Telopi's mark under the same names, so every place that draws it changes at once |
| `public/img/icons/mono/telopi.svg`, `packages/grafana-ui/src/components/Icon/utils.ts` | The icon named `grafana` is read from a file of our own name. Browsers keep icons for a year, so under the old name people went on seeing Grafana's logo, on `/swagger` for example |
| `public/app/features/dashboard/components/PublicDashboard/`, `public/app/features/dashboard-scene/solo/SoloPanelPageLogo.tsx` | "Powered by Telopi" on shared, full screen (kiosk) and embedded dashboards |
| `pkg/services/contexthandler/model/model.go`, `pkg/middleware/recovery.go` | Tab title of the error page |
| `public/views/swagger.html`, `public/img/browserconfig.xml` | Title and icons of the API page (`/swagger`), without Grafana Labs' website and email address; Windows tile |
| `public/app/core/components/Footer/Footer.tsx` | Version link points to this build's commit in `optiop/grafana` |

Not changed, and why (PLT-351): Grafana's emails (tenants' Grafanas have no
mail server set, so none is sent), names of Grafana's own functions in texts
("Grafana-managed alert rules"), and "Grafana vX.Y.Z" with
Grafana's icon under Slack and Discord messages of Grafana's own contact points,
which comes from the library `grafana/alerting`.

The version shown in the help menu stays "Grafana vX.Y.Z" on purpose: Telopi is built on Grafana (AGPL-3.0).

## Pictures and markers

Grafana's cartoon character and its orange markers are replaced (PLT-351,
design agreed on 2026-12-23):

| File | What |
|------|------|
| `packages/grafana-ui/src/components/EmptyState/Grot*/*.svg` | The pictures on "not found", empty and "all done" pages: the line of Telopi's mark, under Grafana's file names. They take the text colour, so one file fits light and dark |
| `public/img/grot-news.svg` | The same as `telopi_icon.svg`, in the news drawer (switched off in the Helm chart) |
| `packages/grafana-data/src/themes/createColors.ts` | `telopiMarker` and `telopiBlue`: the marker of the open menu entry and tab, and the border of what is selected (in light the darker blue of our buttons, `#3871dc`, for contrast). Warnings and the star of a starred dashboard stay orange |
| `packages/grafana-ui/src/components/Tabs/VerticalTab.tsx` | Upstream has its own orange there; it uses the marker now |

`telopiPictures.test.ts` in `EmptyState/` fails when an upgrade brings either back.
It also fails when upstream switches on `grafana.visualDesignRefresh`, whose
themes (`visual_refresh_*.json`) bring orange markers of their own.
Traces Drilldown is a plugin of its own and still has the character on its "not found" page.

## Menu

Telopi's app plugins (Telopi RUM, `optiop/telopi-rum`, and those after it)
are top-level entries of the menu, beside Dashboards and Alerting; there is
no "More apps" section. `telopiAppsAtRoot`
(`pkg/services/navtree/navtreeimpl/telopi_navtree.go`, called once in
`navtree.go` right after `addAppLinks`) moves what Grafana put under "More
apps" to the top level. Upstream's own code and tests are untouched, so a
rebase conflicts at most on that one call. An app whose section Grafana or
`[navigation.app_sections]` configures stays where that puts it.

Telopi AI comes first in the menu (PLT-343). That is a setting,
`[navigation.app_sections]` in the Helm chart, not a change here.

The menu has no Starred entry (PLT-343): `starred` is in `NON_MENU_NAV_IDS`
(`public/app/core/components/AppChrome/MegaMenu/utils.ts`). People can still
star a dashboard and find it under Dashboards, with the Starred filter.
`telopiMenu.test.tsx` beside it fails when an upgrade brings the entry back.
The ⌘K search leaves it out too: `useStaticActions`
(`public/app/features/commandPalette/actions/staticActions.ts`), checked in
`staticActions.test.tsx`. It still finds starred dashboards by name.

## No adverts

Customers never see promotion of Grafana Cloud, Grafana Enterprise or other
paid Grafana Labs products (PLT-346). What a Grafana setting can switch off
(news feed, Cloud migration, update notice, ...) is set in the Helm chart, not
here. The rest is removed in the source, each place marked `Telopi:`:

| File | What is removed |
|------|-----------------|
| `public/app/features/admin/EnterpriseAuthFeaturesCard.tsx` | `isOpenSourceBuildOrUnlicenced` returns false. Upstream uses it only for adverts: Enterprise authentication card (Users, Teams), SAML and SCIM cards (Authentication), IRM and Synthetic Monitoring cards (Alerting), Permissions/Insights/Cache tabs and "free-forever Grafana Cloud plan" boxes (data sources, Git Sync), "Learn more" on Enterprise plugins |
| `public/app/features/admin/UpgradePage.tsx` | "Get Grafana Enterprise" below the server statistics |
| `public/app/core/components/Footer/Footer.tsx` | Support (Enterprise sales page) and Community links in the footer and help menu |
| `pkg/services/licensing/oss.go` | "Open Source" links to this repo's licence, not Grafana's product page |
| `public/app/features/plugins/admin/helpers.ts` | Enterprise and paid marketplace plugins that are not installed (plugin catalogue, Add new connection) |
| `public/app/features/datasources/state/buildCategories.ts` | Grafana Cloud and Enterprise entries in the "Add data source" list |
| `public/app/features/alerting/unified/components/receivers/form/GrafanaReceiverForm.tsx` | "Grafana IRM" in the contact point types, unless its plugin is installed or the contact point uses it |
| `public/app/features/explore/RecentQueries/RecentQueriesModal.tsx` | Disabled "Saved queries" tab with a Cloud badge |
| `public/app/features/browse-dashboards/components/QuotaLimitBanner.tsx` | "Request quota extension" button |
| `public/app/features/provisioning/Shared/GitSyncLimitationsAlert.tsx` | Tip about an Enterprise-only banner |
| `public/img/alerting/at_a_glance_dark.svg`, `at_a_glance_light.svg` | Grafana OnCall's logo, and the link to its product page, in the picture on the Alerting page, now a bell |
| `public/app/core/components/PageNotFound/EntityNotFound.tsx` | "Community Help" button on "not found" pages |
| `public/app/plugins/panel/news/` | Grafana Labs blog as the News panel's default feed |
| `public/app/features/dashboard-scene/scene/PanelMenuBehavior.tsx` | "Get help" in a panel's menu: it asks people to send the panel's data to Grafana Labs' support |
| `public/app/features/plugins/admin/components/PluginDetailsPanel.tsx`, `PluginDetailsSignature.tsx` | "Contact Grafana Labs" and Grafana Labs' "Invalid plugin signature" warning on the pages of Telopi's own plugins (`isTelopiPlugin` in `helpers.ts`), which are unsigned |

`public/app/features/admin/telopiAdverts.test.tsx` fails when an upgrade brings
the main ones back. On every upgrade, also check that new uses of
`isOpenSourceBuildOrUnlicenced` are still only adverts.
Licence, copyright and the "Grafana vX.Y.Z" version text stay: they are legally needed.

## Canvas panel

`as_external = false` under `[plugin.canvas]` in `conf/defaults.ini` (PLT-351).
Since 13.3 Grafana loads Canvas as a separate plugin, which Grafana Labs' own
build puts into the image and ours does not, so the panel was missing and
every start logged "Core plugin expected to be loaded as external". The copy
in Grafana's source still works. **Grafana 14.0 removes that copy**: install
the plugin `canvas` in the image or the Helm chart before moving to it.
`telopi_defaults_test.go` (`pkg/setting`) fails when an upgrade turns it back on.

## Plugins in the image

Since 13.3 Prometheus, Loki and Tempo are separate plugins. Grafana Labs puts
them into its own image, but its Dockerfile, which we build with, leaves them
out: every new Grafana downloaded them, and Telopi's own plugins, after it had
started. Until that was done the first page said "App not found" and dashboards
had no data, and if a download failed it stayed so until the next start.

So the image holds what a customer needs on the first page: Prometheus, Loki,
Tempo, the Drilldown pages for metrics, logs and traces, and Telopi AI, Digital
Experience and Telopi Usage. They are pinned, with checksums, in
`scripts/telopi-plugins`. `telopi-image.yml` starts the image without a
network and checks that all of them are there (`scripts/telopi-plugins-test.sh`).
Grafana still downloads its other data sources by itself after the start.

**Which version runs: the newest one.** A plugin can also be on the Grafana's
own disk, from an earlier download. Grafana always took that copy, so old
Grafanas would have kept old plugins whatever the image brought.
`telopiNewestCopies` (`pkg/services/pluginsintegration/pluginsources/telopi_bundled.go`)
takes the newer of the two, the image's when they are the same, and always the
copy on the disk when it is the version the settings pin: `preinstall`, or
`telopi_pinned` (`<id>@<version>,...`, both under `[plugins]`) for a plugin that
something else than Grafana puts on the disk before the start (PLT-340). Write
the version as `plugin.json` has it. It needs `preinstall_auto_update = false`,
as our Helm chart sets: otherwise Grafana downloads a newer version of its own
data sources over the pinned one.

- **A new image** brings its plugins to every Grafana, old and new.
- **A new version of a Telopi plugin** still goes out through `grafana.plugins`
  in `optiop/gaas`, without a new image: Grafana starts with the newer
  of the disk's and the image's, swaps in the pinned one a moment later, and
  starts with that one from then on.
- **Going back** to an older plugin through `grafana.plugins` works the same way.

With every image release, move the pins: `scripts/telopi-plugins.sh pin <id>`
takes the newest version from Grafana's catalog that runs on this Grafana;
for Telopi's own, name the version `optiop/gaas` pins
(`scripts/telopi-plugins.sh pin optiop-telopi-app 0.5.0`). Look at a new
Drilldown version for adverts before it goes in.

## Versions

`<grafana version>-telopi.<n>`, e.g. `13.3.2-telopi.1`

- `<n>` goes up with every Telopi release on the same Grafana base (`-telopi.2`, `-telopi.3`, …).
- It restarts at `1` when the Grafana base changes (`13.3.3-telopi.1`).

Release by tagging the branch: `git tag v13.3.2-telopi.1 && git push origin v13.3.2-telopi.1`.

## Image

`ghcr.io/optiop/telopi-grafana`, built by `.github/workflows/telopi-image.yml`
(linux/amd64 + linux/arm64, each smoke-tested via `/api/health` before tagging).

| Trigger | Image tags |
|---------|------------|
| push to `telopi-X.Y` | `sha-<short>`, `telopi-X.Y`, plus `latest` on the default branch |
| tag `vX.Y.Z-telopi.N` | `X.Y.Z-telopi.N`, `sha-<short>` |
| pull request to `telopi-X.Y` | build + smoke test only, nothing pushed; `telopi-tests.yml` runs the tests of what Telopi changed |
| manual (Actions → Run workflow) | build + smoke test; tick *push* to publish |

Only the release branches `telopi-X.Y` publish on push. Work on any other
branch (for example `telopi-apps-at-root`) and open a pull request into
`telopi-X.Y`: it is built and smoke-tested, not published. To try its image
before merging, run the workflow by hand on that branch with *push* ticked.

Test `sha-…` images on stage; deploy release tags (`X.Y.Z-telopi.N`) to production, never `latest`.
Roll back by redeploying the previous tag.

## Upstream

```sh
git remote add upstream https://github.com/grafana/grafana.git
git fetch upstream --tags
```

Grafana publishes a patch release about every two weeks, for every supported
minor, and most carry security fixes: take each one in within a week, sooner
when an advisory
([list](https://grafana.com/security/security-advisories/)) applies to us.
A minor is supported for nine months, so move to a newer one at least every
second time.

**Patch release** (e.g. 13.3.4 → 13.3.5), as a pull request:

```sh
git checkout -b grafana-13.3.5 origin/telopi-13.3
git merge v13.3.5
git push origin grafana-13.3.5       # then open a pull request into telopi-13.3
```

- **Merge that pull request with a merge commit, never squash or rebase**
  (`gh pr merge --merge`). The merge commit is what tells git which upstream
  release the branch contains; without it the next patch release conflicts
  with this one. Telopi's own pull requests are squashed as usual.
- `telopi-tests.yml` fails when the release undoes a change that has a test. The
  tab title and icons from `pkg/api/index.go` have none: look at them on stage.
- `telopi-image.yml` builds and smoke-tests the image.
- If the merge stops on conflicts in `.github/workflows/`, or adds workflows:
  `git rm -r -f --quiet $(git ls-files .github/workflows | grep -v '/telopi-')`,
  then commit.
- After the merge, try the `sha-…` image on stage, then tag:
  `git tag v13.3.5-telopi.1 && git push origin v13.3.5-telopi.1`.

13.3.3 and 13.3.4 were taken in this way (PLT-310). The only conflicts were
upstream workflows that we deleted and 13.3.4 changed.

**Minor/major release** (e.g. → 13.4.0), on a new branch:

```sh
git checkout -b telopi-13.4 v13.4.0
git rm -r --quiet .github/workflows && git commit -m "Remove upstream Grafana CI workflows"
git cherry-pick $(git rev-list --topo-order --reverse --no-merges <workflow-removal commit>..origin/telopi-13.3 ^v13.3.4)
git push origin telopi-13.4          # then make it the default branch on GitHub
```

`^v13.3.4`, the last patch release taken in, leaves out upstream's own commits.
A conflict solved inside one of those merges has to be solved again.

Keep Telopi changes small and isolated (assets, config, plugins) so upgrades stay cheap.

## Licence and name

Grafana is AGPL-3.0, and so is this fork. Telopi changes it and lets customers
use it over the network, so the licence asks for these, and they must stay:

- **The source of what runs is public**: this repository, one commit per image
  (`sha-…`). Never deploy an image built from a commit that is not pushed here.
- **Every user can find it from inside Grafana**: "Source code" in the help menu
  (`getSourceUrl` in `Footer.tsx`, used in `MegaMenu/utils.ts`) and the version
  on the login page link to the image's exact commit. A visitor who may not see
  the version (`auth.anonymous.hide_version`) gets the repository instead.
  `telopiSource.test.ts` checks it.
- **Changes are marked as ours**: this file lists them, the git history dates
  them. `LICENSE`, `NOTICE.md` and copyright lines stay as they are.

The licence does not cover Grafana Labs' trademarks
([policy](https://grafana.com/trademark-policy/)): a changed Grafana may not
carry their logo or name as its own. "Grafana vX.Y.Z" in the help menu says
what Telopi is built on and is not the product's name.
