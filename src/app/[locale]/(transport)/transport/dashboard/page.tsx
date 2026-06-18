'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Bus, Route, Users, MapPin, Navigation } from 'lucide-react';

export default function TransportDashboard() {
  const t = useTranslations();
  const [routes, setRoutes] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/transport');
      const data = await res.json();
      if (data.success) setRoutes(data.data);
      setLoading(false);
    };
    load();
  }, []);

  const totalStudents = routes.reduce((sum, r) => sum + (r.total_students as number || 0), 0);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><Bus size={24} style={{ marginRight: '8px' }} />{t('transport.fleetOverview')}</h1>
      </div>

      <div className="grid grid-4 mb-lg">
        <div className="stats-card indigo"><div className="stats-icon indigo"><Bus size={22} /></div><div className="card-value">{routes.length}</div><div className="card-subtitle">Total Buses</div></div>
        <div className="stats-card teal"><div className="stats-icon teal"><Navigation size={22} /></div><div className="card-value">{routes.filter(r => r.status === 'in-transit').length}</div><div className="card-subtitle">{t('transport.inTransit')}</div></div>
        <div className="stats-card gold"><div className="stats-icon gold"><Route size={22} /></div><div className="card-value">{routes.length}</div><div className="card-subtitle">{t('transport.allRoutes')}</div></div>
        <div className="stats-card danger"><div className="stats-icon danger"><Users size={22} /></div><div className="card-value">{totalStudents}</div><div className="card-subtitle">{t('transport.students')}</div></div>
      </div>

      {loading ? <div className="skeleton" style={{ height: '300px' }} /> : (
        <div className="grid grid-2">
          {routes.map(r => {
            const stops = (r.stops || []) as Array<Record<string, unknown>>;
            return (
              <div key={r.id as string} className="card">
                <div className="flex-between mb-md">
                  <div>
                    <h3 style={{ fontSize: '1rem', marginBottom: '2px' }}>{r.route_name as string}</h3>
                    <span className="text-sm text-muted">{r.bus_number as string}</span>
                  </div>
                  <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                    <div className="bus-active-dot"></div>
                    <span className="badge badge-event">{t('transport.inTransit')}</span>
                  </div>
                </div>
                <div className="flex gap-lg text-sm mb-md">
                  <span className="flex gap-xs" style={{ alignItems: 'center' }}><Users size={14} /> {r.total_students as number} students</span>
                  <span className="flex gap-xs" style={{ alignItems: 'center' }}><MapPin size={14} /> {stops.length} stops</span>
                </div>
                <div className="flex gap-sm text-sm text-muted">
                  <strong>{t('transport.driverName')}:</strong> {r.driver_name as string || 'N/A'} • {r.driver_phone as string || ''}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
