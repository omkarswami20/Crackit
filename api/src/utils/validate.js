const { AppError } = require('./appError');

function parse(schema, value) {
  const result = schema.safeParse(value ?? {});
  if (!result.success) {
    throw new AppError(
      'Validation failed',
      400,
      result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
    );
  }
  return result.data;
}

// preHandler factories: parse with a Zod schema and replace the raw value with the clean one.
function validateBody(schema) {
  return async (request) => {
    request.body = parse(schema, request.body);
  };
}

function validateQuery(schema) {
  return async (request) => {
    request.query = parse(schema, request.query);
  };
}

function validateParams(schema) {
  return async (request) => {
    request.params = parse(schema, request.params);
  };
}

module.exports = { validateBody, validateQuery, validateParams };
