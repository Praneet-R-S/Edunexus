'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';

export default function HomePage() {
  const router = useRouter();
  const locale = useLocale();

  useEffect(() => {
    const user = localStorage.getItem('edunexus-user');
    if (user) {
      const { role } = JSON.parse(user);
      const roleMap: Record<string, string> = {
        student: 'student', parent: 'student',
        teacher: 'teacher', admin: 'admin',
        transport: 'transport', driver: 'transport',
      };
      router.replace(`/${locale}/${roleMap[role] || 'student'}/dashboard`);
    } else {
      router.replace(`/${locale}/login`);
    }
  }, [router, locale]);

  return (
    <div className="flex-center" style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <div className="loader"></div>
    </div>
  );
}
