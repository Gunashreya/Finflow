import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Transaction } from '../types';
import { format, parseISO, startOfDay } from 'date-fns';

interface ChartsProps {
  transactions: Transaction[];
}

const COLORS = ['#644fff', '#8372ff', '#a295ff', '#c1b8ff', '#452cff', '#b8aefc'];

export function Charts({ transactions }: ChartsProps) {
  const barData = useMemo(() => {
    const dailyMap: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const day = format(parseISO(t.date), 'MMM d');
        dailyMap[day] = (dailyMap[day] || 0) + t.amount;
      });
    
    return Object.entries(dailyMap)
      .map(([name, amount]) => ({ name, amount }))
      .slice(-7); // Last 7 days with activity
  }, [transactions]);

  const pieData = useMemo(() => {
    const categoryMap: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
      });
    
    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  if (transactions.length === 0) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="card p-6 h-[350px] bg-white/80 backdrop-blur-md">
        <h3 className="text-xs font-bold text-lavender-400 uppercase tracking-widest mb-6">Daily Expenses</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0eeff" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#a295ff', fontSize: 10, fontWeight: 600 }} 
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#a295ff', fontSize: 10, fontWeight: 600 }}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip 
              cursor={{ fill: '#f8f7ff' }}
              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(100, 79, 255, 0.1)' }}
            />
            <Bar dataKey="amount" fill="#644fff" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card p-6 h-[350px] bg-white/80 backdrop-blur-md">
        <h3 className="text-xs font-bold text-lavender-400 uppercase tracking-widest mb-6">Category Breakdown</h3>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(100, 79, 255, 0.1)' }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              iconType="circle"
              formatter={(value) => <span className="text-[10px] font-bold text-lavender-400 uppercase tracking-widest">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
