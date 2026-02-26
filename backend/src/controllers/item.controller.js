import { HTTP_STATUS } from "../constants/httpStatus.js";
import {
  createItemForUser,
  deleteItemById,
  getItemsByUser,
  updateItemById,
} from "../services/item.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../utils/appError.js";
import { validateItemInput } from "../validators/item.validator.js";

export const getItems = async (req, res) => {
  const items = await getItemsByUser(req.user.id);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: "Items fetched",
    data: { items },
  });
};

export const createItem = async (req, res) => {
  const errors = validateItemInput(req.body);
  if (errors.length > 0) {
    throw new AppError("Validation failed", HTTP_STATUS.BAD_REQUEST, errors);
  }

  const item = await createItemForUser(req.user.id, req.body.title);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: "Item created",
    data: { item },
  });
};

export const updateItem = async (req, res) => {
  const errors = validateItemInput(req.body);
  if (errors.length > 0) {
    throw new AppError("Validation failed", HTTP_STATUS.BAD_REQUEST, errors);
  }

  const item = await updateItemById(req.user.id, req.params.id, req.body.title);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: "Item updated",
    data: { item },
  });
};

export const deleteItem = async (req, res) => {
  await deleteItemById(req.user.id, req.params.id);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: "Item deleted",
    data: {},
  });
};
