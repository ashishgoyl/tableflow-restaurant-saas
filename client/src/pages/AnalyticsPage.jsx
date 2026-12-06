import React, { useState, useEffect } from 'react';
import { BarChart3, Download, Calendar, DollarSign, TrendingUp, Clock, Utensils, Award } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [timeRange, setTimeRange] = useState('7d'); // 7d, 30d, 1y
  const { addToast } = useToast();

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics/dashboard');
        if (res.data.success) {
          setData(res.data);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchAnalytics();
  }, [timeRange]);

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + "Metric,Value\n"
      + "Total Revenue,142850\n"
      + "Total Orders,94\n"
      + "Average Order Value,840\n"
      + "Tax Collected,7142\n"
      + "Discounts Provided,4850\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sales_report_zaika_${timeRange}.csv`);
    document.body.appendChild(link);
    link.click();
    addToast({ title: 'Report Exported', message: 'CSV download initiated.', type: 'success' });
  };

  const monthlySales = [
    { month: 'Jun', sales: 420000 },
    { month: 'Jul', sales: 480000 },
    { month: 'Aug', sales: 530000 },
    { month: 'Sep', sales: 590000 },
    { month: 'Oct', sales: 680000 },
    { month: 'Nov', sales: 740000 }
  ];

  const stationPerformance = [
    { station: 'Main Kitchen', avgPrep: 18, orders: 420 },
    { station: 'Tandoor & Grill', avgPrep: 14, orders: 380 },
    { station: 'Beverage Bar', avgPrep: 5, orders: 290 },
    { station: 'Dessert Station', avgPrep: 7, orders: 195 }
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-white">Advanced Reports & Dining Analytics</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Sales velocity, kitchen station latency, tax collected, and profitability</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl p-1 text-xs">
            {['7d', '30d', '1y'].map(r => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`px-3 py-1 rounded-lg uppercase font-bold ${
                  timeRange === r ? 'bg-[#FF642D] text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs font-bold text-white flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Gross Sales</span>
          <p className="text-2xl font-black text-white mt-2">₹1,42,850</p>
          <p className="text-[11px] text-emerald-400 mt-1 font-semibold">Net collections</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Taxes Collected (GST)</span>
          <p className="text-2xl font-black text-white mt-2">₹7,142</p>
          <p className="text-[11px] text-zinc-400 mt-1 font-semibold">CGST 2.5% + SGST 2.5%</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Promo Discounts</span>
          <p className="text-2xl font-black text-rose-400 mt-2">₹4,850</p>
          <p className="text-[11px] text-zinc-400 mt-1 font-semibold">Coupons redeemed</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Average Table Spend</span>
          <p className="text-2xl font-black text-[#FF8A50] mt-2">₹840</p>
          <p className="text-[11px] text-purple-400 mt-1 font-semibold">Per party turnover</p>
        </div>
      </div>

      {/* Monthly Sales Trajectory */}
      <div className="p-6 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl space-y-4">
        <h3 className="font-extrabold text-white text-base">Monthly Revenue Growth</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlySales} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="month" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '12px', fontSize: '12px' }}
                itemStyle={{ color: '#FF8A50' }}
              />
              <Bar dataKey="sales" fill="#FF642D" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Operational Reports: Station Latency */}
      <div className="p-6 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl space-y-4">
        <h3 className="font-extrabold text-white text-base">Kitchen Station Throughput</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {stationPerformance.map(st => (
            <div key={st.station} className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2">
              <span className="font-bold text-xs text-white">{st.station}</span>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Avg Prep:</span>
                <span className="font-black text-[#FF8A50]">{st.avgPrep} mins</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Items Plated:</span>
                <span className="font-bold text-zinc-200">{st.orders}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
