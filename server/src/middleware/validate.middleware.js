export const validate = (schema) => {
  return (req, res, next) => {
    const errors = [];
    if (schema.body && req.body) {
      const bodyErrors = validateSchema(schema.body, req.body);
      errors.push(...bodyErrors.map(e => ({ field: `body.${e.field}`, message: e.message })));
    }
    if (schema.params && req.params) {
      const paramErrors = validateSchema(schema.params, req.params);
      errors.push(...paramErrors.map(e => ({ field: `params.${e.field}`, message: e.message })));
    }
    if (schema.query && req.query) {
      const queryErrors = validateSchema(schema.query, req.query);
      errors.push(...queryErrors.map(e => ({ field: `query.${e.field}`, message: e.message })));
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: true, message: 'Error de validación', details: errors });
    }

    next();
  };
};

function validateSchema(rules, data) {
  const errors = [];
  for (const [field, rule] of Object.entries(rules)) {
    const value = data[field];
    if (rule.required && (value === undefined || value === null || value === '')) {
      errors.push({ field, message: `${field} es requerido` });
      continue;
    }
    if (value !== undefined && value !== null) {
      if (rule.type === 'string' && typeof value !== 'string') {
        errors.push({ field, message: `${field} debe ser texto` });
      }
      if (rule.type === 'number' && isNaN(Number(value))) {
        errors.push({ field, message: `${field} debe ser un número` });
      }
      if (rule.type === 'boolean' && typeof value !== 'boolean') {
        errors.push({ field, message: `${field} debe ser booleano` });
      }
      if (rule.type === 'array' && !Array.isArray(value)) {
        errors.push({ field, message: `${field} debe ser un array` });
      }
      if (rule.enum && !rule.enum.includes(value)) {
        errors.push({ field, message: `${field} debe ser uno de: ${rule.enum.join(', ')}` });
      }
      if (rule.minLength && typeof value === 'string' && value.length < rule.minLength) {
        errors.push({ field, message: `${field} debe tener al menos ${rule.minLength} caracteres` });
      }
    }
  }
  return errors;
}
