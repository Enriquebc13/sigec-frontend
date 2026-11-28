// Reglas de validación para recuperar y cambiar la contraseña.
// Cada función devuelve el mensaje de error, o null si el valor es válido.
// Deben coincidir con las del backend (contraseña de 8 a 72 caracteres).

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 72;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) return 'Ingresa tu correo electrónico';
  if (!EMAIL_REGEX.test(value)) return 'El correo no tiene un formato válido';
  return null;
}

export function validateRequiredText(value: string, label: string): string | null {
  if (!value.trim()) return `Ingresa tu ${label}`;
  return null;
}

export function validateCurrentPassword(password: string): string | null {
  if (!password) return 'Ingresa tu contraseña actual';
  return null;
}

export function validateNewPassword(password: string): string | null {
  if (!password) return 'Ingresa tu nueva contraseña';
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`;
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `La contraseña no puede tener más de ${MAX_PASSWORD_LENGTH} caracteres`;
  }
  return null;
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): string | null {
  if (!confirmation) return 'Confirma tu nueva contraseña';
  if (password !== confirmation) return 'Las contraseñas no coinciden';
  return null;
}
