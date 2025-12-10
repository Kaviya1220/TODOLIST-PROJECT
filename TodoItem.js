import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Calendar, 
  Tag, 
  Star, 
  Edit3, 
  Trash2, 
  MoreHorizontal,
  AlertTriangle
} from 'lucide-react';
import { formatDistanceToNow, isBefore, startOfDay } from 'date-fns';

const TodoItem = ({ todo, onEdit, onDelete, onToggleStatus, onToggleImportance }) => {
  const [showActions, setShowActions] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setIsDeleting(true);
      try {
        await onDelete(todo._id);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'work': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'personal': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'health': return 'bg-pink-100 text-pink-800 border-pink-200';
      case 'finance': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'education': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'shopping': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'travel': return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const isOverdue = todo.dueDate && 
    todo.status !== 'completed' && 
    isBefore(startOfDay(new Date(todo.dueDate)), startOfDay(new Date()));

  const isDueSoon = todo.dueDate && 
    todo.status !== 'completed' && 
    !isOverdue &&
    isBefore(startOfDay(new Date(todo.dueDate)), startOfDay(new Date(Date.now() + 24 * 60 * 60 * 1000)));

  const getDueTimeText = () => {
    if (!todo.dueDate) return null;
    
    const dueDate = new Date(todo.dueDate);
    
    if (isOverdue) {
      return `Overdue by ${formatDistanceToNow(dueDate)}`;
    } else if (isDueSoon) {
      return `Due ${formatDistanceToNow(dueDate)}`;
    } else {
      return `Due ${formatDistanceToNow(dueDate)}`;
    }
  };

  const getDueTimeColor = () => {
    if (isOverdue) return 'text-red-600';
    if (isDueSoon) return 'text-orange-600';
    return 'text-gray-600';
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`bg-white rounded-xl border-2 shadow-sm hover:shadow-md transition-all duration-200 ${
        todo.importance === 'important' ? 'border-yellow-300 bg-yellow-50' : 
        todo.importance === 'critical' ? 'border-red-300 bg-red-50' : 'border-gray-200'
      } ${isOverdue ? 'border-red-300 bg-red-50' : ''}`}
    >
      <div className="p-6">
        {/* Header Row */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {/* Status Checkbox */}
            <button
              onClick={() => onToggleStatus(todo._id)}
              className="flex-shrink-0 mt-1 group"
              disabled={isDeleting}
            >
              {todo.status === 'completed' ? (
                <CheckCircle2 className="w-6 h-6 text-green-500 group-hover:text-green-600 transition-colors" />
              ) : (
                <Circle className="w-6 h-6 text-gray-400 group-hover:text-blue-500 transition-colors" />
              )}
            </button>

            {/* Title and Description */}
            <div className="flex-1 min-w-0">
              <h3 className={`text-lg font-semibold text-gray-900 mb-2 ${
                todo.status === 'completed' ? 'line-through text-gray-500' : ''
              }`}>
                {todo.title}
              </h3>
              {todo.description && (
                <p className={`text-gray-600 mb-3 ${
                  todo.status === 'completed' ? 'line-through text-gray-400' : ''
                }`}>
                  {todo.description}
                </p>
              )}
            </div>
          </div>

          {/* Actions Menu */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              disabled={isDeleting}
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {showActions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10"
              >
                <button
                  onClick={() => {
                    onEdit(todo);
                    setShowActions(false);
                  }}
                  className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Task
                </button>
                <button
                  onClick={() => {
                    onToggleImportance(todo._id);
                    setShowActions(false);
                  }}
                  className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors"
                >
                  <Star className={`w-4 h-4 ${todo.importance !== 'normal' ? 'text-yellow-500 fill-current' : 'text-gray-400'}`} />
                  {todo.importance === 'normal' ? 'Mark Important' : 
                   todo.importance === 'important' ? 'Mark Critical' : 'Remove Critical'}
                </button>
                <div className="border-t border-gray-200 my-1"></div>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  {isDeleting ? 'Deleting...' : 'Delete Task'}
                </button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Tags */}
        {todo.tags && todo.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {todo.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full border border-blue-200"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Meta Information */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm">
            {/* Status Badge */}
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(todo.status)}`}>
              {todo.status === 'completed' ? 'Completed' : 
               todo.status === 'in-progress' ? 'In Progress' : 'Pending'}
            </span>

            {/* Priority Badge */}
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(todo.priority)}`}>
              {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)} Priority
            </span>

            {/* Category Badge */}
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getCategoryColor(todo.category)}`}>
              {todo.category.charAt(0).toUpperCase() + todo.category.slice(1)}
            </span>

            {/* Importance Badge */}
            {todo.importance !== 'normal' && (
              <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs rounded-full border ${
                todo.importance === 'critical' 
                  ? 'bg-red-100 text-red-800 border-red-200' 
                  : 'bg-yellow-100 text-yellow-800 border-yellow-200'
              }`}>
                <Star className="w-3 h-3 fill-current" />
                {todo.importance.charAt(0).toUpperCase() + todo.importance.slice(1)}
              </span>
            )}
          </div>

          {/* Due Date */}
          {todo.dueDate && (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className={`font-medium ${getDueTimeColor()}`}>
                {getDueTimeText()}
              </span>
              {isOverdue && (
                <AlertTriangle className="w-4 h-4 text-red-500" />
              )}
            </div>
          )}
        </div>

        {/* Created Date */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            <span>Created {formatDistanceToNow(new Date(todo.createdAt))} ago</span>
            {todo.updatedAt && todo.updatedAt !== todo.createdAt && (
              <>
                <span>•</span>
                <span>Updated {formatDistanceToNow(new Date(todo.updatedAt))} ago</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Click outside to close actions menu */}
      {showActions && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowActions(false)}
        />
      )}
    </motion.div>
  );
};

export default TodoItem;
