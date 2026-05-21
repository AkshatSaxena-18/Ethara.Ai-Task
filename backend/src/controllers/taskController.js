import { body, param } from 'express-validator';
import Project from '../models/Project.js';
import Task from '../models/Task.js';

const taskIdRule = [param('id').isMongoId().withMessage('Invalid task id')];

const taskCreateRules = [
  body('projectId').isMongoId().withMessage('Project id is required'),
  body('title').trim().notEmpty().withMessage('Task title is required'),
  body('description').optional().isString(),
  body('assigneeId').optional({ nullable: true }).isMongoId().withMessage('Invalid assignee id'),
  body('status').optional().isIn(['Todo', 'In Progress', 'Done']).withMessage('Invalid status'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Invalid due date'),
];

const createTask = async (req, res) => {
  const { projectId, title, description = '', assigneeId = null, status = 'Todo', dueDate = null } = req.body;

  const project = await Project.findById(projectId);
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  const task = await Task.create({
    project: projectId,
    title,
    description,
    assignee: assigneeId,
    status,
    dueDate,
    createdBy: req.user._id,
  });

  return res.status(201).json(task);
};

const getTasks = async (req, res) => {
  const { projectId } = req.query;
  const filter = {};

  if (projectId) {
    filter.project = projectId;
  }

  if (req.user.role !== 'Admin') {
    filter.$or = [{ assignee: req.user._id }, { createdBy: req.user._id }];
  }

  const tasks = await Task.find(filter)
    .sort({ createdAt: -1 })
    .populate('project', 'name')
    .populate('assignee', 'name email role')
    .populate('createdBy', 'name email role');

  return res.json(tasks);
};

const updateTask = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  const isAdmin = req.user.role === 'Admin';
  const isTaskOwner = task.createdBy.toString() === req.user._id.toString();
  const isAssignee = task.assignee && task.assignee.toString() === req.user._id.toString();

  if (!isAdmin && !isTaskOwner && !isAssignee) {
    return res.status(403).json({ message: 'You are not allowed to update this task' });
  }

  if (isAdmin) {
    if (req.body.title !== undefined) task.title = req.body.title;
    if (req.body.description !== undefined) task.description = req.body.description;
    if (req.body.assigneeId !== undefined) task.assignee = req.body.assigneeId || null;
    if (req.body.status !== undefined) task.status = req.body.status;
    if (req.body.dueDate !== undefined) task.dueDate = req.body.dueDate || null;
  } else if (req.body.status !== undefined) {
    task.status = req.body.status;
  }

  const updatedTask = await task.save();
  return res.json(updatedTask);
};

const deleteTask = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  await task.deleteOne();
  return res.json({ message: 'Task deleted' });
};

const getDashboardSummary = async (req, res) => {
  const baseFilter = req.user.role === 'Admin'
    ? {}
    : { $or: [{ assignee: req.user._id }, { createdBy: req.user._id }] };

  const [allTasks, todoCount, inProgressCount, doneCount, overdueCount] = await Promise.all([
    Task.find(baseFilter),
    Task.countDocuments({ ...baseFilter, status: 'Todo' }),
    Task.countDocuments({ ...baseFilter, status: 'In Progress' }),
    Task.countDocuments({ ...baseFilter, status: 'Done' }),
    Task.countDocuments({
      ...baseFilter,
      status: { $ne: 'Done' },
      dueDate: { $ne: null, $lt: new Date() },
    }),
  ]);

  return res.json({
    totalTasks: allTasks.length,
    todoCount,
    inProgressCount,
    doneCount,
    overdueCount,
  });
};

export {
  taskIdRule,
  taskCreateRules,
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getDashboardSummary,
};