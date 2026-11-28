import { ApiError, NetworkError } from '@/core/http/api-client';

// Convierte cualquier error en un texto claro para el usuario
export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof NetworkError) return error.message;

  if (error instanceof ApiError) {
    if (error.status === 429) {
      // El backend indica cuántos minutos faltan
      return error.message || 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
    }
    if (error.status >= 500) {
      return 'El servidor tuvo un problema. Inténtalo de nuevo más tarde.';
    }
    if (error.status === 403) {
      return error.message || 'No tienes permisos para realizar esta acción.';
    }
    return error.message || fallback;
  }

  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
