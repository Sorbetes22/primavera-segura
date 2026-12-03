import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ImageBackground, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, PartnerLogos } from '@/components/ui';
import { pickHeroPhoto } from '@/constants/heroPhotos';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export const WELCOME_KEY = 'primavera-segura:bienvenida-vista';

/** Marca la bienvenida como vista en esta sesión del navegador (solo web). */
export function markWelcomeSeen() {
  if (Platform.OS !== 'web') return;
  try {
    window.sessionStorage.setItem(WELCOME_KEY, '1');
  } catch {
    // sin sessionStorage: se vuelve a mostrar, no pasa nada
  }
}


/** La foto llena todo el espacio aunque la pantalla sea más grande que la imagen (en web no lo hacía solo). */
const COVER = { width: '100%', height: '100%' } as const;

/** Portada de la demo web: foto del bosque, qué es la app y los socios. Lleva al inicio de sesión o a la guía. */
export default function Welcome() {
  const router = useRouter();
  const [photo] = useState(() => pickHeroPhoto());
  const go = (path: '/login' | '/guia-demo') => {
    markWelcomeSeen();
    if (path === '/login') router.replace('/login');
    else router.push('/guia-demo');
  };

  return (
    <ImageBackground source={photo.source} resizeMode="cover" imageStyle={COVER} style={styles.bg}>
      <View pointerEvents="none" style={styles.shade} />
      <SafeAreaView style={styles.safe}>
        <Text style={styles.credit}>Foto: {photo.credit}</Text>
        <View style={styles.center}>
          <Text style={styles.kicker}>Bosque La Primavera · Jalisco</Text>
          <Text style={styles.title}>Primavera segura</Text>
          <Text style={styles.lead}>
            Mapa de incidentes y apoyo en campo para las brigadas que cuidan el bosque. Funciona aunque no haya señal.
          </Text>
          <View style={styles.actions}>
            <Button label="Iniciar sesión" icon="arrow-right" onPress={() => go('/login')} testID="welcome-login" />
            <Button label="Ver guía de la demo" icon="book-open" variant="secondary" onPress={() => go('/guia-demo')} />
          </View>
        </View>
        <View style={styles.partners}>
          <PartnerLogos />
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: colors.primary },
  shade: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    ...(Platform.OS === 'web'
      ? ({ backgroundImage: 'linear-gradient(180deg, rgba(12,36,28,0.25) 0%, rgba(12,36,28,0.55) 55%, rgba(12,36,28,0.85) 100%)' } as object)
      : { experimental_backgroundImage: 'linear-gradient(180deg, rgba(12,36,28,0.25) 0%, rgba(12,36,28,0.55) 55%, rgba(12,36,28,0.85) 100%)' }),
  },
  safe: { flex: 1, padding: spacing.xl, justifyContent: 'space-between' },
  credit: { alignSelf: 'flex-end', fontSize: 9, color: 'rgba(255,255,255,0.8)' },
  center: { gap: spacing.md, maxWidth: 520, width: '100%', alignSelf: 'center', marginTop: 'auto' },
  kicker: { color: colors.accentSoft, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#FFFFFF', fontSize: 40, fontFamily: fonts.display, textShadowColor: 'rgba(0,0,0,0.4)', textShadowRadius: 8 },
  lead: { color: 'rgba(255,255,255,0.92)', fontSize: 16, lineHeight: 23 },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
  partners: { backgroundColor: 'rgba(255,253,248,0.94)', borderRadius: radius.lg, padding: spacing.md, maxWidth: 520, width: '100%', alignSelf: 'center', marginTop: spacing.xl },
});
