import { useState } from 'react';
import { ImageBackground, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Banner, Button, Checkbox, Icon, PartnerLogos, TextField } from '@/components/ui';
import { pickHeroPhoto } from '@/constants/heroPhotos';
import { colors, fonts, radius, spacing, typography } from '@/constants/theme';
import { isValidEmail } from '@/lib/validation';
import { useAuth } from '@/providers/AuthProvider';
import { LoginError } from '@/services/auth/authService';

/**
 * Degradado sobre la foto: claro arriba para que se vea el bosque y más oscuro abajo, donde va el texto.
 * En el celular usa el gradiente nativo de React Native; en la web, el de CSS.
 */
const HERO_GRADIENT = 'linear-gradient(180deg, rgba(12,36,28,0.35) 0%, rgba(12,36,28,0.45) 50%, rgba(12,36,28,0.7) 100%)';
const heroShadeGradient = Platform.OS === 'web' ? ({ backgroundImage: HERO_GRADIENT } as object) : { experimental_backgroundImage: HERO_GRADIENT };


/** La foto llena todo el espacio aunque la pantalla sea más grande que la imagen (en web no lo hacía solo). */
const COVER = { width: '100%', height: '100%' } as const;

/**
 * A1 · Inicio de sesión (01 Acceso)
 * 1–3 Sign in → role home (R1 / C1 / AD1) · 4 wrong credentials / locked → inline error · 5 Recuperar acceso → reset e-mail.
 * AUTH POST /auth/token (OAuth 2.0 + PKCE) · AUTH POST /auth/recover · DEVICE secure storage of refresh token.
 */
export default function LoginScreen() {
	const { login, recover } = useAuth();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [remember, setRemember] = useState(true);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
	const [notice, setNotice] = useState<string | null>(null);
	// Una foto distinta del bosque cada vez que se abre la pantalla.
	const [photo] = useState(() => pickHeroPhoto());

	const submit = async () => {
		setNotice(null);
		setError(null);
		const errs: typeof fieldErrors = {};
		if (!isValidEmail(email)) errs.email = 'Ingresa tu correo institucional.';
		if (!password) errs.password = 'Ingresa tu contraseña.';
		setFieldErrors(errs);
		if (Object.keys(errs).length) return;
		setLoading(true);
		try {
			// On success the session flips the route guards and index sends the user to their role home.
			await login(email, password, remember);
		} catch (e) {
			setError(e instanceof LoginError ? e.message : 'No pudimos iniciar sesión.');
			setLoading(false);
		}
	};

	const onRecover = async () => {
		setError(null);
		if (!isValidEmail(email)) {
			setFieldErrors({ email: 'Escribe tu correo institucional para recuperar el acceso.' });
			return;
		}
		try {
			await recover(email);
			setNotice(`Te enviamos un correo a ${email.trim()} para restablecer tu acceso.`);
		} catch {
			setError('No pudimos enviar el correo de recuperación. Inténtalo más tarde.');
		}
	};

	return (
		// Foto real del bosque de fondo en toda la pantalla; encima, el título y el formulario en una tarjeta.
		<ImageBackground source={photo.source} resizeMode="cover" imageStyle={COVER} style={styles.bg} testID="login-hero">
			<View pointerEvents="none" style={[styles.heroShade, heroShadeGradient]} />
			<Text style={styles.heroCredit} accessibilityLabel={`${photo.description}. Foto: ${photo.credit}`}>
				Foto: {photo.credit}
			</Text>
			<SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
				<KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
					<ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
						<View style={styles.column}>
							<View style={styles.hero}>
								<View style={styles.logo}>
									<Icon name="feather" size={22} color="#FFFFFF" />
								</View>
								<Text style={styles.heroTitle}>Primavera segura</Text>
								<Text style={styles.heroSubtitle}>Respuesta y Monitoreo</Text>
								<Text style={styles.heroCaption}>Cuidar el bosque. Conectar la respuesta.</Text>
							</View>

							<View style={styles.form}>
								<View>
									<Text accessibilityRole="header" style={typography.h2}>
										Bienvenido de nuevo
									</Text>
									<Text style={typography.caption}>Ingresa con tu cuenta institucional.</Text>
								</View>

								<TextField
									label="Correo institucional"
									icon="mail"
									value={email}
									onChangeText={setEmail}
									autoCapitalize="none"
									autoComplete="email"
									keyboardType="email-address"
									placeholder="nombre@brigadas.demo"
									error={fieldErrors.email}
									testID="login-email"
								/>
								<TextField
									label="Contraseña"
									secureToggle
									value={password}
									onChangeText={setPassword}
									autoComplete="password"
									placeholder="••••••••"
									error={fieldErrors.password}
									testID="login-password"
									onSubmitEditing={submit}
								/>

								<View style={styles.between}>
									<Checkbox label="Recordar sesión" checked={remember} onChange={setRemember} />
									<Button label="Recuperar acceso" variant="link" onPress={onRecover} />
								</View>

								{error ? <Banner tone="danger" message={error} testID="login-error" /> : null}
								{notice ? <Banner tone="success" message={notice} testID="login-notice" /> : null}

								<Button label="Iniciar sesión" icon="arrow-right" loading={loading} onPress={submit} testID="login-submit" />

								<View style={styles.rbac}>
									<Icon name="shield" size={13} color={colors.textMuted} />
									<Text style={typography.caption}>Acceso según tu rol y permisos</Text>
								</View>

								<View style={styles.demo}>
									<Text style={styles.demoTag}>ENTORNO DE DEMOSTRACIÓN</Text>
									<Text style={styles.demoText}>Proyecto universitario · Datos ficticios. No sustituye a los servicios de emergencia.</Text>
									<Text style={styles.demoText}>¿Necesitas una cuenta? Contacta a tu coordinación.</Text>
								</View>

								<PartnerLogos />
							</View>
						</View>
					</ScrollView>
				</KeyboardAvoidingView>
			</SafeAreaView>
		</ImageBackground>
	);
}

const styles = StyleSheet.create({
	bg: { flex: 1, backgroundColor: colors.primary },
	safe: { flex: 1 },
	scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
	column: { width: '100%', maxWidth: 460, alignSelf: 'center', gap: spacing.lg },
	hero: { gap: 4, paddingTop: spacing.xl },
	heroShade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
	heroCredit: { position: 'absolute', top: spacing.md, right: spacing.lg, zIndex: 2, fontSize: 9, color: 'rgba(255,255,255,0.8)', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 3 },
	logo: { width: 40, height: 40, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl },
	heroTitle: { color: '#FFFFFF', fontSize: 28, fontFamily: fonts.display, textShadowColor: 'rgba(0,0,0,0.45)', textShadowRadius: 6 },
	heroSubtitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.45)', textShadowRadius: 6 },
	heroCaption: { color: 'rgba(255,255,255,0.9)', fontSize: 12, textShadowColor: 'rgba(0,0,0,0.55)', textShadowRadius: 4 },
	form: { padding: spacing.xl, gap: spacing.md, backgroundColor: 'rgba(250,247,240,0.97)', borderRadius: radius.lg, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
	between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
	rbac: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
	demo: { alignItems: 'center', gap: 6, marginTop: spacing.md },
	demoTag: { fontSize: 10, fontWeight: '800', color: colors.primary, backgroundColor: colors.primarySoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
	demoText: { fontSize: 11, color: colors.textMuted, textAlign: 'center' },
});
