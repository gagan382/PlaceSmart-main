import Joi from "joi";

/**
 * @desc    Authentication validation schemas
 */
export const loginSchema = Joi.object({
  rollno: Joi.string().alphanum().required().messages({
    "string.empty": "Roll number is required",
    "any.required": "Roll number is required",
  }),
  password: Joi.string().min(6).required().messages({
    "string.empty": "Password is required",
    "string.min": "Password must be at least 6 characters",
    "any.required": "Password is required",
  }),
});

export const registerSchema = Joi.object({
  no_of_internships: Joi.number().min(0).required(),
  sector_of_interest: Joi.string()
    .custom((value) => {
      try {
        const parsed = JSON.parse(value);
        if (!Array.isArray(parsed)) throw new Error();
        return parsed;
      } catch {
        throw new Error("sector_of_interest must be a valid JSON array");
      }
    })
    .messages({
      "any.required": "sector_of_interest is required",
    }),
});

export const updatePreferencesSchema = Joi.object({
  internship: Joi.number().min(0),
  sector_of_interest: Joi.string()
    .custom((value) => {
      try {
        const parsed = JSON.parse(value);
        if (!Array.isArray(parsed)) throw new Error();
        return parsed;
      } catch {
        throw new Error("sector_of_interest must be a valid JSON array");
      }
    }),
  // file (resume) is optional and validated separately
}).min(1);

/**
 * @desc    Middleware to validate request body against schema
 * @param   {Joi.Schema} schema - Joi validation schema
 * @returns {Function} Express middleware
 */
export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((detail) => detail.message);
      return res.status(400).json({
        message: "Validation error",
        errors: messages,
      });
    }

    // Replace req.body with validated (and sanitized) value
    req.body = value;
    next();
  };
};

/**
 * @desc    Validate email format
 */
export const validateEmail = (email) => {
  const emailSchema = Joi.string().email().required();
  return emailSchema.validate(email).error === undefined;
};

/**
 * @desc    Validate password strength
 * Password must contain: uppercase, lowercase, number, special char, min 8 chars
 */
export const validatePasswordStrength = (password) => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};
