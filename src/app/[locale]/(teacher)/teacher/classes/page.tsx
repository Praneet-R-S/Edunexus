'use client';
import { useTranslations } from 'next-intl';
import { Users } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function TeacherClassesPage() {
  const t = useTranslations();
  const [students, setStudents] = useState<Array<Record<string, unknown>>>([]);
  const [selectedClass, setSelectedClass] = useState('8B');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [cls, sec] = [selectedClass.slice(0, -1), selectedClass.slice(-1)];
      const res = await fetch(`/api/students?class=${cls}&section=${sec}`);
      const data = await res.json();
      if (data.success) setStudents(data.data);
      setLoading(false);
    };
    load();
  }, [selectedClass]);

  const classes = ['8A', '8B', '9A', '9B', '10A'];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><Users size={24} style={{ marginRight: '8px' }} />{t('nav.classes')}</h1>
      </div>
      <div className="tabs mb-lg">
        {classes.map(c => (
          <button key={c} className={`tab ${selectedClass === c ? 'active' : ''}`} onClick={() => setSelectedClass(c)}>
            Class {c}
          </button>
        ))}
      </div>
      {loading ? <div className="skeleton" style={{ height: '300px' }} /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>Roll No</th><th>Name</th><th>Gender</th><th>Parent</th><th>Blood Group</th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id as string}>
                  <td style={{ fontWeight: 600 }}>{s.roll_number as string}</td>
                  <td>{s.name as string}</td>
                  <td>{s.gender as string || '-'}</td>
                  <td className="text-muted">{s.parent_name as string || '-'}</td>
                  <td>{s.blood_group as string || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-sm text-muted mt-md">{students.length} students in Class {selectedClass}</p>
    </div>
  );
}
