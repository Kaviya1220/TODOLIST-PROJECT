import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, SortAsc, SortDesc, X } from 'lucide-react';
import Select from 'react-select';

const TodoFilters = ({ filters, setFilters, todos }) => {
  const [showFilters, setShowFilters] = useState(false);

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' }
  ];

  const priorityOptions = [
    { value: 'all', label: 'All Priorities' },
    { value: 'high', label: 'High Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'low', label: 'Low Priority' }
  ];

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'personal', label: 'Personal' },
    { value: 'work', label: 'Work' },
    { value: 'health', label: 'Health' },
    { value: 'finance', label: 'Finance' },
    { value: 'education', label: 'Education' },
    { value: 'shopping', label: 'Shopping' },
    { value: 'travel', label: 'Travel' },
    { value: 'other', label: 'Other' }
  ];

  const sortOptions = [
    { value: 'createdAt', label: 'Creation Date' },
    { value: 'title', label: 'Title' },
    { value: 'priority', label: 'Priority' },
    { value: 'dueDate', label: 'Due Date' },
    { value: 'status', label: 'Status' }
  ];

  const customSelectStyles = {
    control: (provided, state) => ({
      ...provided,
      borderColor: state.isFocused ? '#3B82F6' : '#D1D5DB',
      boxShadow: state.isFocused ? '0 0 0 1px #3B82F6' : 'none',
      '&:hover': {
        borderColor: '#3B82F6'
      }
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#3B82F6' : state.isFocused ? '#EFF6FF' : 'white',
      color: state.isSelected ? 'white' : '#374151',
      '&:hover': {
        backgroundColor: state.isSelected ? '#3B82F6' : '#EFF6FF'
      }
    })
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const clearAllFilters = () => {
    setFilters({
      search: '',
      status: 'all',
      priority: 'all',
      category: 'all',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });
  };

  const hasActiveFilters = filters.search || 
    filters.status !== 'all' || 
    filters.priority !== 'all' || 
    filters.category !== 'all';

  const getFilterCount = () => {
    let count = 0;
    if (filters.status !== 'all') count++;
    if (filters.priority !== 'all') count++;
    if (filters.category !== 'all') count++;
    if (filters.search) count++;
    return count;
  };

  const getFilteredCount = () => {
    let filtered = [...todos];

    if (filters.search) {
      filtered = filtered.filter(todo =>
        todo.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        todo.description.toLowerCase().includes(filters.search.toLowerCase()) ||
        todo.tags.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase()))
      );
    }

    if (filters.status !== 'all') {
      filtered = filtered.filter(todo => todo.status === filters.status);
    }

    if (filters.priority !== 'all') {
      filtered = filtered.filter(todo => todo.priority === filters.priority);
    }

    if (filters.category !== 'all') {
      filtered = filtered.filter(todo => todo.category === filters.category);
    }

    return filtered.length;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-gray-900">Filters & Search</h3>
            {hasActiveFilters && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary text-white">
                {getFilterCount()} active
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">
              Showing {getFilteredCount()} of {todos.length} tasks
            </span>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <Filter className="w-4 h-4" />
              {showFilters ? 'Hide' : 'Show'} Filters
            </button>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            placeholder="Search tasks by title, description, or tags..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
          />
          {filters.search && (
            <button
              onClick={() => handleFilterChange('search', '')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-6 space-y-6">
              {/* Filter Row 1: Status and Priority */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <Select
                    value={statusOptions.find(option => option.value === filters.status)}
                    onChange={(option) => handleFilterChange('status', option.value)}
                    options={statusOptions}
                    styles={customSelectStyles}
                    placeholder="Select status"
                    isSearchable={false}
                  />
                </div>

                {/* Priority Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <Select
                    value={priorityOptions.find(option => option.value === filters.priority)}
                    onChange={(option) => handleFilterChange('priority', option.value)}
                    options={priorityOptions}
                    styles={customSelectStyles}
                    placeholder="Select priority"
                    isSearchable={false}
                  />
                </div>
              </div>

              {/* Filter Row 2: Category and Sort */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <Select
                    value={categoryOptions.find(option => option.value === filters.category)}
                    onChange={(option) => handleFilterChange('category', option.value)}
                    options={categoryOptions}
                    styles={customSelectStyles}
                    placeholder="Select category"
                    isSearchable={false}
                  />
                </div>

                {/* Sort Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      value={sortOptions.find(option => option.value === filters.sortBy)}
                      onChange={(option) => handleFilterChange('sortBy', option.value)}
                      options={sortOptions}
                      styles={customSelectStyles}
                      placeholder="Sort by"
                      isSearchable={false}
                    />
                    <button
                      onClick={() => handleFilterChange('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')}
                      className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      title={filters.sortOrder === 'asc' ? 'Sort Descending' : 'Sort Ascending'}
                    >
                      {filters.sortOrder === 'asc' ? (
                        <SortAsc className="w-4 h-4" />
                      ) : (
                        <SortDesc className="w-4 h-4" />
                      )}
                      {filters.sortOrder === 'asc' ? 'Asc' : 'Desc'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Filter Buttons */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Quick Filters
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, status: 'pending' }))}
                    className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${
                      filters.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-yellow-50'
                    }`}
                  >
                    Pending Tasks
                  </button>
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, priority: 'high' }))}
                    className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${
                      filters.priority === 'high'
                        ? 'bg-red-100 text-red-800 border-red-300'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-red-50'
                    }`}
                  >
                    High Priority
                  </button>
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, status: 'completed' }))}
                    className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${
                      filters.status === 'completed'
                        ? 'bg-green-100 text-green-800 border-green-300'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-green-50'
                    }`}
                  >
                    Completed
                  </button>
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, category: 'work' }))}
                    className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${
                      filters.category === 'work'
                        ? 'bg-purple-100 text-purple-800 border-purple-300'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-purple-50'
                    }`}
                  >
                    Work Tasks
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  {hasActiveFilters && (
                    <span>
                      {getFilteredCount()} of {todos.length} tasks match your filters
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {hasActiveFilters && (
                    <button
                      onClick={clearAllFilters}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      Clear All Filters
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TodoFilters;
