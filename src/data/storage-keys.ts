/** Every key GreenStart saves on the device, in one place so the background task reads the same data. */
export const STORAGE_KEYS = {
  profile: 'greenstart.profile.v1',
  garden: 'greenstart.garden.v1',
  weather: 'greenstart.weather.v1',
  notify: 'greenstart.notify.v1',
  lastBackgroundRefresh: 'greenstart.bg-refresh.v1',
} as const;
