import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import carsData from '../data/data.json';
import type { Car } from '../types';
import { formatCurrency } from '../utils';

const COLORS = ['#059669', '#047857', '#10b981', '#065f46', '#34d399', '#0d9488', '#14b8a6', '#0f766e'];

export default function StatsPage() {
  const cars = carsData as Car[];

  const typeStats = useMemo(() => {
    const map = new Map<string, number>();
    cars.forEach((c) => map.set(c.type, (map.get(c.type) ?? 0) + 1));
    return Array.from(map, ([name, value]) => ({ name, value }));
  }, [cars]);

  const brandStats = useMemo(() => {
    const map = new Map<string, number>();
    cars.forEach((c) => map.set(c.brand, (map.get(c.brand) ?? 0) + 1));
    return Array.from(map, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [cars]);

  const priceByType = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>();
    cars.forEach((c) => {
      const prev = map.get(c.type) ?? { total: 0, count: 0 };
      map.set(c.type, { total: prev.total + c.pricePerDay, count: prev.count + 1 });
    });
    return Array.from(map, ([name, { total, count }]) => ({
      name,
      avgPrice: Math.round(total / count),
    }));
  }, [cars]);

  const locationStats = useMemo(() => {
    const map = new Map<string, number>();
    cars.forEach((c) => map.set(c.location, (map.get(c.location) ?? 0) + 1));
    return Array.from(map, ([name, value]) => ({ name, value }));
  }, [cars]);

  const summary = useMemo(() => ({
    total: cars.length,
    available: cars.filter((c) => c.available).length,
    avgPrice: Math.round(cars.reduce((s, c) => s + c.pricePerDay, 0) / cars.length),
    avgRating: (cars.reduce((s, c) => s + c.rating, 0) / cars.length).toFixed(1),
  }), [cars]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Thống kê <span className="text-emerald-700">đội xe</span>
        </h1>
        <p className="text-gray-600">Tổng quan về dàn xe cho thuê của GoCar</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
          <p className="text-3xl font-bold text-emerald-700">{summary.total}</p>
          <p className="text-sm text-gray-600 mt-1">Tổng số xe</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
          <p className="text-3xl font-bold text-green-700">{summary.available}</p>
          <p className="text-sm text-gray-600 mt-1">Xe còn trống</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
          <p className="text-2xl sm:text-3xl font-bold text-emerald-700">{formatCurrency(summary.avgPrice)}</p>
          <p className="text-sm text-gray-600 mt-1">Giá trung bình/ngày</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
          <p className="text-3xl font-bold text-amber-700">⭐ {summary.avgRating}</p>
          <p className="text-sm text-gray-600 mt-1">Đánh giá trung bình</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bar chart - brands */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Số lượng xe theo hãng</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={brandStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} name="Số xe" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart - types */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Phân bổ theo loại xe</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={typeStats}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
              >
                {typeStats.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar chart - avg price by type */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Giá trung bình theo loại xe</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priceByType}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Bar dataKey="avgPrice" fill="#047857" radius={[6, 6, 0, 0]} name="Giá TB" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart - locations */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Phân bổ theo khu vực</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={locationStats}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
              >
                {locationStats.map((_, index) => (
                  <Cell key={`loc-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
