'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface OutletSales {
  filename: string;
  total_sales: number;
  total_orders: number;
  average_order_value: number;
}

export default function Dashboard() {
  const [salesData, setSalesData] = useState<OutletSales[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get<OutletSales[]>('http://127.0.0.1:8000/get_total_sales/')
      .then(response => {
        setSalesData(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching sales data:', error);
        setLoading(false);
      });
  }, []);

  const totalSales = salesData?.reduce((sum, outlet) => sum + outlet.total_sales, 0) || 0;
  const totalOrders = salesData?.reduce((sum, outlet) => sum + outlet.total_orders, 0) || 0;
  const avgOrderValue = totalOrders ? (totalSales / totalOrders).toFixed(2) : '0.00';

  return (
    <div className="space-y-8 p-6 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 min-h-screen">
      {/* Dashboard Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold text-white tracking-wide">📊 Sales Dashboard</h1>
        <span className="px-4 py-2 rounded-lg bg-green-600 text-white font-semibold shadow-lg">
          Updated: {new Date().toLocaleDateString()}
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Total Sales', value: `₹${totalSales.toLocaleString()}`, color: 'bg-blue-500', loading },
          { title: 'Total Orders', value: totalOrders.toLocaleString(), color: 'bg-green-500', loading },
          { title: 'Avg Order Value', value: `₹${parseFloat(avgOrderValue).toLocaleString()}`, color: 'bg-orange-500', loading }
        ].map((card, index) => (
          <div key={index} className={`${card.color} p-6 rounded-xl shadow-lg transform hover:scale-105 transition`}>
            <h3 className="text-lg font-medium text-white">{card.title}</h3>
            {card.loading ? (
              <div className="h-8 w-24 bg-gray-200 rounded animate-pulse mt-2"></div>
            ) : (
              <p className="text-3xl font-bold text-white mt-2">{card.value}</p>
            )}
          </div>
        ))}
      </div>

      {/* Sales Performance Chart */}
      <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-white mb-4">📈 Sales Performance Chart</h2>
        {loading ? (
          <div className="h-64 bg-gray-700 rounded animate-pulse"></div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#444" />
              <XAxis dataKey="filename" stroke="#ccc" />
              <YAxis stroke="#ccc" />
              <Tooltip contentStyle={{ backgroundColor: '#333', color: '#fff' }} />
              <Bar dataKey="total_sales" fill="#3b82f6" name="Total Sales" />
              <Bar dataKey="total_orders" fill="#10b981" name="Total Orders" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Detailed Outlet Performance */}
      <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-white mb-4">🏪 Outlet-wise Performance</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading
            ? Array(4).fill(0).map((_, index) => (
              <div key={index} className="h-24 bg-gray-700 rounded animate-pulse"></div>
            ))
            : (salesData?.map(outlet => (
              <div key={outlet.filename} className="bg-gray-900 p-5 rounded-lg border border-gray-700 shadow-md hover:border-blue-500 transition">
                <h3 className="text-xl font-semibold text-white">{outlet.filename.replace('.csv', '')}</h3>
                <p className="text-lg text-gray-300 mt-2">
                  💰 Total Sales: <span className="text-blue-400 font-bold">₹{outlet.total_sales.toLocaleString()}</span>
                </p>
                <p className="text-lg text-gray-300">
                  🛒 Total Orders: <span className="text-green-400 font-bold">{outlet.total_orders.toLocaleString()}</span>
                </p>
                <p className="text-lg text-gray-300">
                  📦 Avg Order Value: <span className="text-orange-400 font-bold">₹{outlet.average_order_value.toLocaleString()}</span>
                </p>
              </div>
            )))
          }
        </div>
      </div>
    </div>
  );
}
