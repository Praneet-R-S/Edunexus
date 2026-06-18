'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { GraduationCap, Search, Plus, Download } from 'lucide-react';

export default function AdminStudentsPage() {
  const t = useTranslations();
  const [students, setStudents] = useState<Array<Record<string, unknown>>>([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const params = new URLSearchParams();
      if (classFilter) params.set('class', classFilter);
      const res = await fetch(`/api/students?${params}`);
      const data = await res.json();
      if (data.success) setStudents(data.data);
      setLoading(false);
    };
    load();
  }, [classFilter]);

  const filtered = students.filter(s => 
    !search || (s.name as string).toLowerCase().includes(search.toLowerCase()) ||
    (s.roll_number as string).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><GraduationCap size={24} style={{ marginRight: '8px' }} />{t('admin.studentDatabase')}</h1>
        <div className="flex gap-sm">
          <button className="btn btn-secondary"><Download size={16} /> {t('common.export')}</button>
          <button className="btn btn-primary"><Plus size={16} /> {t('admin.addStudent')}</button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-md mb-lg">
        <div className="topnav-search" style={{ flex: 1, maxWidth: '400px' }}>
          <Search className="topnav-search-icon" size={16} />
          <input type="text" placeholder={t('common.search')} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="select" value={classFilter} onChange={e => { setClassFilter(e.target.value); setLoading(true); }} style={{ width: '140px' }}>
          <option value="">{t('common.all')} Classes</option>
          <option value="8">Class 8</option><option value="9">Class 9</option><option value="10">Class 10</option>
        </select>
      </div>

      {loading ? <div className="skeleton" style={{ height: '400px' }} /> : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>{t('attendance.rollNumber')}</th>
                <th>{t('attendance.studentName')}</th>
                <th>{t('attendance.class')}</th>
                <th>{t('attendance.section')}</th>
                <th>Parent</th>
                <th>Gender</th>
                <th>DOB</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id as string}>
                  <td style={{ fontWeight: 600 }}>{s.roll_number as string}</td>
                  <td>
                    <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                      <div style={{
                        width: '32px', height: '32px', borderRadius: 'var(--radius-full)',
                        background: 'linear-gradient(135deg, var(--primary-400), var(--accent-teal))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontSize: '0.6875rem', fontWeight: 600,
                      }}>{(s.name as string).split(' ').map(n => n[0]).join('')}</div>
                      {s.name as string}
                    </div>
                  </td>
                  <td>{s.class_name as string}</td>
                  <td>{s.section as string}</td>
                  <td className="text-muted">{s.parent_name as string || '-'}</td>
                  <td className="text-muted">{s.gender as string || '-'}</td>
                  <td className="text-muted">{s.date_of_birth ? new Date(s.date_of_birth as string).toLocaleDateString() : '-'}</td>
                  <td><button className="btn btn-ghost btn-sm">{t('common.view')}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-sm text-muted mt-md">{filtered.length} students found</p>
    </div>
  );
}
