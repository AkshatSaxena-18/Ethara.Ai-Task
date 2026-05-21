import { body, param } from 'express-validator';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';

const projectIdRule = [param('id').isMongoId().withMessage('Invalid project id')];

const projectCreateRules = [
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('description').optional().isString(),
];

const createProject = async (req, res) => {
  const { name, description = '' } = req.body;

  const project = await Project.create({
    name,
    description,
    owner: req.user._id,
    members: [req.user._id],
  });

  return res.status(201).json(project);
};

const getProjects = async (req, res) => {
  const filter = req.user.role === 'Admin'
    ? {}
    : { $or: [{ owner: req.user._id }, { members: req.user._id }] };

  const projects = await Project.find(filter)
    .sort({ createdAt: -1 })
    .populate('owner', 'name email role')
    .populate('members', 'name email role');

  return res.json(projects);
};

const getProjectById = async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('owner', 'name email role')
    .populate('members', 'name email role');

  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  return res.json(project);
};

const updateProject = async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  project.name = req.body.name ?? project.name;
  project.description = req.body.description ?? project.description;

  const updatedProject = await project.save();
  return res.json(updatedProject);
};

const deleteProject = async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();

  return res.json({ message: 'Project deleted' });
};

const addMember = async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  const memberId = req.body.userId;
  const user = await User.findById(memberId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (!project.members.some((member) => member.toString() === memberId)) {
    project.members.push(memberId);
  }

  const updatedProject = await project.save();
  return res.json(updatedProject);
};

const removeMember = async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  const memberId = req.params.userId;

  if (project.owner.toString() === memberId) {
    return res.status(400).json({ message: 'Project owner cannot be removed' });
  }

  project.members = project.members.filter((member) => member.toString() !== memberId);

  const updatedProject = await project.save();
  return res.json(updatedProject);
};

export {
  projectIdRule,
  projectCreateRules,
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};