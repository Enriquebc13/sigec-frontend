import { apiClient } from '@/core/http/api-client';
import { LoginResponseDto } from '../../application/dtos/login-response.dto';
import { MessageResponseDto } from '../../application/dtos/password-reset.dto';
import { ResetPasswordInput } from '../../domain/entities/reset-password-input.entity';
import { Session } from '../../domain/entities/session.entity';
import { AuthRepository } from '../../domain/interfaces/auth.repository';
import { tokenToSession } from '../token-to-session';

export class AuthApiRepository implements AuthRepository {
  async login(email: string, password: string): Promise<Session> {
    const data = await apiClient<LoginResponseDto>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return tokenToSession(data.access_token);
  }

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    await apiClient<MessageResponseDto>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient<MessageResponseDto>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }
}
