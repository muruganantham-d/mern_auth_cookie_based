import { Router } from "express";
import {
  createItem,
  deleteItem,
  getItems,
  updateItem,
} from "../controllers/item.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const itemRouter = Router();

itemRouter.use(requireAuth);
itemRouter.get("/", asyncHandler(getItems));
itemRouter.post("/", asyncHandler(createItem));
itemRouter.put("/:id", asyncHandler(updateItem));
itemRouter.delete("/:id", asyncHandler(deleteItem));

export default itemRouter;

