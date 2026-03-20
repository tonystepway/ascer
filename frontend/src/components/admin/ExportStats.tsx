import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { statsApi } from '../../lib/stats-api';

export const ExportStats: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState('');

  // Генерация списка месяцев (текущий и предыдущие 11)
  const months = React.useMemo(() => {
    const result: { value: string; label: string }[] = [];
    const now = new Date();

    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const monthName = date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });

      result.push({
        value: `${year}-${month}`,
        label: monthName.charAt(0).toUpperCase() + monthName.slice(1),
      });
    }

    return result;
  }, []);

  const handleExport = () => {
    if (!selectedMonth) {
      alert('Выберите месяц для экспорта');
      return;
    }

    statsApi.exportStats(selectedMonth);
  };

  return (
    <div className="flex items-center gap-3">
      <select
        value={selectedMonth}
        onChange={(e) => setSelectedMonth(e.target.value)}
        className="bg-[#2C2C2E] text-white px-4 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-[#0A84FF]"
      >
        <option value="">Выберите месяц</option>
        {months.map(month => (
          <option key={month.value} value={month.value}>
            {month.label}
          </option>
        ))}
      </select>

      <button
        onClick={handleExport}
        disabled={!selectedMonth}
        className="flex items-center gap-2 px-4 py-2 bg-[#0A84FF] hover:bg-[#0070E0] disabled:bg-white/10 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors"
      >
        <Download size={18} />
        Скачать CSV
      </button>
    </div>
  );
};
