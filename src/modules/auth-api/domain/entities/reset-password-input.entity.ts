// Datos que se piden para recuperar la contraseña sin sesión:
// correo + nombre + apellido (para comprobar que la cuenta es de quien lo pide)
export interface ResetPasswordInput {
  email: string;
  name: string;
  lastname: string;
  newPassword: string;
}
