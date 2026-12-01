export type Role = 'client' | 'seller';

export interface User {
  id: string;
  nombre: string;
  role: Role;
  email?: string;
}