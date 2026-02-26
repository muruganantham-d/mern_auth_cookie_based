export const sendSuccess = (res, { statusCode = 200, message = "Success", data = {} }) =>
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });

