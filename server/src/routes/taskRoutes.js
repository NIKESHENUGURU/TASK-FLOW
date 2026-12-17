import express from "express";
import mongoose from "mongoose";
import {
  createTask,
  deleteTask,
  getTask,
  getTasks,
  updateTask,
} from "../controllers/taskController.js";

const router = express.Router();

router.param("id", (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    const error = new Error("Task ID must be a valid MongoDB ObjectId");
    error.statusCode = 400;
    return next(error);
  }
  next();
});

router.route("/").post(createTask).get(getTasks);
router.route("/:id").get(getTask).put(updateTask).delete(deleteTask);

export default router;
