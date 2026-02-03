import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Download } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type, format) => {
    try {
      const response = await axios.get(`${API_URL}/export/${type}/${format}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`${type} exported successfully!`);
    } catch (error) {
      toast.error('Failed to export data');
    }
  };

  if (loading) {
    return <div className="text-muted-foreground" data-testid="reports-loading">Loading...</div>;
  }

  const taskPriorityData = Object.entries(stats?.tasks_by_priority || {}).map(([priority, count]) => ({
    name: priority.charAt(0).toUpperCase() + priority.slice(1),
    value: count
  }));

  const expenseCategoryData = Object.entries(stats?.expenses_by_category || {}).map(([category, amount]) => ({
    name: category.charAt(0).toUpperCase() + category.slice(1),
    value: parseFloat(amount.toFixed(2))
  }));

  const COLORS = ['#8b5cf6', '#06b6d4', '#f472b6', '#fbbf24', '#10b981', '#ef4444'];

  return (
    <div className="space-y-8" data-testid="reports-page">
      <div>
        <h1 className="text-5xl font-heading font-bold mb-2">Reports</h1>
        <p className="text-muted-foreground text-lg">Visualize your data</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6"
          data-testid="task-priority-chart"
        >
          <h2 className="text-2xl font-heading font-semibold mb-6">Tasks by Priority</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={taskPriorityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {taskPriorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  backdropFilter: 'blur(12px)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6"
          data-testid="expense-category-chart"
        >
          <h2 className="text-2xl font-heading font-semibold mb-6">Expenses by Category</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={expenseCategoryData}>
              <XAxis
                dataKey="name"
                stroke="#888"
                tick={{ fill: '#888' }}
              />
              <YAxis
                stroke="#888"
                tick={{ fill: '#888' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  backdropFilter: 'blur(12px)'
                }}
                formatter={(value) => `$${value}`}
              />
              <Bar dataKey="value" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-8"
        data-testid="export-section"
      >
        <h2 className="text-2xl font-heading font-semibold mb-6">Export Data</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Tasks</h3>
            <div className="flex gap-3">
              <Button
                onClick={() => handleExport('tasks', 'csv')}
                className="rounded-full flex-1"
                variant="outline"
                data-testid="export-tasks-csv"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              <Button
                onClick={() => handleExport('tasks', 'pdf')}
                className="rounded-full flex-1"
                variant="outline"
                data-testid="export-tasks-pdf"
              >
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Expenses</h3>
            <div className="flex gap-3">
              <Button
                onClick={() => handleExport('expenses', 'csv')}
                className="rounded-full flex-1"
                variant="outline"
                data-testid="export-expenses-csv"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              <Button
                onClick={() => handleExport('expenses', 'pdf')}
                className="rounded-full flex-1"
                variant="outline"
                data-testid="export-expenses-pdf"
              >
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
