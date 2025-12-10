const express = require('express');
const { body, validationResult } = require('express-validator');
const Todo = require('../models/Todo');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all todos for a user
// @route   GET /api/todos
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status, priority, category, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    let query = { user: req.user.id };
    
    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }
    
    // Filter by priority
    if (priority && priority !== 'all') {
      query.priority = priority;
    }
    
    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // Search functionality
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Sorting
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const todos = await Todo.find(query).sort(sortOptions);
    
    res.json({
      success: true,
      count: todos.length,
      data: todos
    });
  } catch (error) {
    console.error('Get todos error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching todos'
    });
  }
});

// @desc    Get single todo
// @route   GET /api/todos/:id
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }
    
    // Make sure user owns the todo
    if (todo.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this todo'
      });
    }
    
    res.json({
      success: true,
      data: todo
    });
  } catch (error) {
    console.error('Get todo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching todo'
    });
  }
});

// @desc    Create new todo
// @route   POST /api/todos
// @access  Private
router.post('/', [
  auth,
  body('title').trim().isLength({ min: 1, max: 100 }).withMessage('Title must be between 1 and 100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('status').optional().isIn(['pending', 'in-progress', 'completed']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
  body('category').optional().isIn(['personal', 'work', 'health', 'finance', 'education', 'shopping', 'travel', 'other']).withMessage('Invalid category'),
  body('importance').optional().isIn(['normal', 'important', 'critical']).withMessage('Invalid importance level')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const todo = await Todo.create({
      ...req.body,
      user: req.user.id
    });
    
    res.status(201).json({
      success: true,
      data: todo
    });
  } catch (error) {
    console.error('Create todo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating todo'
    });
  }
});

// @desc    Update todo
// @route   PUT /api/todos/:id
// @access  Private
router.put('/:id', [
  auth,
  body('title').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Title must be between 1 and 100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('status').optional().isIn(['pending', 'in-progress', 'completed']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
  body('category').optional().isIn(['personal', 'work', 'health', 'finance', 'education', 'shopping', 'travel', 'other']).withMessage('Invalid category'),
  body('importance').optional().isIn(['normal', 'important', 'critical']).withMessage('Invalid importance level')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    let todo = await Todo.findById(req.params.id);
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }
    
    // Make sure user owns the todo
    if (todo.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this todo'
      });
    }
    
    // Update completedAt if status is being changed to completed
    if (req.body.status === 'completed' && todo.status !== 'completed') {
      req.body.completedAt = new Date();
    } else if (req.body.status !== 'completed') {
      req.body.completedAt = undefined;
    }
    
    todo = await Todo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    res.json({
      success: true,
      data: todo
    });
  } catch (error) {
    console.error('Update todo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating todo'
    });
  }
});

// @desc    Delete todo
// @route   DELETE /api/todos/:id
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }
    
    // Make sure user owns the todo
    if (todo.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to delete this todo'
      });
    }
    
    await todo.deleteOne();
    
    res.json({
      success: true,
      message: 'Todo deleted successfully'
    });
  } catch (error) {
    console.error('Delete todo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting todo'
    });
  }
});

// @desc    Toggle todo status
// @route   PATCH /api/todos/:id/toggle-status
// @access  Private
router.patch('/:id/toggle-status', auth, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }
    
    // Make sure user owns the todo
    if (todo.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this todo'
      });
    }
    
    // Toggle status
    if (todo.status === 'completed') {
      todo.status = 'pending';
      todo.completedAt = undefined;
    } else {
      todo.status = 'completed';
      todo.completedAt = new Date();
    }
    
    await todo.save();
    
    res.json({
      success: true,
      data: todo
    });
  } catch (error) {
    console.error('Toggle todo status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling todo status'
    });
  }
});

// @desc    Toggle todo importance
// @route   PATCH /api/todos/:id/toggle-importance
// @access  Private
router.patch('/:id/toggle-importance', auth, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }
    
    // Make sure user owns the todo
    if (todo.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this todo'
      });
    }
    
    // Toggle importance
    if (todo.importance === 'critical') {
      todo.importance = 'normal';
    } else if (todo.importance === 'important') {
      todo.importance = 'critical';
    } else {
      todo.importance = 'important';
    }
    
    await todo.save();
    
    res.json({
      success: true,
      data: todo
    });
  } catch (error) {
    console.error('Toggle todo importance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling todo importance'
    });
  }
});

// @desc    Toggle todo (legacy route)
// @route   PATCH /api/todos/:id/toggle
// @access  Private
router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }
    
    // Make sure user owns the todo
    if (todo.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this todo'
      });
    }
    
    // Toggle status
    if (todo.status === 'completed') {
      todo.status = 'pending';
      todo.completedAt = undefined;
    } else {
      todo.status = 'completed';
      todo.completedAt = new Date();
    }
    
    await todo.save();
    
    res.json({
      success: true,
      data: todo
    });
  } catch (error) {
    console.error('Toggle todo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling todo'
    });
  }
});

module.exports = router;
