const successResponse = (data, message = 'Success') => ({
  success: true,
  message,
  data
});

const errorResponse = (message = 'Error', statusCode = 500) => ({
  success: false,
  error: {
    message,
    statusCode
  }
});

const paginatedResponse = (data, pagination, message = 'Success') => ({
  success: true,
  message,
  data,
  pagination
});

module.exports = {
  successResponse,
  errorResponse,
  paginatedResponse
};