import { CormorantGaramond_500Medium_Italic } from '@expo-google-fonts/cormorant-garamond/500Medium_Italic';
import { CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond/600SemiBold';
import { CormorantGaramond_700Bold } from '@expo-google-fonts/cormorant-garamond/700Bold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { NotoSerifDevanagari_400Regular } from '@expo-google-fonts/noto-serif-devanagari/400Regular';
import { TiroDevanagariSanskrit_400Regular } from '@expo-google-fonts/tiro-devanagari-sanskrit/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { usePalette } from '@/components/theme';
import { Button, Txt } from '@/components/ui';
import { useEdition } from '@/lib/edition';
import { useStore } from '@/lib/store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    CormorantGaramond_500Medium_Italic,
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    NotoSerifDevanagari_400Regular,
    TiroDevanagariSanskrit_400Regular,
  });
  const p = usePalette();
  const dark = useStore((s) => s.prefs.theme === 'dark');
  const edition = useEdition();

  useEffect(() => {
    useEdition.getState().load();
  }, []);

  const fontsDone = loaded || !!error;
  useEffect(() => {
    if (fontsDone && edition.status !== 'loading') SplashScreen.hideAsync();
  }, [fontsDone, edition.status]);

  if (!fontsDone) return null;

  if (edition.status !== 'ready') {
    return (
      <View style={{ flex: 1, backgroundColor: p.bg, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 14 }}>
        {edition.status === 'loading' ? (
          <>
            <ActivityIndicator color={p.gold} />
            <Txt muted>Preparing the Bhagavad Gita…</Txt>
          </>
        ) : (
          <>
            <Txt variant="heading" style={{ textAlign: 'center' }}>Couldn’t download the Gita</Txt>
            <Txt muted style={{ textAlign: 'center' }}>
              The text is downloaded once and then works offline. Check your internet connection and try again.
            </Txt>
            <Txt variant="caption" muted>{edition.error}</Txt>
            <Button label="Try again" onPress={edition.load} />
          </>
        )}
      </View>
    );
  }

  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: p.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="verse/[id]" />
        <Stack.Screen name="chapter/[n]" />
        <Stack.Screen name="collection/[id]" />
        <Stack.Screen name="player" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
    </>
  );
}
