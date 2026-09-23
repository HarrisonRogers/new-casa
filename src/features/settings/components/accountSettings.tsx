import { AppearanceSettings } from './appearanceSettings';
import { DesignPreferencesSettings } from './designPreferencesSettings';

export function AccountSettings() {
  return (
    <div className="w-full text-foreground">
      <AppearanceSettings />
      <DesignPreferencesSettings />
    </div>
  );
}
