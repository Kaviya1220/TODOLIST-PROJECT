const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Todo = require('../models/Todo');
const { auth } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

const router = express.Router();

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile'
    });
  }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', [
  auth,
  body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('phone').optional().matches(/^\+?[\d\s-()]+$/).withMessage('Please provide a valid phone number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { name, email, phone } = req.body;
    
    // Check if email is already taken by another user
    if (email && email !== req.user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email is already taken'
        });
      }
    }
    
    // Check if phone is already taken by another user
    if (phone && phone !== req.user.phone) {
      const existingUser = await User.findOne({ phone });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Phone number is already taken'
        });
      }
    }
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email, phone },
      { new: true, runValidators: true }
    ).select('-password');
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile'
    });
  }
});

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
router.put('/change-password', [
  auth,
  body('currentPassword').exists().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { currentPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user.id).select('+password');
    
    // Check current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }
    
    // Update password
    user.password = newPassword;
    await user.save();
    
    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error changing password'
    });
  }
});

// @desc    Delete user account
// @route   DELETE /api/users/account
// @access  Private
router.delete('/account', auth, async (req, res) => {
  try {
    // Delete all user's todos
    await Todo.deleteMany({ user: req.user.id });
    
    // Delete user account
    await User.findByIdAndDelete(req.user.id);
    
    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting account'
    });
  }
});

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const todos = await Todo.find({ user: req.user.id });
    
    const stats = {
      total: todos.length,
      completed: todos.filter(todo => todo.status === 'completed').length,
      pending: todos.filter(todo => todo.status === 'pending').length,
      inProgress: todos.filter(todo => todo.status === 'in-progress').length,
      overdue: todos.filter(todo => todo.isOverdue).length,
      dueSoon: todos.filter(todo => todo.isDueSoon).length,
      important: todos.filter(todo => todo.importance === 'important').length,
      critical: todos.filter(todo => todo.importance === 'critical').length,
      completionRate: todos.length > 0 ? Math.round((todos.filter(todo => todo.status === 'completed').length / todos.length) * 100) : 0,
      categoryDistribution: {},
      priorityDistribution: {}
    };
    
    // Category distribution
    const categories = ['work', 'personal', 'shopping', 'health', 'education', 'other'];
    categories.forEach(category => {
      stats.categoryDistribution[category] = todos.filter(todo => todo.category === category).length;
    });
    
    // Priority distribution
    const priorities = ['low', 'medium', 'high', 'urgent'];
    priorities.forEach(priority => {
      stats.priorityDistribution[priority] = todos.filter(todo => todo.priority === priority).length;
    });
    
    // Productivity score (based on completion rate and priority handling)
    const highPriorityCompleted = todos.filter(todo => 
      todo.priority === 'high' || todo.priority === 'urgent'
    ).filter(todo => todo.status === 'completed').length;
    
    const highPriorityTotal = todos.filter(todo => 
      todo.priority === 'high' || todo.priority === 'urgent'
    ).length;
    
    const priorityScore = highPriorityTotal > 0 ? (highPriorityCompleted / highPriorityTotal) * 100 : 0;
    stats.productivityScore = Math.round((stats.completionRate + priorityScore) / 2);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics'
    });
  }
});

module.exports = router;