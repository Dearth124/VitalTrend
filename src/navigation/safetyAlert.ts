import type { useRouter } from 'expo-router';
import { safetyAlerts } from '../logic/classify';
import type { NewReading } from '../types';

type Router = ReturnType<typeof useRouter>;

/**
 * After saving: if the reading is dangerously high or low, open the
 * full-screen safety message. Returns true if it was opened.
 * `replace` swaps out the current screen (used by Edit, so closing the alert
 * returns to History instead of the edit form).
 */
export function openSafetyAlertIfNeeded(router: Router, value: NewReading, replace = false): boolean {
  const alerts = safetyAlerts(value);
  if (alerts.length === 0) return false;
  const route = {
    pathname: '/alert' as const,
    params: {
      types: alerts.join(','),
      glucose: value.glucose?.toString() ?? '',
      systolic: value.systolic?.toString() ?? '',
      diastolic: value.diastolic?.toString() ?? '',
    },
  };
  if (replace) router.replace(route);
  else router.push(route);
  return true;
}
