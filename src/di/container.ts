import { SupabaseAuthDataSource } from '../data/supabase/SupabaseAuthDataSource';
import { AuthRepositoryImpl } from '../data/repositories/AuthRepositoryImpl';
import { LoginUseCase } from '../domain/usecases/auth/LoginUseCase';

const authDataSource = new SupabaseAuthDataSource();
const authRepository = new AuthRepositoryImpl(authDataSource);

export const loginUseCase = new LoginUseCase(authRepository);
export const authRepo = authRepository;