import { t, Trans } from '@grafana/i18n';
import { Alert, Stack, Text, TextLink } from '@grafana/ui';

import { GIT_SYNC_DOCS_URL } from '../constants';

interface GitSyncLimitationsAlertProps {
  /**
   * Tailors the limitations to the migration scope. `instance` warns that alerts
   * and library panels are lost; `folder`/`folderless` explain the folder-structure
   * caveats.
   */
  syncTarget?: 'instance' | 'folder' | 'folderless';
}

/**
 * Warning shown before starting a Git Sync migration. Shared between the
 * onboarding wizard and the Migrate to GitOps tool so both surface the same
 * limitations.
 */
export function GitSyncLimitationsAlert({ syncTarget }: GitSyncLimitationsAlertProps) {
  return (
    <Alert
      title={t('provisioning.wizard.alert-title', 'Important: Review Git Sync limitations before proceeding')}
      severity="warning"
    >
      <Stack direction="column" gap={2}>
        <Text>
          <Trans i18nKey="provisioning.wizard.alert-intro">
            Please be aware of the following limitations. For more details, see the{' '}
            <TextLink external href={GIT_SYNC_DOCS_URL}>
              Git Sync documentation
            </TextLink>
            .
          </Trans>
        </Text>
        <ul style={{ marginLeft: '16px', marginTop: 0, marginBottom: 0 }}>
          <li>
            <Trans i18nKey="provisioning.wizard.alert-point-1">
              Resources can still be created, edited, or deleted during this process, but changes may not be exported.
            </Trans>
          </li>
          <li>
            <Trans i18nKey="provisioning.wizard.alert-point-unsupported">
              Alerts and library panels are not supported in provisioned folders.
            </Trans>
          </li>
          <li>
            <Trans i18nKey="provisioning.wizard.alert-point-3">
              The duration of this process depends on the number of resources involved.
            </Trans>
          </li>
          {syncTarget === 'instance' && (
            <li>
              <Trans i18nKey="provisioning.wizard.alert-point-instance-alerts">
                Existing alerts and library panels will be lost and will not be usable after migration.
              </Trans>
            </li>
          )}
          {(syncTarget === 'folder' || syncTarget === 'folderless') && (
            <>
              <li>
                <Trans i18nKey="provisioning.wizard.alert-point-folder-structure">
                  When migrating existing dashboards, the folder structure will be replicated in the repository.
                  Original folders will be emptied of dashboards but may still contain alerts or library panels.
                </Trans>
              </li>
              <li>
                <Trans i18nKey="provisioning.wizard.alert-point-folder-cleanup">
                  You may need to manually remove or manage original folders after migration.
                </Trans>
              </li>
            </>
          )}
        </ul>
        {/* Telopi: no tip about the announcement banner, a Grafana Enterprise feature (PLT-346) */}
      </Stack>
    </Alert>
  );
}
