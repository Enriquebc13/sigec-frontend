import { useState } from 'react';
import { ResetPasswordUseCase } from '../../application/usecases/reset-password.use-case';
import { ResetPasswordInput } from '../../domain/entities/reset-password-input.entity';
import { AuthApiRepository } from '../../infrastructure/repositories/auth-api.repository';
import { getAuthErrorMessage } from '../utils/auth-error-message';

const resetPassword = new ResetPasswordUseCase(new AuthApiRepository());

export function useResetPassword() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Devuelve true si la contraseña se cambió
  const submit = async (
    input: ResetPasswordInput,
    confirmation: string,
  ): Promise<boolean> => {
    if (submitting) return false;
    setSubmitting(true);
    setError(null);
    try {
      await resetPassword.execute(input, confirmation);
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
