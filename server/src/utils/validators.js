const Joi = require('joi');
const { APPLICATION_STATUSES } = require('../models/Application');

const httpUrlValidator = (value, helpers) => {
  if (!value) return value;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return helpers.message('Job link must start with http:// or https://');
    }
    return value;
  } catch {
    return helpers.message('Job link must be a valid URL starting with http:// or https://');
  }
};

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required().messages({
    'string.empty': 'Name is required',
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name cannot exceed 80 characters',
    'any.required': 'Name is required',
  }),
  email: Joi.string().trim().lowercase().email().max(160).required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Please enter a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(6).max(128).required().messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 6 characters',
    'string.max': 'Password cannot exceed 128 characters',
    'any.required': 'Password is required',
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Please enter a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  }),
});

const applicationBaseFields = {
  company: Joi.string().trim().min(1).max(120).messages({
    'string.empty': 'Company name is required',
    'string.max': 'Company name cannot exceed 120 characters',
    'any.required': 'Company name is required',
  }),
  role: Joi.string().trim().min(1).max(120).messages({
    'string.empty': 'Job role is required',
    'string.max': 'Job role cannot exceed 120 characters',
    'any.required': 'Job role is required',
  }),
  description: Joi.string().trim().allow('').max(3000).messages({
    'string.max': 'Job description cannot exceed 3000 characters',
  }),
  applicationDate: Joi.date().iso().messages({
    'date.format': 'Application date must be a valid date',
    'date.base': 'Application date must be a valid date',
  }),
  status: Joi.string()
    .valid(...APPLICATION_STATUSES)
    .messages({
      'any.only': `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
    }),
  location: Joi.string().trim().allow('').max(120).messages({
    'string.max': 'Location cannot exceed 120 characters',
  }),
  jobLink: Joi.string().trim().allow('').max(500).custom(httpUrlValidator).messages({
    'string.max': 'Job link cannot exceed 500 characters',
  }),
  notes: Joi.string().trim().allow('').max(2000).messages({
    'string.max': 'Notes cannot exceed 2000 characters',
  }),
};

const createApplicationSchema = Joi.object({
  ...applicationBaseFields,
  company: applicationBaseFields.company.required(),
  role: applicationBaseFields.role.required(),
  applicationDate: applicationBaseFields.applicationDate.default(() => new Date()),
  status: applicationBaseFields.status.default('Applied'),
});

const updateApplicationSchema = Joi.object({
  ...applicationBaseFields,
}).min(1).messages({
  'object.min': 'Please provide at least one field to update',
});

module.exports = {
  registerSchema,
  loginSchema,
  createApplicationSchema,
  updateApplicationSchema,
};
