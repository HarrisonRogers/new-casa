import { getChangeFlexibilityOptions } from '../../../shared/changeFlexibility';

export { countryOptions } from '../../../shared/countries';
export type { Country } from '../../../shared/countries';

export const minimumAverageRoomBudget = 100;
export const maximumAverageRoomBudget = 100_000;

export const changeFlexibilityOptions = getChangeFlexibilityOptions('interior');
export type { ChangeFlexibility } from '../../../shared/changeFlexibility';
