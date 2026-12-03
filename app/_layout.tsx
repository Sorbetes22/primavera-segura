import { Bitter_600SemiBold } from '@expo-google-fonts/bitter/600SemiBold';
import { Bitter_700Bold } from '@expo-google-fonts/bitter/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DemoBar } from '@/components/navigation/DemoBar';
import { useForbiddenRedirect } from '@/hooks/useHttpRedirects';
import { canOpenArea } from '@/lib/rbac';
import { AppProviders } from '@/providers/AppProviders';
import { useAuth } from '@/providers/AuthProvider';
import { getServices } from '@/services/container';

export const unstable_settings = { anchor: 'index' };

function RootNavigator() {
  const { session } = useAuth();
  const role = session?.role;
  useForbiddenRedirect();

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        {/* Guía de la presentación: se puede abrir con o sin sesión. */}
        <Stack.Screen name="guia-demo" />

        {/* A1 · Entry, all roles */}
        <Stack.Protected guard={!session}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        {/* Field Responder · R1–R8 */}
        <Stack.Protected guard={canOpenArea(role, 'responder')}>
          <Stack.Screen name="responder" />
        </Stack.Protected>

        {/* Coordinator · C1–C5 (also reachable by admins from AD1) */}
        <Stack.Protected guard={canOpenArea(role, 'coordinador')}>
          <Stack.Screen name="coordinador" />
        </Stack.Protected>

        {/* Administrator · AD1–AD4 */}
        <Stack.Protected guard={canOpenArea(role, 'admin')}>
          <Stack.Screen name="admin" />
        </Stack.Protected>

        {/* Shared, any signed-in role: R4 detail and the 07 Estados screens */}
        <Stack.Protected guard={Boolean(session)}>
          <Stack.Screen name="incidentes/[id]" />
          {/* Protocolos y directorio de emergencia (funcionan sin conexión) */}
          <Stack.Screen name="protocolos" />
          <Stack.Screen name="error-sincronizacion" options={{ presentation: 'modal' }} />
          <Stack.Screen name="acceso-denegado" options={{ presentation: 'modal' }} />
        </Stack.Protected>
      </Stack>
      <DemoBar />
    </>
  );
}

export default function RootLayout() {
  // Títulos en Bitter. No bloqueamos la app mientras carga: mientras tanto se ve la fuente del sistema.
  useFonts({ Bitter_600SemiBold, Bitter_700Bold });
  return (
    <AppProviders services={getServices()}>
      <RootNavigator />
    </AppProviders>
  );
}
