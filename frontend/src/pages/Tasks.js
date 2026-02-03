import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Plus, Edit2, Trash2, Check } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    due_date: ''
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API_URL}/tasks`);
      setTasks(response.data);
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await axios.put(`${API_URL}/tasks/${editingTask.id}`, formData);
        toast.success('Task updated successfully!');
      } else {
        await axios.post(`${API_URL}/tasks`, formData);
        toast.success('Task created successfully!');
      }
      fetchTasks();
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Failed to save task');
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await axios.delete(`${API_URL}/tasks/${taskId}`);
      toast.success('Task deleted successfully!');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleStatusToggle = async (task) => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      await axios.put(`${API_URL}/tasks/${task.id}`, { ...task, status: newStatus });
      fetchTasks();
    } catch (error) {
      toast.error('Failed to update task status');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      status: 'todo',
      due_date: ''
    });
    setEditingTask(null);
  };

  const openEditDialog = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      due_date: task.due_date || ''
    });
    setIsDialogOpen(true);
  };

  const priorityColors = {
    low: 'border-green-500 bg-green-500/10',
    medium: 'border-yellow-500 bg-yellow-500/10',
    high: 'border-red-500 bg-red-500/10'
  };

  const statusColors = {
    todo: 'bg-gray-500',
    in_progress: 'bg-blue-500',
    done: 'bg-green-500'
  };

  if (loading) {
    return <div className="text-muted-foreground" data-testid="tasks-loading">Loading...</div>;
  }

  return (
    <div className="space-y-6" data-testid="tasks-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-heading font-bold mb-2">Tasks</h1>
          <p className="text-muted-foreground text-lg">Manage your tasks efficiently</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button
              className="rounded-full bg-primary hover:scale-105 transition-transform font-bold shadow-lg"
              data-testid="add-task-button"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-surface" data-testid="task-dialog">
            <DialogHeader>
              <DialogTitle className="text-2xl font-heading">
                {editingTask ? 'Edit Task' : 'Create New Task'}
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
                  data-testid="task-title-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="glass-input"
                  data-testid="task-description-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                    <SelectTrigger className="glass-input" data-testid="task-priority-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-surface">
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger className="glass-input" data-testid="task-status-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-surface">
                      <SelectItem value="todo">To Do</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="done">Done</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="due_date">Due Date</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  className="glass-input"
                  data-testid="task-due-date-input"
                />
              </div>
              <Button type="submit" className="w-full rounded-full font-bold h-12" data-testid="task-submit-button">
                {editingTask ? 'Update Task' : 'Create Task'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4" data-testid="tasks-list">
        <AnimatePresence>
          {tasks.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.01, x: 4 }}
              className={`glass-card p-6 border-l-4 ${priorityColors[task.priority]}`}
              data-testid={`task-item-${task.id}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleStatusToggle(task)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        task.status === 'done' ? 'bg-green-500 border-green-500' : 'border-muted-foreground'
                      }`}
                      data-testid={`task-status-toggle-${task.id}`}
                    >
                      {task.status === 'done' && <Check className="w-4 h-4 text-white" />}
                    </motion.button>
                    <h3 className={`text-xl font-semibold ${
                      task.status === 'done' ? 'line-through text-muted-foreground' : ''
                    }`}>
                      {task.title}
                    </h3>
                  </div>
                  {task.description && (
                    <p className="text-muted-foreground ml-9 mb-2">{task.description}</p>
                  )}
                  <div className="flex items-center gap-4 ml-9 text-sm">
                    <span className={`px-3 py-1 rounded-full ${statusColors[task.status]} text-white`}>
                      {task.status.replace('_', ' ').toUpperCase()}
                    </span>
                    <span className="text-muted-foreground capitalize">{task.priority} priority</span>
                    {task.due_date && (
                      <span className="text-muted-foreground">Due: {new Date(task.due_date).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => openEditDialog(task)}
                    className="p-2 rounded-xl hover:bg-white/10"
                    data-testid={`task-edit-button-${task.id}`}
                  >
                    <Edit2 className="w-5 h-5 text-blue-400" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDelete(task.id)}
                    className="p-2 rounded-xl hover:bg-white/10"
                    data-testid={`task-delete-button-${task.id}`}
                  >
                    <Trash2 className="w-5 h-5 text-red-400" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {tasks.length === 0 && (
        <div className="text-center py-12 glass-card" data-testid="tasks-empty-state">
          <p className="text-muted-foreground text-lg">No tasks yet. Create your first task!</p>
        </div>
      )}
    </div>
  );
};
