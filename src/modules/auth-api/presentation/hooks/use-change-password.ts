import { useState } from 'react';
import { ChangePasswordUseCase } from '../../application/usecases/change-password.use-case';
import { AuthApiRepository } from '../../infrastructure/repositories/auth-api.repository';
import { getAuthErrorMessage } from '../utils/auth-error-message';

const changePassword = new ChangePasswordUseCase(new AuthApiRepository());

export function useChangePassword() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Devuelve true si la contraseña se cambió
  const submit = async (
    currentPassword: string,
    newPassword: string,
    confirmation: string,
  ): Promise<boolean> => {
    if (submitting) return false;
    setSubmitting(true);
    setError(null);
    try {
      await changePassword.execute(currentPassword, newPassword, confirmation);
      return true;
    } catch (e) {
      setError(getAuthErrorMessage(e, 'No se pudo cambiar la contraseña'));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return { submit, submitting, error, clearError: () => setError(null) };
}
