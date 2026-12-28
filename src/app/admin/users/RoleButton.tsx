'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RoleButton({
  id,
  nextRole,
  label,
}: {
  id: string;
  nextRole: 'ADMIN' | 'STUDENT';
  label: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onClick() {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch('/api/admin/users/role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, role: nextRole }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr((data as { error?: string }).error ?? 'አልተሳካም፣ እንደገና ይሞክሩ');
        return;
      }
      router.refresh();
    } catch {
      setErr('ግንኙነት ችግር፣ እንደገና ይሞክሩ');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onClick}
        disabled={busy}
        className="text-xs font-bold px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white"
      >
        {busy ? '…' : label}
      </button>
      {err && <span className="text-[11px] text-rose-300">{err}</span>}
    </div>
  );
}
