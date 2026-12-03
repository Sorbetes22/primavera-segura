import { Redirect } from 'expo-router';
import { Platform, View } from 'react-native';
import { LoadingState } from '@/components/ui/States';
import { colors } from '@/constants/theme';
import { roleHome } from '@/lib/rbac';
import { useAuth } from '@/providers/AuthProvider';

/** Entry: restores a remembered session, then routes each user to the home of their role. */
export default function Index() {
  const { session, booting } = useAuth();
  if (booting) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.background }}>
        <LoadingState label="Verificando sesión…" />
      </View>
    );
  }
  if (!session && shouldShowWelcome()) return <Redirect href="/bienvenida" />;
  return <Redirect href={session ? roleHome(session.role) : '/login'} />;
}

/** Demo web: la portada se muestra una vez por sesión del navegador, antes del inicio de sesión. */
function shouldShowWelcome() {
  if (Platform.OS !== 'web' || process.env.NODE_ENV === 'test') return false;
  try {
    return window.sessionStorage.getItem('primavera-segura:bienvenida-vista') !== '1';
  } catch {
    return false;
  }
}
