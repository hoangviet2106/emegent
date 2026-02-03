import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { CheckSquare, Clock, AlertCircle, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export const Dashboard = () => {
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
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96" data-testid="dashboard-loading">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Tasks',
      value: stats?.total_tasks || 0,
      icon: CheckSquare,
      color: 'from-purple-500 to-pink-500',
      testId: 'stat-total-tasks'
    },
    {
      title: 'Completed',
      value: stats?.completed_tasks || 0,
      icon: Clock,
      color: 'from-green-500 to-emerald-500',
      testId: 'stat-completed-tasks'
    },
    {
      title: 'Pending',
      value: stats?.pending_tasks || 0,
      icon: AlertCircle,
      color: 'from-orange-500 to-red-500',
      testId: 'stat-pending-tasks'
    },
    {
      title: 'Total Expenses',
      value: `$${stats?.total_expenses?.toFixed(2) || '0.00'}`,
      icon: DollarSign,
      color: 'from-cyan-500 to-blue-500',
      testId: 'stat-total-expenses'
    },
  ];

  const priorityData = stats?.tasks_by_priority || {};
  const categoryData = stats?.expenses_by_category || {};

  return (
    <div className="space-y-8" data-testid="dashboard">
      <div>
        <h1 className="text-5xl font-heading font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground text-lg">Welcome back! Here's your overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02, y: -4 }}
              className="glass-card p-6"
              data-testid={card.testId}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">{card.title}</h3>
              <p className="text-3xl font-bold font-heading">{card.value}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
          data-testid="tasks-by-priority"
        >
          <h2 className="text-2xl font-heading font-semibold mb-6">Tasks by Priority</h2>
          <div className="space-y-4">
            {Object.entries(priorityData).map(([priority, count]) => {
              const colors = {
                high: 'bg-red-500',
                medium: 'bg-yellow-500',
                low: 'bg-green-500'
              };
              return (
                <div key={priority} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${colors[priority]}`} />
                    <span className="capitalize text-foreground">{priority}</span>
                  </div>
                  <span className="text-2xl font-bold">{count}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
          data-testid="expenses-by-category"
        >
          <h2 className="text-2xl font-heading font-semibold mb-6">Expenses by Category</h2>
          <div className="space-y-4">
            {Object.entries(categoryData).slice(0, 5).map(([category, amount]) => {
              return (
                <div key={category} className="flex items-center justify-between">
                  <span className="capitalize text-foreground">{category}</span>
                  <span className="text-xl font-bold">${amount.toFixed(2)}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-card p-6"
        data-testid="this-month-expenses"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-heading font-semibold mb-2">This Month's Expenses</h2>
            <p className="text-4xl font-bold font-heading">${stats?.expenses_this_month?.toFixed(2) || '0.00'}</p>
          </div>
          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center`}>
            {stats?.expenses_this_month > stats?.total_expenses / 2 ? (
              <TrendingUp className="w-8 h-8 text-white" />
            ) : (
              <TrendingDown className="w-8 h-8 text-white" />
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
