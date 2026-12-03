import { fireEvent, pressRole, screen, signInAs, waitFor, createTestEnv } from '../helpers/testApp';

/** R1 + protocolos: checklist de turno, pase de lista y protocolos/directorio sin conexión. */
describe('R9 · Apoyo en campo (funciona sin señal)', () => {
  beforeEach(async () => {
    createTestEnv();
    await signInAs('responder');
    await screen.findByTestId('mission-card');
  });

  it('marca el checklist "Antes de salir" y pasa lista en base', async () => {
    expect(screen.getByText('0 de 4')).toBeTruthy();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Botiquín completo' }));
    expect(await screen.findByText('1 de 4')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('roll-call'));
    expect(await screen.findByTestId('roll-call-done')).toBeTruthy();
  });

  it('Protocolos abre la guía, que se despliega paso a paso', async () => {
    await pressRole('Protocolos');
    await waitFor(() => expect(screen).toHavePathname('/protocolos'));
    expect(await screen.findByTestId('offline-ready')).toBeTruthy();
    await pressRole('Sangrado');
    expect(await screen.findByText(/Presiona directo sobre la herida/)).toBeTruthy();
  });

  it('Pedir apoyo muestra primero el directorio con el 911', async () => {
    await fireEvent.press(screen.getByTestId('ask-support'));
    await waitFor(() => expect(screen).toHavePathname('/protocolos'));
    expect(await screen.findByTestId('emergency-directory')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Llamar 911' })).toBeTruthy();
  });

  it('funciona aunque no haya señal', async () => {
    const env = createTestEnv();
    await signInAs('responder');
    await screen.findByTestId('mission-card');
    env.goOffline();
    await pressRole('Protocolos');
    expect(await screen.findByTestId('protocol-list')).toBeTruthy();
  });
});
