import mongoose from "mongoose";
import { HTTP_STATUS } from "../constants/httpStatus.js";
import { Item } from "../models/item.model.js";
import { AppError } from "../utils/appError.js";

const validateObjectIdOrThrow = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid item ID", HTTP_STATUS.BAD_REQUEST);
  }
};

export const getItemsByUser = async (userId) => {
  const items = await Item.find({ owner: userId }).sort({ createdAt: -1 });
  return items.map((item) => ({
    id: item._id.toString(),
    title: item.title,
    owner: item.owner.toString(),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }));
};

export const createItemForUser = async (userId, title) => {
  const item = await Item.create({
    title: title.trim(),
    owner: userId,
  });

  return {
    id: item._id.toString(),
    title: item.title,
    owner: item.owner.toString(),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
};

export const updateItemById = async (userId, itemId, title) => {
  validateObjectIdOrThrow(itemId);

  const item = await Item.findOneAndUpdate(
    { _id: itemId, owner: userId },
    { title: title.trim() },
    { new: true, runValidators: true }
  );

  if (!item) {
    throw new AppError("Item not found", HTTP_STATUS.NOT_FOUND);
  }

  return {
    id: item._id.toString(),
    title: item.title,
    owner: item.owner.toString(),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
};

export const deleteItemById = async (userId, itemId) => {
  validateObjectIdOrThrow(itemId);

  const deleted = await Item.findOneAndDelete({ _id: itemId, owner: userId });

  if (!deleted) {
    throw new AppError("Item not found", HTTP_STATUS.NOT_FOUND);
  }
};

