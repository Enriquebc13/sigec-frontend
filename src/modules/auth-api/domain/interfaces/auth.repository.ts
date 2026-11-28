import { ResetPasswordInput } from '../entities/reset-password-input.entity';
import { Session } from '../entities/session.entity';

export interface AuthRepository {
  login(email: string, password: string): Promise<Session>;
  // Sin sesión: cambia la contraseña verificando correo + nombre + apellido
  resetPassword(input: ResetPasswordInput): Promise<void>;
  // Con sesión: cambia la contraseña pidiendo la actual
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
}
