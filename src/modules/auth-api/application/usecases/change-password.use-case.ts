import { AuthRepository } from '../../domain/interfaces/auth.repository';
import {
  validateCurrentPassword,
  validateNewPassword,
  validatePasswordConfirmation,
} from '../../domain/password-rules';

export class ChangePasswordUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(
    currentPassword: string,
    newPassword: string,
    confirmation: string,
  ): Promise<void> {
    const error =
      validateCurrentPassword(currentPassword) ??
      validateNewPassword(newPassword) ??
      validatePasswordConfirmation(newPassword, confirmation) ??
      (currentPassword === newPassword
        ? 'La nueva contraseña debe ser distinta a la actual'
        : null);
    if (error) throw new Error(error);

    await this.authRepository.changePassword(currentPassword, newPassword);
  }
}
