import mongoose from "mongoose";
import Task from "../models/Task.js";

const validId = id => mongoose.Types.ObjectId.isValid(id);

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, tasks });
  } catch (error) { next(error); }
};

export const createTask = async (req, res, next) => {
  try {
    const title = String(req.body.title || "").trim();
    const description = String(req.body.description || "").trim();
    const dueDate = req.body.dueDate || null;
    if (!title) return res.status(400).json({ success: false, message: "A non-empty title is required." });
    if (title.length > 100) return res.status(400).json({ success: false, message: "Title cannot exceed 100 characters." });
    if (description.length > 1000) return res.status(400).json({ success: false, message: "Description cannot exceed 1000 characters." });
    if (dueDate && Number.isNaN(Date.parse(dueDate))) return res.status(400).json({ success: false, message: "Enter a valid due date." });

    const task = await Task.create({ user: req.user._id, title, description, dueDate });
    res.status(201).json({ success: true, task });
  } catch (error) { next(error); }
};

export const getTask = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID." });
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, task });
  } catch (error) { next(error); }
};

export const updateTask = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID." });
    const updates = {};
    if (req.body.title !== undefined) {
      updates.title = String(req.body.title).trim();
      if (!updates.title) return res.status(400).json({ success: false, message: "A non-empty title is required." });
      if (updates.title.length > 100) return res.status(400).json({ success: false, message: "Title cannot exceed 100 characters." });
    }
    if (req.body.description !== undefined) {
      updates.description = String(req.body.description).trim();
      if (updates.description.length > 1000) return res.status(400).json({ success: false, message: "Description cannot exceed 1000 characters." });
    }
    if (req.body.dueDate !== undefined) {
      updates.dueDate = req.body.dueDate || null;
      if (updates.dueDate && Number.isNaN(Date.parse(updates.dueDate))) return res.status(400).json({ success: false, message: "Enter a valid due date." });
    }
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id }, updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, task });
  } catch (error) { next(error); }
};

export const completeTask = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID." });
    if (typeof req.body.isCompleted !== "boolean") return res.status(400).json({ success: false, message: "isCompleted must be true or false." });
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isCompleted: req.body.isCompleted },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, task });
  } catch (error) { next(error); }
};

export const deleteTask = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID." });
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, message: "Task deleted successfully." });
  } catch (error) { next(error); }
};
