import { supabase } from './SupabaseClient';
import { isAuthSessionMissingError } from '@supabase/supabase-js';

export interface PerfilRemoto {
  id: string;
  nombre: string;
  role: 'client' | 'seller';
  email?: string;
}

export class SupabaseAuthDataSource {
  async obtenerTokenAccesoActual(): Promise<string> {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      throw new Error(`Supabase no pudo recuperar el token: ${error.message}`);
    }

    const accessToken = data.session?.access_token;
    if (!accessToken) {
      throw new Error('Supabase no tiene una sesión activa para sincronizar con Appwrite.');
    }

    return accessToken;
  }

  async iniciarSesion(email: string, password: string): Promise<PerfilRemoto> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      throw new Error(`Supabase no pudo iniciar sesión: ${error.message}`);
    }

    if (!data.user) {
      throw new Error('Supabase no devolvió un usuario después del inicio de sesión.');
    }

    const perfil = await this.obtenerPerfil(data.user.id);
    return { ...perfil, email: data.user.email ?? undefined };
  }

  async cerrarSesion(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(`Supabase no pudo cerrar la sesión: ${error.message}`);
    }
  }
  async obtenerPerfilActual(): Promise<PerfilRemoto | null> {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      if (isAuthSessionMissingError(error)) return null;
      throw new Error(`Supabase no pudo obtener la sesión actual: ${error.message}`);
    }
    if (!data.user) return null;

    const perfil = await this.obtenerPerfil(data.user.id);
    return { ...perfil, email: data.user.email ?? undefined };
  }

  private async obtenerPerfil(id: string): Promise<PerfilRemoto> {
    const { data, error } = await supabase
      .from('perfiles')
      .select('id, nombre, role')
      .eq('id', id)
      .single();

    if (error) {
      throw new Error(`No se pudo cargar el perfil [${error.code}]: ${error.message}`);
    }
    if (!data) {
      throw new Error('Supabase no devolvió el perfil solicitado.');
    }
    if (data.role !== 'client' && data.role !== 'seller') {
      throw new Error('El perfil tiene un rol no válido.');
    }

    return data as PerfilRemoto;
  }
}