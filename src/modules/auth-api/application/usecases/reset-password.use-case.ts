import { ResetPasswordInput } from '../../domain/entities/reset-password-input.entity';
import { AuthRepository } from '../../domain/interfaces/auth.repository';
import {
  validateEmail,
  validateNewPassword,
  validatePasswordConfirmation,
  validateRequiredText,
} from '../../domain/password-rules';

export class ResetPasswordUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(input: ResetPasswordInput, confirmation: string): Promise<void> {
    const error =
      validateEmail(input.email) ??
      validateRequiredText(input.name, 'nombre') ??
      validateRequiredText(input.lastname, 'apellido') ??
      validateNewPassword(input.newPassword) ??
      validatePasswordConfirmation(input.newPassword, confirmation);
    if (error) throw new Error(error);

    await this.authRepository.resetPassword({
      email: input.email.trim().toLowerCase(),
      name: input.name.trim(),
      lastname: input.lastname.trim(),
      newPassword: input.newPassword,
    });
  }
}
