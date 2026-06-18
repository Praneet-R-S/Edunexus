'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Megaphone, Search } from 'lucide-react';

export default function StudentAnnouncementsPage() {
  const t = useTranslations();
  const [announcements, setAnnouncements] = useState<Array<Record<string, unknown>>>([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/announcements?category=${filter}&limit=50`);
        const data = await res.json();
        if (data.success) setAnnouncements(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [filter]);

  const catColors: Record<string, string> = { circular: '#5C6BC0', notice: '#F9A825', holiday: '#1E88E5', event: '#00897B', emergency: '#E53935' };
  const categories = ['all', 'circular', 'notice', 'holiday', 'event', 'emergency'];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><Megaphone size={24} style={{ marginRight: '8px' }} />{t('announcements.title')}</h1>
      </div>

      <div className="tabs">
        {categories.map(c => (
          <button key={c} className={`tab ${filter === c ? 'active' : ''}`} onClick={() => { setFilter(c); setLoading(true); }}>
            {c === 'all' ? t('common.all') : t(`announcements.${c}`)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex-col gap-md">{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '80px' }} />)}</div>
      ) : (
        <div className="flex-col gap-md">
          {announcements.map(ann => (
            <div key={ann.id as string} className="card" style={{ borderLeft: `4px solid ${catColors[ann.category as string]}` }}>
              <div className="flex-between mb-sm">
                <div className="flex gap-md" style={{ alignItems: 'center' }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: 'var(--radius-md)',
                    background: `${catColors[ann.category as string]}15`, color: catColors[ann.category as string],
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Megaphone size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem' }}>{ann.title as string}</h4>
                    <span className="text-xs text-muted">
                      {ann.author_name as string} • {new Date(ann.published_at as string || ann.created_at as string).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <span className={`badge badge-${ann.category}`}>{t(`announcements.${ann.category}`)}</span>
              </div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{ann.content as string}</p>
              {(ann.read_count !== undefined) && (
                <div className="text-xs text-tertiary mt-sm">
                  {t('announcements.readBy')} {ann.read_count as number}/{ann.total_recipients as number}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
