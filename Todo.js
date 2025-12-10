const mongoose = require('mongoose');

const TodoSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  dueDate: {
    type: Date
  },
  tags: [{
    type: String,
    trim: true
  }],
  importance: {
    type: String,
    enum: ['normal', 'important', 'critical'],
    default: 'normal'
  },
  category: {
    type: String,
    enum: ['work', 'personal', 'shopping', 'health', 'education', 'other'],
    default: 'other'
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for better query performance
TodoSchema.index({ user: 1, status: 1 });
TodoSchema.index({ user: 1, dueDate: 1 });
TodoSchema.index({ user: 1, priority: 1 });

// Virtual for overdue status
TodoSchema.virtual('isOverdue').get(function() {
  if (!this.dueDate || this.status === 'completed') return false;
  return new Date() > this.dueDate;
});

// Virtual for due soon status (within 24 hours)
TodoSchema.virtual('isDueSoon').get(function() {
  if (!this.dueDate || this.status === 'completed') return false;
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  return this.dueDate <= tomorrow && this.dueDate > now;
});

// Ensure virtual fields are serialized
TodoSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Todo', TodoSchema);
