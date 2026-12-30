import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/screen';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { dayName, weatherInfo, type AlertKind, type WeatherAlert } from '@/data/weather';
import type { NotifyStatus } from '@/state/notifications';
import type { LastRefresh } from '@/tasks/weather-refresh';
import type { WeatherState } from '@/state/use-weather';

type IconName = ComponentProps<typeof Ionicons>['name'];

const DAYS_SHOWN = 5;

type WeatherCardProps = {
  state: WeatherState;
  onRetry: () => void;
  onChangeLocation: () => void;
};

/** Current weather and the next few days for the user's location. */
export function WeatherCard({ state, onRetry, onChangeLocation }: WeatherCardProps) {
  if (state.status === 'loading') {
    return (
      <Card>
        <View style={styles.row}>
          <ActivityIndicator color={Brand.primaryDark} />
          <Text style={styles.muted}>Loading your local weather…</Text>
        </View>
      </Card>
    );
  }

  if (state.status === 'not-found') {
    return (
      <Card>
        <View style={styles.row}>
          <Ionicons name="location-outline" size={24} color={Brand.warning} />
          <Text style={styles.message}>
            We couldn&apos;t find your location, so there&apos;s no forecast yet.
          </Text>
        </View>
        <Pressable role="button" onPress={onChangeLocation} hitSlop={8}>
          <Text style={styles.link}>Update your location</Text>
        </Pressable>
      </Card>
    );
  }

  if (state.status === 'error') {
    return (
      <Card>
        <View style={styles.row}>
          <Ionicons name="cloud-offline-outline" size={24} color={Brand.textSecondary} />
          <Text style={styles.message}>Couldn&apos;t load the weather. Check your connection.</Text>
        </View>
        <Pressable role="button" onPress={onRetry} hitSlop={8}>
          <Text style={styles.link}>Try again</Text>
        </Pressable>
      </Card>
    );
  }

  const { forecast, stale } = state;
  const now = weatherInfo(forecast.current.code);
  const today = forecast.days[0];
  const place = [forecast.place.name, forecast.place.region].filter(Boolean).join(', ');
  const unit = `°${forecast.unit}`;

  return (
    <Card>
      <View
        style={styles.row}
        accessible
        aria-label={`${Math.round(forecast.current.temp)} degrees and ${now.label} in ${place}. Today's high ${Math.round(today.max)}, low ${Math.round(today.min)}.`}>
        <Ionicons name={now.icon} size={34} color={Brand.warning} />
        <View style={styles.flex}>
          <Text style={styles.temp}>
            {Math.round(forecast.current.temp)}
            {unit}, {now.label}
          </Text>
          <Text style={styles.muted}>
            {place} · H {Math.round(today.max)}° L {Math.round(today.min)}°
          </Text>
        </View>
      </View>

      <View style={styles.days}>
        {forecast.days.slice(1, DAYS_SHOWN + 1).map((day, i) => {
          const info = weatherInfo(day.code);
          const label = i === 0 ? 'Tmrw' : dayName(forecast.days, i + 1).slice(0, 3);
          return (
            <View
              key={day.date}
              style={styles.day}
              accessible
              aria-label={`${dayName(forecast.days, i + 1)}: ${info.label}, high ${Math.round(day.max)}, low ${Math.round(day.min)}`}>
              <Text style={styles.dayName}>{label}</Text>
              <Ionicons name={info.icon} size={20} color={Brand.textSecondary} />
              <Text style={styles.dayTemp}>{Math.round(day.max)}°</Text>
              <Text style={styles.dayLow}>{Math.round(day.min)}°</Text>
            </View>
          );
        })}
      </View>

      {stale ? (
        <Pressable role="button" onPress={onRetry} hitSlop={8}>
          <Text style={styles.stale}>Showing the last forecast we loaded. Tap to refresh.</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

const ALERT_STYLE: Record<AlertKind, { icon: IconName; color: string; background: string }> = {
  frost: { icon: 'snow-outline', color: '#2E6DA4', background: '#E6F0FA' },
  heat: { icon: 'flame-outline', color: '#C0392B', background: '#FBE9E7' },
  rain: { icon: 'umbrella-outline', color: '#2E6DA4', background: '#E6F0FA' },
};

/** Garden weather warnings, e.g. "Frost possible tonight: cover your Basil." */
export function WeatherAlerts({ alerts }: { alerts: WeatherAlert[] }) {
  if (alerts.length === 0) return null;
  return (
    <View style={styles.alerts}>
      {alerts.map((alert) => {
        const look = ALERT_STYLE[alert.kind];
        return (
          <View
            key={alert.kind}
            role="alert"
            accessible
            aria-label={`${alert.title}. ${alert.body}`}
            style={[styles.alert, { backgroundColor: look.background }]}>
            <Ionicons name={look.icon} size={24} color={look.color} />
            <View style={styles.flex}>
              <Text style={[styles.alertTitle, { color: look.color }]}>{alert.title}</Text>
              <Text style={styles.alertBody}>{alert.body}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

type NotifyCardProps = {
  status: NotifyStatus;
  scheduledCount: number;
  lastRefresh: LastRefresh | null;
  onTurnOn: () => void;
  onTurnOff: () => void;
  onSendTest: () => void;
  onRunRefresh: () => void;
};

function describeRefresh(last: LastRefresh | null) {
  if (!last) return 'Background refresh: not run yet';
  const when = new Date(last.at).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  const scheduled = last.outcome === 'updated' ? ` · ${last.scheduled} scheduled` : '';
  const how = last.via === 'direct' ? ' (run directly)' : last.via === 'system' ? ' (by the phone)' : '';
  return `Background refresh: ${last.outcome} ${when}${scheduled}${how}`;
}

/** Opt-in for weather notifications, shown next to the alerts it delivers. */
export function NotifyCard({
  status,
  scheduledCount,
  lastRefresh,
  onTurnOn,
  onTurnOff,
  onSendTest,
  onRunRefresh,
}: NotifyCardProps) {
  if (status === 'unsupported' || status === 'loading') return null;

  if (status === 'off') {
    return (
      <View style={styles.notify}>
        <View style={styles.row}>
          <Ionicons name="notifications-outline" size={24} color={Brand.primaryDark} />
          <View style={styles.flex}>
            <Text style={styles.notifyTitle}>Get these alerts on your phone</Text>
            <Text style={styles.notifyBody}>
              Frost, heat and rain warnings arrive as notifications, even when GreenStart is closed.
            </Text>
          </View>
        </View>
        <Pressable
          role="button"
          onPress={onTurnOn}
          style={({ pressed }) => [styles.notifyButton, pressed && styles.pressed]}>
          <Text style={styles.notifyButtonText}>Turn on notifications</Text>
        </Pressable>
      </View>
    );
  }

  if (status === 'blocked') {
    return (
      <View style={styles.notify}>
        <View style={styles.row}>
          <Ionicons name="notifications-off-outline" size={24} color={Brand.warning} />
          <Text style={[styles.notifyBody, styles.flex]}>
            Notifications are turned off for GreenStart in your phone&apos;s Settings.
          </Text>
        </View>
        <View style={styles.linkRow}>
          <Pressable role="button" hitSlop={8} onPress={() => Linking.openSettings()}>
            <Text style={styles.link}>Open Settings</Text>
          </Pressable>
          <Pressable role="button" hitSlop={8} onPress={onTurnOff}>
            <Text style={styles.linkMuted}>Don&apos;t ask</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.notifyOnBlock}>
      <View style={styles.notifyOn}>
        <Ionicons name="notifications" size={20} color={Brand.primaryDark} />
        <Text style={[styles.notifyOnText, styles.flex]}>
          Weather notifications on
          {scheduledCount > 0 ? ` · ${scheduledCount} scheduled` : ' · none needed right now'}
        </Text>
        {__DEV__ ? (
          <Pressable role="button" hitSlop={8} onPress={onSendTest}>
            <Text style={styles.linkSmall}>Test</Text>
          </Pressable>
        ) : null}
        <Pressable role="button" hitSlop={8} onPress={onTurnOff}>
          <Text style={styles.linkSmall}>Turn off</Text>
        </Pressable>
      </View>
      {/* Development only: shows when the background refresh last ran, and runs it on demand. */}
      {__DEV__ ? (
        <View style={styles.notifyOn}>
          <Text style={[styles.devText, styles.flex]}>{describeRefresh(lastRefresh)}</Text>
          <Pressable role="button" hitSlop={8} onPress={onRunRefresh}>
            <Text style={styles.linkSmall}>Run now</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  flex: {
    flex: 1,
  },
  temp: {
    fontSize: 20,
    fontWeight: '700',
    color: Brand.text,
  },
  muted: {
    fontSize: 15,
    color: Brand.textSecondary,
  },
  message: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    color: Brand.text,
  },
  link: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.primaryDark,
    textDecorationLine: 'underline',
  },
  days: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Brand.border,
    paddingTop: Spacing.three,
    marginTop: Spacing.two,
  },
  day: {
    alignItems: 'center',
    gap: 2,
    flex: 1,
  },
  dayName: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.textSecondary,
  },
  dayTemp: {
    fontSize: 15,
    fontWeight: '600',
    color: Brand.text,
  },
  dayLow: {
    fontSize: 13,
    color: Brand.textSecondary,
  },
  stale: {
    fontSize: 14,
    color: Brand.textSecondary,
    textDecorationLine: 'underline',
  },
  alerts: {
    gap: Spacing.two,
  },
  notify: {
    backgroundColor: Brand.primarySoft,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  notifyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Brand.text,
  },
  notifyBody: {
    fontSize: 15,
    lineHeight: 21,
    color: Brand.text,
    marginTop: 2,
  },
  notifyButton: {
    backgroundColor: Brand.primaryDark,
    borderRadius: Radius.small,
    paddingVertical: Spacing.two + 4,
    alignItems: 'center',
  },
  notifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
  linkRow: {
    flexDirection: 'row',
    gap: Spacing.four,
  },
  linkMuted: {
    fontSize: 16,
    color: Brand.textSecondary,
    textDecorationLine: 'underline',
  },
  notifyOnBlock: {
    gap: Spacing.two,
  },
  devText: {
    fontSize: 12,
    color: Brand.textSecondary,
  },
  notifyOn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
  notifyOnText: {
    fontSize: 14,
    color: Brand.textSecondary,
  },
  linkSmall: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.primaryDark,
    textDecorationLine: 'underline',
  },
  alert: {
    flexDirection: 'row',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.medium,
  },
  alertTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  alertBody: {
    fontSize: 16,
    lineHeight: 22,
    color: Brand.text,
    marginTop: 2,
  },
});
