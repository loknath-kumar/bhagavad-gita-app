import { Tabs } from 'expo-router/tabs';

import { Icon, type IconName } from '@/components/icons';
import { usePalette } from '@/components/theme';
import { fonts } from '@/lib/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'read', title: 'Read', icon: 'book' },
  { name: 'library', title: 'My Library', icon: 'bookmark' },
  { name: 'explore', title: 'Explore', icon: 'compass' },
  { name: 'profile', title: 'Profile', icon: 'user' },
];

export default function TabLayout() {
  const p = usePalette();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: p.ink,
        tabBarInactiveTintColor: p.muted,
        tabBarStyle: { backgroundColor: p.surface, borderTopColor: p.line },
        tabBarLabelStyle: { fontFamily: fonts.uiMedium, fontSize: 11 },
        sceneStyle: { backgroundColor: p.bg },
      }}>
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ color }) => <Icon name={t.icon} color={color as string} />,
          }}
        />
      ))}
    </Tabs>
  );
}
