import { useEffect, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { isForbidden } from '@/services/http/errors';
import { onDemoDbChange } from '@/services/mock/persist';
import type { Services } from '@/services/container';
import { AuthProvider } from './AuthProvider';
import { ServicesProvider } from './ServicesProvider';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // 403 never succeeds on retry; offline reads come from the device cache.
        retry: (count, error) => process.env.NODE_ENV !== 'test' && !isForbidden(error) && count < 2,
        staleTime: 30_000,
      },
      mutations: { retry: false },
    },
  });
}

const FALLBACK_METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

export function AppProviders({ services, children }: { services: Services; children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  // Demo web: si otra pestaña cambió algo (nuevo incidente, alerta…), se vuelven a pedir los datos.
  useEffect(() => onDemoDbChange(() => void queryClient.invalidateQueries()), [queryClient]);
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics ?? FALLBACK_METRICS}>
      <ServicesProvider services={services}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>{children}</AuthProvider>
        </QueryClientProvider>
      </ServicesProvider>
    </SafeAreaProvider>
  );
}
