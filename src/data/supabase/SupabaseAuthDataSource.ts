import { supabase } from './SupabaseClient';

export interface PerfilRemoto {
  id: string;
  nombre: string;
  role: 'client' | 'seller';
}

export class SupabaseAuthDataSource {
  async iniciarSesion(email: string, password: string): Promise<PerfilRemoto> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.message.toLowerCase().includes('invalid login credentials')) {
        throw new Error(
          'Supabase rechazó el acceso. Si el correo y la contraseña son correctos, verifica que la URL y la clave configuradas pertenezcan al proyecto donde está registrada la cuenta.',
        );
      }

      throw new Error(`Supabase no pudo iniciar sesión: ${error.message}`);
    }

    if (!data.user) {
      throw new Error('Supabase no devolvió un usuario después del inicio de sesión.');
    }

    return this.obtenerPerfil(data.user.id);
  }

  async cerrarSesion(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(`Supabase no pudo cerrar la sesión: ${error.message}`);
    }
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