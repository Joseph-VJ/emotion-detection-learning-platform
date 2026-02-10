const ErrorResponse = require("../utils/errorResponse");

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Handle Sequelize validation errors
  if (err.name === "SequelizeValidationError") {
    const message = err.errors.map((val) => val.message);
    error = new ErrorResponse(message, 400);
  }

  // Handle Sequelize unique constraint errors
  if (err.name === "SequelizeUniqueConstraintError") {
    const message = "Resource already exists";
    error = new ErrorResponse(message, 400);
  }

  // Returning response based on the parameters passed
  return res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || "Server Error",
  });
};

module.exports = errorHandler;
