import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Banner, Button, Card, Icon, Screen, ScreenHeader, SectionHeader } from '@/components/ui';
import { EMERGENCY_CONTACTS, PROTOCOLS } from '@/constants/protocols';
import { colors, fonts, spacing } from '@/constants/theme';
import { useServices } from '@/providers/ServicesProvider';

/**
 * Protocolos y directorio de emergencia. Todo viene guardado en la app: se puede consultar sin señal.
 * Con ?apoyo=1 (botón "Pedir apoyo" del inicio) el directorio aparece primero.
 */
export default function ProtocolsScreen() {
  const router = useRouter();
  const { device } = useServices();
  const params = useLocalSearchParams<{ apoyo?: string }>();
  const [open, setOpen] = useState<string | null>(null);
  const supportFirst = params.apoyo === '1';

  const directory = (
    <>
      <SectionHeader title="Directorio de emergencia" description="Llamar solo necesita señal de celular, no internet." />
      <Card style={styles.list} testID="emergency-directory">
        {EMERGENCY_CONTACTS.map((c) => (
          <View key={c.id} style={styles.contact}>
            <View style={styles.flex}>
              <Text style={styles.contactName}>{c.name}</Text>
              <Text style={styles.contactDetail}>{c.detail}</Text>
            </View>
            {c.phone ? (
              <Button label={`Llamar ${c.phone}`} icon="phone" compact variant={c.id === '911' ? 'danger' : 'secondary'} onPress={() => void device.linker.openUrl(`tel:${c.phone}`)} />
            ) : (
              <Text style={styles.pending}>Pendiente</Text>
            )}
          </View>
        ))}
      </Card>
    </>
  );

  const protocols = (
    <>
      <SectionHeader title="Protocolos rápidos" description="Toca uno para ver los pasos. Son una guía de apoyo y no sustituyen la capacitación." />
      <View style={styles.protocols} testID="protocol-list">
        {PROTOCOLS.map((p) => {
          const expanded = open === p.id;
          return (
            <Card key={p.id} style={styles.protocol}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={p.title}
                accessibilityState={{ expanded }}
                onPress={() => setOpen(expanded ? null : p.id)}
                style={styles.protocolHead}
              >
                <Icon name={p.icon} size={18} color={colors.accent} />
                <View style={styles.flex}>
                  <Text style={styles.protocolTitle}>{p.title}</Text>
                  <Text style={styles.protocolWhen}>{p.when}</Text>
                </View>
                <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSubtle} />
              </Pressable>
              {expanded
                ? p.steps.map((s, i) => (
                    <View key={s} style={styles.step}>
                      <Text style={styles.stepNum}>{i + 1}</Text>
                      <Text style={styles.stepText}>{s}</Text>
                    </View>
                  ))
                : null}
            </Card>
          );
        })}
      </View>
    </>
  );

  return (
    <Screen
      header={
        <ScreenHeader
          eyebrow="La Primavera · Apoyo en campo"
          title={supportFirst ? 'Pedir apoyo' : 'Protocolos y directorio'}
          subtitle="Funciona sin conexión"
          onBack={() => router.back()}
          right={<View />}
        />
      }
    >
      <Banner tone="success" icon="wifi-off" message="Esta información viene guardada en el celular. La puedes consultar aunque no tengas señal." testID="offline-ready" />
      {supportFirst ? (
        <>
          {directory}
          {protocols}
        </>
      ) : (
        <>
          {protocols}
          {directory}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: 0, paddingVertical: spacing.xs },
  contact: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  contactName: { fontSize: 14, fontFamily: fonts.displaySemi, color: colors.text },
  contactDetail: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  pending: { fontSize: 11, fontWeight: '700', color: colors.textSubtle },
  protocols: { gap: spacing.sm },
  protocol: { paddingVertical: spacing.md },
  protocolHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  protocolTitle: { fontSize: 15, fontFamily: fonts.displaySemi, color: colors.text },
  protocolWhen: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  step: { flexDirection: 'row', gap: spacing.sm, paddingLeft: spacing.xl + 6 },
  stepNum: { width: 18, fontSize: 13, fontFamily: fonts.display, color: colors.accent },
  stepText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.text },
});
