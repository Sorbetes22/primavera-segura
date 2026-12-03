import { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { Icon } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { TextField } from '@/components/ui/TextField';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { useLatestAlert, useSendAlert } from '@/hooks/queries';
import { formatTime } from '@/lib/format';
import { useServices } from '@/providers/ServicesProvider';
import { readJson, writeJson } from '@/services/device/storage';
import type { AlertKind } from '@/types/domain';

export const ALERT_LABELS: Record<AlertKind, string> = {
  incendio: 'Incendio',
  busqueda: 'Búsqueda',
  evacuacion: 'Evacuación',
  medica: 'Emergencia médica',
  general: 'General',
};

const PRESETS: Record<AlertKind, string> = {
  incendio: 'Conato de incendio reportado. Todas las brigadas en alerta; esperen instrucciones de coordinación.',
  busqueda: 'Persona extraviada. Brigadas disponibles reportarse para búsqueda.',
  evacuacion: 'Evacuar visitantes hacia los puntos de reunión más cercanos.',
  medica: 'Emergencia médica grave. Brigada más cercana reportar ubicación.',
  general: '',
};

/** C1 · Coordinación manda una alerta general a todas las brigadas (simulada en la demo, sin push real). */
export function AlertComposer() {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<AlertKind>('incendio');
  const [message, setMessage] = useState(PRESETS.incendio);
  const [error, setError] = useState<string | undefined>();
  const send = useSendAlert();

  const submit = async () => {
    if (message.trim().length < 5) {
      setError('Escribe un mensaje claro (mínimo 5 caracteres).');
      return;
    }
    await send.mutateAsync({ kind, message });
    setOpen(false);
  };

  return (
    <>
      <Card tone="danger" testID="alert-composer">
        <View style={styles.row}>
          <Icon name="radio" color={colors.danger} />
          <View style={styles.flex}>
            <Text style={styles.title}>Alerta a brigadas</Text>
            <Text style={styles.caption}>Avisa al mismo tiempo a todas las brigadas en campo.</Text>
          </View>
        </View>
        <Button label="Enviar alerta" icon="radio" variant="danger" onPress={() => setOpen(true)} testID="open-alert" />
        {send.data ? (
          <Banner tone="success" message={`Alerta "${ALERT_LABELS[send.data.kind]}" enviada a las ${formatTime(send.data.at)}. En la demo llega a los rescatistas en segundos.`} testID="alert-sent" />
        ) : null}
      </Card>

      <Sheet visible={open} title="Nueva alerta a brigadas" onClose={() => setOpen(false)}>
        <ChipGroup<AlertKind>
          accessibilityLabel="Tipo de alerta"
          value={kind}
          scroll={false}
          onChange={(k) => {
            setKind(k);
            setMessage(PRESETS[k]);
            setError(undefined);
          }}
          options={(Object.keys(ALERT_LABELS) as AlertKind[]).map((k) => ({ value: k, label: ALERT_LABELS[k] }))}
        />
        <TextField label="Mensaje" value={message} onChangeText={(t) => (setMessage(t), setError(undefined))} multiline error={error} testID="alert-message" />
        <Button label="Enviar a todas las brigadas" icon="send" variant="danger" loading={send.isPending} onPress={() => void submit()} testID="send-alert" />
      </Sheet>
    </>
  );
}

/**
 * R1 · Aviso a pantalla completa cuando coordinación manda una alerta. Se muestra una vez por alerta;
 * al tocar "Enterado" se guarda en el celular para no volver a mostrarla.
 */
export function IncomingAlert() {
  const { storage } = useServices();
  const latest = useLatestAlert();
  const [seen, setSeen] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    void readJson<string | null>(storage, 'alerts:last-seen', null).then(setSeen);
  }, [storage]);

  const alert = latest.data;
  if (!alert || seen === undefined || seen === alert.id) return null;

  const acknowledge = () => {
    setSeen(alert.id);
    void writeJson(storage, 'alerts:last-seen', alert.id);
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={acknowledge}>
      <View style={styles.backdrop}>
        <View style={styles.alertBox} testID="incoming-alert" accessibilityRole="alert">
          <View style={styles.alertHead}>
            <Icon name="radio" size={22} color="#FFFFFF" />
            <Text style={styles.alertTag}>ALERTA DE COORDINACIÓN</Text>
          </View>
          <Text style={styles.alertKind}>{ALERT_LABELS[alert.kind]}</Text>
          <Text style={styles.alertMsg}>{alert.message}</Text>
          <Text style={styles.alertMeta}>
            {alert.by} · {formatTime(alert.at)}
          </Text>
          <Button label="Enterado" icon="check" variant="secondary" onPress={acknowledge} testID="ack-alert" />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  flex: { flex: 1 },
  title: { fontSize: 16, fontFamily: fonts.display, color: colors.text },
  caption: { fontSize: 12, color: colors.textMuted },
  backdrop: { flex: 1, backgroundColor: 'rgba(20,10,8,0.55)', justifyContent: 'center', padding: spacing.xl },
  alertBox: { backgroundColor: colors.danger, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.sm },
  alertHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  alertTag: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
  alertKind: { color: '#FFFFFF', fontSize: 26, fontFamily: fonts.display },
  alertMsg: { color: '#FFFFFF', fontSize: 15, lineHeight: 21 },
  alertMeta: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginBottom: spacing.sm },
});
