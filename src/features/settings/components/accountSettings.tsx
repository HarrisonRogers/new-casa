import { AppearanceSettings } from './appearanceSettings';
import { DesignPreferencesSettings } from './designPreferencesSettings';
import { AccountDeletionSettings } from './accountDeletionSettings';

export function AccountSettings() {
  return (
    <div className="w-full text-foreground">
      <AppearanceSettings />
      <DesignPreferencesSettings />
      <AccountDeletionSettings />
    </div>
  );
}
