'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Megaphone, Plus, Send } from 'lucide-react';

export default function AdminAnnouncementsPage() {
  const t = useTranslations();
  const [announcements, setAnnouncements] = useState<Array<Record<string, unknown>>>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', category: 'notice', target_audience: 'all', language: 'both' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/announcements?limit=50');
      const data = await res.json();
      if (data.success) setAnnouncements(data.data);
      setLoading(false);
    };
    load();
  }, []);

  const handlePublish = async () => {
    const user = JSON.parse(localStorage.getItem('edunexus-user') || '{}');
    await fetch('/api/announcements', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, author_id: user.id, author_name: user.name, author_role: user.role }),
    });
    setShowForm(false);
    const res = await fetch('/api/announcements?limit=50');
    const data = await res.json();
    if (data.success) setAnnouncements(data.data);
  };

  const catColors: Record<string, string> = { circular: '#5C6BC0', notice: '#F9A825', holiday: '#1E88E5', event: '#00897B', emergency: '#E53935' };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><Megaphone size={24} style={{ marginRight: '8px' }} />{t('announcements.title')}</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}><Plus size={18} /> {t('announcements.newAnnouncement')}</button>
      </div>

      {showForm && (
        <div className="card mb-lg animate-fadeUp">
          <h3 className="card-title mb-md">{t('announcements.compose')}</h3>
          <div className="grid grid-2 gap-md mb-md">
            <div className="input-group"><label>{t('announcements.announcementTitle')}</label><input className="input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
            <div className="input-group"><label>{t('announcements.selectCategory')}</label>
              <select className="select" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                <option value="notice">{t('announcements.notice')}</option>
                <option value="circular">{t('announcements.circular')}</option>
                <option value="holiday">{t('announcements.holiday')}</option>
                <option value="event">{t('announcements.event')}</option>
                <option value="emergency">{t('announcements.emergency')}</option>
              </select>
            </div>
          </div>
          <div className="input-group mb-md"><label>{t('announcements.announcementContent')}</label><textarea className="textarea" value={form.content} onChange={e => setForm({...form, content: e.target.value})} rows={4} /></div>
          <div className="flex gap-sm">
            <button className="btn btn-primary" onClick={handlePublish}><Send size={16} /> {t('announcements.publish')}</button>
            <button className="btn btn-ghost" onClick={() => setShowForm(false)}>{t('common.cancel')}</button>
          </div>
        </div>
      )}

      {loading ? <div className="skeleton" style={{ height: '300px' }} /> : (
        <div className="flex-col gap-md">
          {announcements.map(ann => (
            <div key={ann.id as string} className="card" style={{ borderLeft: `4px solid ${catColors[ann.category as string]}` }}>
              <div className="flex-between mb-sm">
                <h4>{ann.title as string}</h4>
                <span className={`badge badge-${ann.category}`}>{t(`announcements.${ann.category}`)}</span>
              </div>
              <p className="text-sm text-muted mb-sm">{ann.content as string}</p>
              <div className="flex-between text-xs text-tertiary">
                <span>{ann.author_name as string} • {new Date(ann.published_at as string || ann.created_at as string).toLocaleDateString()}</span>
                <span>{t('announcements.readBy')} {ann.read_count as number || 0}/{ann.total_recipients as number || 0}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
