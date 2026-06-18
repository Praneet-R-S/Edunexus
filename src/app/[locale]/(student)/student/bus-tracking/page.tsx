'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Bus, MapPin, Phone, Navigation, Clock } from 'lucide-react';

export default function BusTrackingPage() {
  const t = useTranslations();
  const [routes, setRoutes] = useState<Array<Record<string, unknown>>>([]);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/transport');
      const data = await res.json();
      if (data.success) {
        setRoutes(data.data);
        if (data.data.length > 0) setSelectedRoute(data.data[0].id);
      }
      setLoading(false);
    };
    load();
  }, []);

  const route = routes.find(r => r.id === selectedRoute);
  const stops = (route?.stops || []) as Array<Record<string, unknown>>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><Bus size={24} style={{ marginRight: '8px' }} />{t('transport.title')}</h1>
      </div>

      {loading ? <div className="skeleton" style={{ height: '400px' }} /> : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
          {/* Route Info */}
          <div className="flex-col gap-lg">
            {/* Route Selector */}
            <div className="card">
              <h3 className="card-title mb-md">{t('transport.allRoutes')}</h3>
              <div className="flex-col gap-sm">
                {routes.map(r => (
                  <div
                    key={r.id as string}
                    onClick={() => setSelectedRoute(r.id as string)}
                    className="card-interactive"
                    style={{
                      padding: 'var(--space-md)', borderRadius: 'var(--radius-md)',
                      background: selectedRoute === r.id ? 'rgba(92, 107, 192, 0.1)' : 'var(--bg-tertiary)',
                      border: selectedRoute === r.id ? '1px solid var(--primary-400)' : '1px solid var(--border-color)',
                    }}
                  >
                    <div className="flex-between">
                      <div className="flex gap-md" style={{ alignItems: 'center' }}>
                        <div style={{
                          width: '40px', height: '40px', borderRadius: 'var(--radius-md)',
                          background: 'rgba(30, 136, 229, 0.15)', color: '#1E88E5',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <Bus size={20} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{r.route_name as string}</div>
                          <div className="text-xs text-muted">{r.bus_number as string} • {r.total_students as number} students</div>
                        </div>
                      </div>
                      <div className="bus-active-dot"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Driver Info */}
            {route && (
              <div className="card">
                <h3 className="card-title mb-md">{t('transport.driverName')}</h3>
                <div className="flex gap-md" style={{ alignItems: 'center' }}>
                  <div style={{
                    width: '48px', height: '48px', borderRadius: 'var(--radius-full)',
                    background: 'linear-gradient(135deg, var(--accent-teal), var(--primary-400))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontWeight: 700, fontSize: '1.125rem',
                  }}>
                    {(route.driver_name as string)?.[0] || 'D'}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{route.driver_name as string}</div>
                    <div className="text-sm text-muted flex gap-sm" style={{ alignItems: 'center' }}>
                      <Phone size={12} /> {route.driver_phone as string}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Stops & Map */}
          <div className="flex-col gap-lg">
            {route && (
              <div className="card">
                <h3 className="card-title mb-md"><MapPin size={16} style={{ marginRight: '6px' }} />{t('transport.stops')}</h3>
                <div className="flex-col">
                  {stops.map((stop, i) => (
                    <div key={stop.id as string} className="flex gap-md" style={{ alignItems: 'flex-start', padding: 'var(--space-md) 0' }}>
                      {/* Timeline */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '24px' }}>
                        <div style={{
                          width: '12px', height: '12px', borderRadius: '50%',
                          background: i === 0 ? 'var(--success)' : 'var(--primary-400)',
                          border: '2px solid var(--bg-card)',
                          boxShadow: `0 0 0 2px ${i === 0 ? 'var(--success)' : 'var(--primary-400)'}`,
                        }} />
                        {i < stops.length - 1 && (
                          <div style={{ width: '2px', height: '40px', background: 'var(--border-color)' }} />
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                          {stop.stop_order as number}. {stop.stop_name as string}
                        </div>
                        <div className="text-xs text-muted">
                          {stop.students_count as number} students • ETA: {(stop.eta as string) || '~8:15 AM'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Simulated Map */}
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{
                height: '250px', background: 'linear-gradient(135deg, var(--bg-tertiary), var(--bg-secondary))',
                display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 'var(--radius-md)',
                position: 'relative',
              }}>
                <div style={{ textAlign: 'center' }}>
                  <Navigation size={48} color="var(--primary-400)" style={{ marginBottom: '8px', opacity: 0.5 }} />
                  <p className="text-sm text-muted">{t('transport.liveTracking')}</p>
                  <p className="text-xs text-tertiary">Google Maps integration ready</p>
                </div>
                {/* Simulated bus position */}
                <div style={{
                  position: 'absolute', bottom: '30%', left: '40%',
                  width: '24px', height: '24px', borderRadius: '50%',
                  background: 'var(--primary-400)', animation: 'pulse 2s infinite',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Bus size={12} color="white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
