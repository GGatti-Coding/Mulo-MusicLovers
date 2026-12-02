import { NativeTabs } from 'expo-router/native-tabs';

import { Colors, FontSize } from '@/constants/theme';

// Bottom tab bar: Home, Search, Community and Library (ADR 2).
// Icons use Material icon names because the app targets Android.
export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={Colors.surface}
      iconColor={{ default: Colors.textMuted, selected: Colors.accent }}
      labelStyle={{
        default: { color: Colors.textMuted, fontSize: FontSize.tiny, fontWeight: '600' },
        selected: { color: Colors.accent, fontSize: FontSize.tiny, fontWeight: '600' },
      }}
      disableIndicator>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="home" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="search">
        <NativeTabs.Trigger.Label>Search</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="search" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="community">
        <NativeTabs.Trigger.Label>Community</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="groups" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="library">
        <NativeTabs.Trigger.Label>Library</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="library_music" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}