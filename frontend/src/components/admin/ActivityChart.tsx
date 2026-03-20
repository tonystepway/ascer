import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { statsApi } from '../../lib/stats-api';

interface ChartData {
  date: string;
  registrations: number;
  activeUsers: number;
  participations: number;
}

export const ActivityChart: React.FC = () => {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActivityData();
  }, []);

  const loadActivityData = async () => {
    try {
      setLoading(true);
      // Загружаем данные за последние 30 дней
      const to = new Date();
      const from = new Date();
      from.setDate(from.getDate() - 30);

      const response = await statsApi.getDailyStats(
        from.toISOString().split('T')[0],
        to.toISOString().split('T')[0]
      );

      const chartData: ChartData[] = response.stats.map((stat: { date: string; newRegistrations: number; activeUsers: number; totalParticipations: number }) => ({
        date: new Date(stat.date).toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'short',
        }),
        registrations: stat.newRegistrations,
        activeUsers: stat.activeUsers,
        participations: stat.totalParticipations,
      }));

      setData(chartData);
    } catch (error) {
      console.error('Failed to load activity data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-white/10">
        <p className="text-white/60 text-center">Загрузка графика...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-white/10">
      <h2 className="text-lg font-semibold text-white mb-4">
        📈 Активность по дням (30 дней)
      </h2>

      {data.length === 0 ? (
        <p className="text-white/60 text-center py-8">Нет данных за выбранный период</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3A3A3C" />
            <XAxis 
              dataKey="date" 
              stroke="#6B6B6B"
              tick={{ fill: '#6B6B6B', fontSize: 12 }}
            />
            <YAxis 
              stroke="#6B6B6B"
              tick={{ fill: '#6B6B6B', fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#2C2C2E',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
              }}
              labelStyle={{ color: '#fff' }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="registrations"
              stroke="#0A84FF"
              strokeWidth={2}
              dot={false}
              name="Регистрации"
            />
            <Line
              type="monotone"
              dataKey="activeUsers"
              stroke="#30D158"
              strokeWidth={2}
              dot={false}
              name="Активные"
            />
            <Line
              type="monotone"
              dataKey="participations"
              stroke="#BF5AF2"
              strokeWidth={2}
              dot={false}
              name="Участия"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};
