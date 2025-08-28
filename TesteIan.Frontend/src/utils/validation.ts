export const validationUtils = {
  isRequired: (value: string | null | undefined): boolean => {
    return value !== null && value !== undefined && value.trim() !== '';
  },
  isEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },
  minLength: (value: string, min: number): boolean => {
    return value.length >= min;
  },
  maxLength: (value: string, max: number): boolean => {
    return value.length <= max;
  },
  isNumber: (value: string): boolean => {
    return !isNaN(Number(value)) && !isNaN(parseFloat(value));
  },
  isPositiveNumber: (value: string): boolean => {
    const num = parseFloat(value);
    return !isNaN(num) && num > 0;
  },
  isDate: (value: string): boolean => {
    const date = new Date(value);
    return date instanceof Date && !isNaN(date.getTime());
  },
  isFutureDate: (value: string): boolean => {
    const date = new Date(value);
    const now = new Date();
    return date > now;
  },
  isPastDate: (value: string): boolean => {
    const date = new Date(value);
    const now = new Date();
    return date < now;
  },
};
export const validationSchemas = {
  genre: {
    name: {
      required: true,
      minLength: 2,
      maxLength: 100,
    },
    description: {
      required: false,
      maxLength: 500,
    },
  },
  author: {
    name: {
      required: true,
      minLength: 2,
      maxLength: 100,
    },
    biography: {
      required: false,
      maxLength: 1000,
    },
    birthDate: {
      required: false,
      type: 'date',
      pastDate: true,
    },
    nationality: {
      required: false,
      maxLength: 50,
    },
  },
  book: {
    title: {
      required: true,
      minLength: 1,
      maxLength: 200,
    },
    description: {
      required: false,
      maxLength: 1000,
    },
    publicationDate: {
      required: false,
      type: 'date',
      pastDate: true,
    },
    pages: {
      required: false,
      type: 'positiveNumber',
      min: 1,
      max: 10000,
    },
    price: {
      required: false,
      type: 'positiveNumber',
      min: 0,
      max: 999999.99,
    },
    authorId: {
      required: true,
      type: 'positiveNumber',
    },
    genreId: {
      required: true,
      type: 'positiveNumber',
    },
  },
};
export const errorMessages = {
  required: 'Este campo é obrigatório',
  email: 'Email inválido',
  minLength: (min: number) => `Mínimo de ${min} caracteres`,
  maxLength: (max: number) => `Máximo de ${max} caracteres`,
  number: 'Deve ser um número válido',
  positiveNumber: 'Deve ser um número positivo',
  date: 'Data inválida',
  futureDate: 'A data deve ser no futuro',
  pastDate: 'A data deve ser no passado',
  min: (min: number) => `Valor mínimo: ${min}`,
  max: (max: number) => `Valor máximo: ${max}`,
};
export const validateField = (
  value: any,
  fieldName: string,
  schema: any
): string | null => {
  const fieldSchema = schema[fieldName];
  if (!fieldSchema) return null;
  const stringValue = String(value || '');
  if (fieldSchema.required && !validationUtils.isRequired(stringValue)) {
    return errorMessages.required;
  }
  if (!validationUtils.isRequired(stringValue) && !fieldSchema.required) {
    return null;
  }
  if (fieldSchema.type === 'email' && !validationUtils.isEmail(stringValue)) {
    return errorMessages.email;
  }
  if (fieldSchema.type === 'number' && !validationUtils.isNumber(stringValue)) {
    return errorMessages.number;
  }
  if (fieldSchema.type === 'positiveNumber' && !validationUtils.isPositiveNumber(stringValue)) {
    return errorMessages.positiveNumber;
  }
  if (fieldSchema.type === 'date' && !validationUtils.isDate(stringValue)) {
    return errorMessages.date;
  }
  if (fieldSchema.minLength && !validationUtils.minLength(stringValue, fieldSchema.minLength)) {
    return errorMessages.minLength(fieldSchema.minLength);
  }
  if (fieldSchema.maxLength && !validationUtils.maxLength(stringValue, fieldSchema.maxLength)) {
    return errorMessages.maxLength(fieldSchema.maxLength);
  }
  if (fieldSchema.futureDate && !validationUtils.isFutureDate(stringValue)) {
    return errorMessages.futureDate;
  }
  if (fieldSchema.pastDate && !validationUtils.isPastDate(stringValue)) {
    return errorMessages.pastDate;
  }
  if (fieldSchema.min !== undefined) {
    const numValue = parseFloat(stringValue);
    if (numValue < fieldSchema.min) {
      return errorMessages.min(fieldSchema.min);
    }
  }
  if (fieldSchema.max !== undefined) {
    const numValue = parseFloat(stringValue);
    if (numValue > fieldSchema.max) {
      return errorMessages.max(fieldSchema.max);
    }
  }
  return null;
};
export const validateForm = (
  data: Record<string, any>,
  schema: any
): Record<string, string> => {
  const errors: Record<string, string> = {};
  Object.keys(schema).forEach((fieldName) => {
    const error = validateField(data[fieldName], fieldName, schema);
    if (error) {
      errors[fieldName] = error;
    }
  });
  return errors;
};
