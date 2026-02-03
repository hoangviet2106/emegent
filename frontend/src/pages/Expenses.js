import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const CATEGORIES = ['food', 'transport', 'shopping', 'bills', 'entertainment', 'health', 'other'];

const categoryColors = {
  food: 'from-orange-500 to-red-500',
  transport: 'from-blue-500 to-cyan-500',
  shopping: 'from-pink-500 to-purple-500',
  bills: 'from-yellow-500 to-orange-500',
  entertainment: 'from-purple-500 to-pink-500',
  health: 'from-green-500 to-emerald-500',
  other: 'from-gray-500 to-slate-500'
};

export const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'other',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const response = await axios.get(`${API_URL}/expenses`);
      setExpenses(response.data);
    } catch (error) {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, amount: parseFloat(formData.amount) };
      if (editingExpense) {
        await axios.put(`${API_URL}/expenses/${editingExpense.id}`, payload);
        toast.success('Expense updated successfully!');
      } else {
        await axios.post(`${API_URL}/expenses`, payload);
        toast.success('Expense added successfully!');
      }
      fetchExpenses();
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Failed to save expense');
    }
  };

  const handleDelete = async (expenseId) => {
    try {
      await axios.delete(`${API_URL}/expenses/${expenseId}`);
      toast.success('Expense deleted successfully!');
      fetchExpenses();
    } catch (error) {
      toast.error('Failed to delete expense');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      amount: '',
      category: 'other',
      date: new Date().toISOString().split('T')[0],
      description: ''
    });
    setEditingExpense(null);
  };

  const openEditDialog = (expense) => {
    setEditingExpense(expense);
    setFormData({
      title: expense.title,
      amount: expense.amount.toString(),
      category: expense.category,
      date: expense.date,
      description: expense.description || ''
    });
    setIsDialogOpen(true);
  };

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  if (loading) {
    return <div className="text-muted-foreground" data-testid="expenses-loading">Loading...</div>;
  }

  return (
    <div className="space-y-6" data-testid="expenses-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-heading font-bold mb-2">Expenses</h1>
          <p className="text-muted-foreground text-lg">Track your spending</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button
              className="rounded-full bg-primary hover:scale-105 transition-transform font-bold shadow-lg"
              data-testid="add-expense-button"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-surface" data-testid="expense-dialog">
            <DialogHeader>
              <DialogTitle className="text-2xl font-heading">
                {editingExpense ? 'Edit Expense' : 'Add New Expense'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="glass-input"
                  required
                  data-testid="expense-title-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount ($)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="glass-input"
                  required
                  data-testid="expense-amount-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger className="glass-input" data-testid="expense-category-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-surface">
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="glass-input"
                    required
                    data-testid="expense-date-input"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="glass-input"
                  data-testid="expense-description-input"
                />
              </div>
              <Button type="submit" className="w-full rounded-full font-bold h-12" data-testid="expense-submit-button">
                {editingExpense ? 'Update Expense' : 'Add Expense'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-8 text-center"
        data-testid="total-expenses-card"
      >
        <h2 className="text-lg text-muted-foreground mb-2">Total Expenses</h2>
        <p className="text-6xl font-bold font-heading bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          ${totalExpenses.toFixed(2)}
        </p>
      </motion.div>

      <div className="space-y-4" data-testid="expenses-list">
        <AnimatePresence>
          {expenses.map((expense, index) => (
            <motion.div
              key={expense.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.01, x: 4 }}
              className="glass-card p-6"
              data-testid={`expense-item-${expense.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${categoryColors[expense.category]} flex items-center justify-center`}>
                    <span className="text-white font-bold text-lg">
                      {expense.category.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">{expense.title}</h3>
                    {expense.description && (
                      <p className="text-muted-foreground text-sm">{expense.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span className="capitalize">{expense.category}</span>
                      <span>{new Date(expense.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold">${expense.amount.toFixed(2)}</p>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => openEditDialog(expense)}
                    className="p-2 rounded-xl hover:bg-white/10"
                    data-testid={`expense-edit-button-${expense.id}`}
                  >
                    <Edit2 className="w-5 h-5 text-blue-400" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDelete(expense.id)}
                    className="p-2 rounded-xl hover:bg-white/10"
                    data-testid={`expense-delete-button-${expense.id}`}
                  >
                    <Trash2 className="w-5 h-5 text-red-400" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {expenses.length === 0 && (
        <div className="text-center py-12 glass-card" data-testid="expenses-empty-state">
          <p className="text-muted-foreground text-lg">No expenses yet. Add your first expense!</p>
        </div>
      )}
    </div>
  );
};
