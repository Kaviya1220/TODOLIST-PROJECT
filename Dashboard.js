import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  BarChart3, 
  CheckCircle2,
  Circle,
  AlertTriangle
} from 'lucide-react';
import TodoForm from './TodoForm';
import TodoItem from './TodoItem';
import TodoFilters from './TodoFilters';
import TodoStats from './TodoStats';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [todos, setTodos] = useState([]);
  const [filteredTodos, setFilteredTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTodoForm, setShowTodoForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    priority: 'all',
    category: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  // Fetch todos from backend
  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/todos', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTodos(data.data || []);
        setFilteredTodos(data.data || []);
      } else {
        throw new Error('Failed to fetch todos');
      }
    } catch (error) {
      console.error('Error fetching todos:', error);
      toast.error('Failed to load todos');
    } finally {
      setLoading(false);
    }
  };

  // Create new todo
  const createTodo = async (todoData) => {
    try {
      const response = await fetch('http://localhost:5000/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(todoData)
      });

      if (response.ok) {
        const newTodo = await response.json();
        setTodos(prev => [newTodo.data, ...prev]);
        setFilteredTodos(prev => [newTodo.data, ...prev]);
        toast.success('Todo created successfully!');
        setShowTodoForm(false);
      } else {
        throw new Error('Failed to create todo');
      }
    } catch (error) {
      console.error('Error creating todo:', error);
      toast.error('Failed to create todo');
    }
  };

  // Update existing todo
  const updateTodo = async (id, todoData) => {
    try {
      const response = await fetch(`http://localhost:5000/api/todos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(todoData)
      });

      if (response.ok) {
        const updatedTodo = await response.json();
        setTodos(prev => prev.map(todo => 
          todo._id === id ? updatedTodo.data : todo
        ));
        setFilteredTodos(prev => prev.map(todo => 
          todo._id === id ? updatedTodo.data : todo
        ));
        toast.success('Todo updated successfully!');
        setEditingTodo(null);
      } else {
        throw new Error('Failed to update todo');
      }
    } catch (error) {
      console.error('Error updating todo:', error);
      toast.error('Failed to update todo');
    }
  };

  // Delete todo
  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/todos/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        setTodos(prev => prev.filter(todo => todo._id !== id));
        setFilteredTodos(prev => prev.filter(todo => todo._id !== id));
        toast.success('Todo deleted successfully!');
      } else {
        throw new Error('Failed to delete todo');
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
      toast.error('Failed to delete todo');
    }
  };

  // Toggle todo status
  const toggleTodoStatus = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/todos/${id}/toggle-status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const updatedTodo = await response.json();
        setTodos(prev => prev.map(todo => 
          todo._id === id ? updatedTodo.data : todo
        ));
        setFilteredTodos(prev => prev.map(todo => 
          todo._id === id ? updatedTodo.data : todo
        ));
        toast.success('Todo status updated!');
      } else {
        throw new Error('Failed to update todo status');
      }
    } catch (error) {
      console.error('Error updating todo status:', error);
      toast.error('Failed to update todo status');
    }
  };

  // Toggle todo importance
  const toggleTodoImportance = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/todos/${id}/toggle-importance`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const updatedTodo = await response.json();
        setTodos(prev => prev.map(todo => 
          todo._id === id ? updatedTodo.data : todo
        ));
        setFilteredTodos(prev => prev.map(todo => 
          todo._id === id ? updatedTodo.data : todo
        ));
        toast.success('Todo importance updated!');
      } else {
        throw new Error('Failed to update todo importance');
      }
    } catch (error) {
      console.error('Error updating todo importance:', error);
      toast.error('Failed to update todo importance');
    }
  };

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...todos];

    // Search filter
    if (filters.search) {
      filtered = filtered.filter(todo =>
        todo.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        todo.description.toLowerCase().includes(filters.search.toLowerCase()) ||
        todo.tags.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase()))
      );
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(todo => todo.status === filters.status);
    }

    // Priority filter
    if (filters.priority !== 'all') {
      filtered = filtered.filter(todo => todo.priority === filters.priority);
    }

    // Category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter(todo => todo.category === filters.category);
    }

    // Sorting
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (filters.sortBy) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          aValue = priorityOrder[a.priority] || 0;
          bValue = priorityOrder[b.priority] || 0;
          break;
        case 'dueDate':
          aValue = new Date(a.dueDate || 0);
          bValue = new Date(b.dueDate || 0);
          break;
        case 'createdAt':
        default:
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
      }

      if (filters.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredTodos(filtered);
  }, [todos, filters]);

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos();
  }, []);

  const handleEditTodo = (todo) => {
    setEditingTodo(todo);
    setShowTodoForm(true);
  };

  const handleFormSubmit = (todoData) => {
    if (editingTodo) {
      updateTodo(editingTodo._id, todoData);
    } else {
      createTodo(todoData);
    }
  };

  const handleFormClose = () => {
    setShowTodoForm(false);
    setEditingTodo(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user?.name || 'User'}! 👋
              </h1>
              <p className="text-gray-600 mt-1">
                Let's organize your day and boost your productivity
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowTodoForm(true)}
              className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Plus className="w-5 h-5" />
              Add New Task
            </motion.button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics */}
        <TodoStats todos={todos} />

        {/* Filters */}
        <TodoFilters 
          filters={filters} 
          setFilters={setFilters}
          todos={todos}
        />

        {/* Todo List */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Your Tasks ({filteredTodos.length})
            </h2>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <Circle className="w-4 h-4 text-blue-500" />
                <span>Pending</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span>Overdue</span>
              </div>
            </div>
          </div>

          {filteredTodos.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-300"
            >
              <div className="text-gray-400 mb-4">
                <BarChart3 className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {filters.search || filters.status !== 'all' || filters.priority !== 'all' || filters.category !== 'all'
                  ? 'No tasks match your filters'
                  : 'No tasks yet'
                }
              </h3>
              <p className="text-gray-500 mb-6">
                {filters.search || filters.status !== 'all' || filters.priority !== 'all' || filters.category !== 'all'
                  ? 'Try adjusting your filters or search terms'
                  : 'Create your first task to get started!'
                }
              </p>
              {!filters.search && filters.status === 'all' && filters.priority === 'all' && filters.category === 'all' && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowTodoForm(true)}
                  className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg font-semibold"
                >
                  Create Your First Task
                </motion.button>
              )}
            </motion.div>
          ) : (
            <div className="space-y-4">
              {filteredTodos.map((todo, index) => (
                <motion.div
                  key={todo._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <TodoItem
                    todo={todo}
                    onEdit={handleEditTodo}
                    onDelete={deleteTodo}
                    onToggleStatus={toggleTodoStatus}
                    onToggleImportance={toggleTodoImportance}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Todo Form Modal */}
      {showTodoForm && (
        <TodoForm
          todo={editingTodo}
          onSubmit={handleFormSubmit}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default Dashboard;
