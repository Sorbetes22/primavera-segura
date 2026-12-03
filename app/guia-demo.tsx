import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen, ScreenHeader, SectionHeader } from '@/components/ui';
import { colors, fonts, spacing } from '@/constants/theme';
import { resetDemo } from '@/services/mock/persist';
import { DEMO_PASSWORD } from '@/services/mock/seed';

const ACCOUNTS = [
  { role: 'Rescatista (Brigada Bravo)', email: 'ana.torres@brigadas.demo' },
  { role: 'Coordinador', email: 'luis.mendez@brigadas.demo' },
  { role: 'Administradora', email: 'elena.rosas@brigadas.demo' },
];

const STEPS: { title: string; who: string; points: string[] }[] = [
  {
    title: 'Inicio de sesión',
    who: 'Cualquier cuenta',
    points: ['Foto real del bosque (cambia en cada carga) y logos de Más Bosque Manu y del Bosque La Primavera.', 'Cada rol entra a una pantalla distinta.'],
  },
  {
    title: 'El rescatista en campo',
    who: 'ana.torres',
    points: [
      'Su misión activa como ficha de bitácora, con folio y severidad.',
      'Checklist "Antes de salir" y pase de lista en base.',
      'Protocolos de primeros auxilios y "Pedir apoyo" con el directorio de emergencia.',
      'Mapa con las rutas reales del bosque: uso, dificultad y riesgo. Su ubicación aparece dentro del bosque.',
    ],
  },
  {
    title: 'Sin señal',
    who: 'ana.torres',
    points: [
      'Toca "Con señal" en la barra DEMO para cortar la conexión.',
      'El mapa, las rutas, los protocolos y el checklist siguen funcionando.',
      'Registra un incidente: queda guardado y se envía solo al volver la señal.',
    ],
  },
  {
    title: 'Coordinación en vivo',
    who: 'luis.mendez (en otra pestaña del navegador)',
    points: [
      'Ve el resumen con cada indicador explicado.',
      'Envía una "Alerta a brigadas": a los pocos segundos aparece en la pantalla del rescatista.',
      'En Zonas, filtra por "Brigadas" para verlas avanzar sobre las rutas.',
      'Asigna una misión a la brigada disponible.',
    ],
  },
  {
    title: 'Administración',
    who: 'elena.rosas',
    points: ['Estado de los servicios, usuarios, roles y bitácora de cambios.'],
  },
];

/** Guía de la presentación: orden sugerido, cuentas de prueba y botón para reiniciar la demo. */
export default function DemoGuide() {
  const router = useRouter();
  return (
    <Screen
      header={
        <ScreenHeader
          eyebrow="Primavera Segura · Demostración"
          title="Guía de la demo"
          subtitle="Orden sugerido para presentar la app"
          onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          right={<View />}
        />
      }
    >
      <SectionHeader title="Cuentas de prueba" description={`Todas usan la contraseña ${DEMO_PASSWORD}. Son datos ficticios.`} />
      <Card style={styles.list} testID="demo-accounts">
        {ACCOUNTS.map((a) => (
          <View key={a.email} style={styles.account}>
            <Text style={styles.role}>{a.role}</Text>
            <Text style={styles.email} selectable>
              {a.email}
            </Text>
          </View>
        ))}
      </Card>

      <SectionHeader title="Paso a paso" description="Tip: abre dos pestañas del navegador, una con el rescatista y otra con el coordinador; lo que pasa en una se ve en la otra." />
      {STEPS.map((s, i) => (
        <Card key={s.title} style={styles.step}>
          <View style={styles.stepHead}>
            <Text style={styles.num}>{i + 1}</Text>
            <View style={styles.flex}>
              <Text style={styles.stepTitle}>{s.title}</Text>
              <Text style={styles.who}>{s.who}</Text>
            </View>
          </View>
          {s.points.map((p) => (
            <Text key={p} style={styles.point}>
              · {p}
            </Text>
          ))}
        </Card>
      ))}

      <SectionHeader title="Antes de presentar" description="Deja la demo como nueva: borra incidentes, alertas y cambios hechos en pruebas anteriores." />
      <Button label="Reiniciar la demo" icon="refresh-cw" variant="secondary" onPress={resetDemo} testID="reset-demo" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 0, paddingVertical: spacing.xs },
  account: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  role: { fontSize: 12, color: colors.textMuted },
  email: { fontSize: 14, fontWeight: '700', color: colors.text },
  step: { gap: 6 },
  stepHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  num: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.accentSoft, color: colors.accent, textAlign: 'center', lineHeight: 28, fontFamily: fonts.display, fontSize: 15 },
  flex: { flex: 1 },
  stepTitle: { fontSize: 16, fontFamily: fonts.display, color: colors.text },
  who: { fontSize: 12, color: colors.textMuted },
  point: { fontSize: 13, lineHeight: 19, color: colors.text },
});
