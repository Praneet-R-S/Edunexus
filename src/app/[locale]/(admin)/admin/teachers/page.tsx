'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { UserCheck, Mail, Phone, BookOpen } from 'lucide-react';

export default function AdminTeachersPage() {
  const t = useTranslations();
  const [teachers, setTeachers] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/teachers');
      const data = await res.json();
      if (data.success) setTeachers(data.data);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><UserCheck size={24} style={{ marginRight: '8px' }} />{t('admin.teacherDatabase')}</h1>
      </div>

      {loading ? <div className="skeleton" style={{ height: '300px' }} /> : (
        <div className="grid grid-auto">
          {teachers.map(tch => (
            <div key={tch.id as string} className="card card-interactive">
              <div className="flex gap-md" style={{ alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, var(--primary-400), var(--accent-gold))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 700, fontSize: '1rem',
                }}>{(tch.name as string).split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{tch.name as string}</div>
                  <span className="badge badge-circular">{tch.subject as string}</span>
                </div>
              </div>
              <div className="flex-col gap-sm text-sm">
                <div className="flex gap-sm text-muted" style={{ alignItems: 'center' }}><Mail size={14} /> {tch.email as string}</div>
                <div className="flex gap-sm text-muted" style={{ alignItems: 'center' }}><Phone size={14} /> {tch.phone as string || 'N/A'}</div>
                <div className="flex gap-sm text-muted" style={{ alignItems: 'center' }}><BookOpen size={14} /> Classes: {tch.classes_assigned as string}</div>
                <div className="text-xs text-tertiary">{tch.qualification as string}</div>
              </div>
              {tch.is_class_teacher ? (
                <div className="badge badge-event mt-md">Class Teacher of {tch.class_teacher_of as string}</div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
