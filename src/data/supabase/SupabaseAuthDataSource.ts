import { supabase } from './SupabaseClient';

export interface PerfilRemoto {
  id: string;
  nombre: string;
  role: 'client' | 'seller';
}

export class SupabaseAuthDataSource {
  async iniciarSesion(email: string, password: string): Promise<PerfilRemoto> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new Error('Credenciales inválidas');
    }

    return this.obtenerPerfil(data.user.id);
  }

  async cerrarSesion(): Promise<void> {
    await supabase.auth.signOut();
  }

  async obtenerPerfilActual(): Promise<PerfilRemoto | null> {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;

    return this.obtenerPerfil(data.user.id);
  }

  private async obtenerPerfil(id: string): Promise<PerfilRemoto> {
    const { data, error } = await supabase
      .from('perfiles')
      .select('id, nombre, role')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new Error('No se encontró el perfil del usuario');
    }

    return data as PerfilRemoto;
  }
}