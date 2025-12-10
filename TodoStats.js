import React from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Star, 
  TrendingUp, 
  Calendar,
  Target,
  Zap
} from 'lucide-react';

const TodoStats = ({ todos }) => {
  // Calculate statistics
  const totalTodos = todos.length;
  const completedTodos = todos.filter(todo => todo.status === 'completed').length;
  const pendingTodos = todos.filter(todo => todo.status === 'pending').length;
  const inProgressTodos = todos.filter(todo => todo.status === 'in-progress').length;
  const overdueTodos = todos.filter(todo => 
    todo.status !== 'completed' && 
    todo.dueDate && 
    new Date(todo.dueDate) < new Date()
  ).length;
  const importantTodos = todos.filter(todo => todo.important).length;
  const highPriorityTodos = todos.filter(todo => todo.priority === 'high').length;

  // Calculate completion rate
  const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

  // Calculate productivity score (0-100)
  const calculateProductivityScore = () => {
    if (totalTodos === 0) return 0;
    
    let score = 0;
    
    // Completion bonus (40 points)
    score += (completedTodos / totalTodos) * 40;
    
    // On-time completion bonus (30 points)
    const onTimeCompleted = todos.filter(todo => 
      todo.status === 'completed' && 
      (!todo.dueDate || new Date(todo.completionDate || todo.updatedAt) <= new Date(todo.dueDate))
    ).length;
    score += (onTimeCompleted / totalTodos) * 30;
    
    // Priority management bonus (20 points)
    const highPriorityCompleted = todos.filter(todo => 
      todo.status === 'completed' && todo.priority === 'high'
    ).length;
    const totalHighPriority = todos.filter(todo => todo.priority === 'high').length;
    if (totalHighPriority > 0) {
      score += (highPriorityCompleted / totalHighPriority) * 20;
    }
    
    // Important tasks bonus (10 points)
    const importantCompleted = todos.filter(todo => 
      todo.status === 'completed' && todo.important
    ).length;
    const totalImportant = todos.filter(todo => todo.important).length;
    if (totalImportant > 0) {
      score += (importantCompleted / totalImportant) * 10;
    }
    
    return Math.round(score);
  };

  const productivityScore = calculateProductivityScore();

  // Get productivity level and color
  const getProductivityLevel = (score) => {
    if (score >= 80) return { level: 'Excellent', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (score >= 60) return { level: 'Good', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    if (score >= 40) return { level: 'Fair', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { level: 'Needs Improvement', color: 'text-red-600', bgColor: 'bg-red-100' };
  };

  const productivityLevel = getProductivityLevel(productivityScore);

  // Get category distribution
  const getCategoryDistribution = () => {
    const categories = {};
    todos.forEach(todo => {
      categories[todo.category] = (categories[todo.category] || 0) + 1;
    });
    return Object.entries(categories)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  };

  const categoryDistribution = getCategoryDistribution();

  const stats = [
    {
      title: 'Total Tasks',
      value: totalTodos,
      icon: Target,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      change: null
    },
    {
      title: 'Completed',
      value: completedTodos,
      icon: CheckCircle2,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      change: totalTodos > 0 ? `+${completionRate}%` : null
    },
    {
      title: 'Pending',
      value: pendingTodos,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      change: null
    },
    {
      title: 'In Progress',
      value: inProgressTodos,
      icon: TrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      change: null
    },
    {
      title: 'Overdue',
      value: overdueTodos,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      change: overdueTodos > 0 ? '!' : null
    },
    {
      title: 'Important',
      value: importantTodos,
      icon: Star,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      change: null
    }
  ];

  return (
    <div className="space-y-6">
      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                {stat.change && (
                  <p className={`text-sm font-medium ${stat.change === '!' ? 'text-red-600' : 'text-green-600'}`}>
                    {stat.change}
                  </p>
                )}
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Progress and Productivity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Completion Progress */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Completion Progress</h3>
            <span className="text-2xl font-bold text-primary">{completionRate}%</span>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Completed</span>
              <span className="font-medium text-gray-900">{completedTodos} of {totalTodos}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionRate}%` }}
                transition={{ duration: 1, delay: 0.5 }}
                className="bg-pink-500 h-3 rounded-full"
              />
            </div>
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>
        </motion.div>

        {/* Productivity Score */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Productivity Score</h3>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${productivityLevel.bgColor} ${productivityLevel.color}`}>
              {productivityLevel.level}
            </div>
          </div>
          
          <div className="text-center">
            <div className="relative inline-flex items-center justify-center w-24 h-24 mb-4">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-gray-200"
                />
                <motion.circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - productivityScore / 100)}`}
                  className={productivityLevel.color}
                  initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - productivityScore / 100) }}
                  transition={{ duration: 1.5, delay: 0.6 }}
                />
              </svg>
              <div className="absolute">
                <span className="text-2xl font-bold text-gray-900">{productivityScore}</span>
                <span className="text-sm text-gray-500">/100</span>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Based on completion rate, timeliness, and priority management
            </p>
          </div>
        </motion.div>
      </div>

      {/* Category Distribution and Quick Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-gray-600" />
            <h3 color='#2563eb'>Category Distribution</h3>
          </div>
          
          <div className="space-y-3">
            {categoryDistribution.map((item, index) => {
              const percentage = totalTodos > 0 ? Math.round((item.count / totalTodos) * 100) : 0;
              return (
                <div key={item.category} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-primary"></div>
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, delay: 0.7 + index * 0.1 }}
                        className="bg-primary h-2 rounded-full"
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-8 text-right">{percentage}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Quick Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Quick Insights</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-sm text-blue-800">High Priority Tasks</span>
              <span className="text-lg font-bold text-blue-900">{highPriorityTodos}</span>
            </div>
            
            {overdueTodos > 0 && (
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <span className="text-sm text-red-800">Overdue Tasks</span>
                <span className="text-lg font-bold text-red-900">{overdueTodos}</span>
              </div>
            )}
            
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-sm text-green-800">Completion Rate</span>
              <span className="text-lg font-bold text-green-900">{completionRate}%</span>
            </div>
            
            {importantTodos > 0 && (
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span className="text-sm text-yellow-800">Important Tasks</span>
                <span className="text-lg font-bold text-yellow-900">{importantTodos}</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TodoStats;
