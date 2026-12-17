import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { resetPasswordSchema, ResetPasswordFormData } from '../lib/validators';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { Lock, CheckCircle2, ArrowLeft, ShieldAlert, KeyRound } from 'lucide-react';
import { toast } from 'sonner';

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const { isLoading, clearPasswordRecovery } = useAuth();
  const [hasRecoverySession, setHasRecoverySession] = useState<boolean | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const redirectTimerRef = useRef<number | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      novaSenha: '',
      confirmarSenha: '',
    },
  });

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      const { data } = await supabase.auth.getSession();
      if (active) {
        setHasRecoverySession(Boolean(data.session));
      }
    };

    if (!isLoading) {
      verifySession();
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || session) {
        setHasRecoverySession(true);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, [isLoading]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    setSubmitError(null);
    try {
      const { error } = await supabase.auth.updateUser({
        password: data.novaSenha,
      });

      if (error) throw error;

      setIsSuccess(true);
      toast.success('Senha redefinida com sucesso! Redirecionando para o login...');

      clearPasswordRecovery();
      await supabase.auth.signOut();

      redirectTimerRef.current = window.setTimeout(() => {
        navigate('/login', { replace: true });
      }, 2500);
    } catch (err) {
      const message = (err as Error).message || 'Não foi possível atualizar sua senha.';
      setSubmitError(message);
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/60 via-[#0a0a0a] to-[#0a0a0a] flex flex-col items-center justify-center p-4 sm:p-6 py-12">
      {/* Topo com Logo */}
      <div className="flex flex-col items-center text-center mt-4 mb-6">
        <Logo size="lg" className="animate-fade-in drop-shadow-2xl" />
        <h1 className="font-['Oswald',sans-serif] font-bold text-2xl sm:text-3xl text-white tracking-wide uppercase mt-4">
          Redefinir Senha
        </h1>
        <p className="font-['Inter',sans-serif] font-normal text-sm text-neutral-400 mt-1">
          Defina uma nova senha segura para acessar a Família Gorillaz
        </p>
      </div>

      <div className="w-full max-w-md bg-[#141414] rounded-3xl shadow-2xl border border-neutral-800 overflow-hidden">
        <div className="p-6 sm:p-8">
          {isSuccess ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="text-lg font-bold text-white">Senha Atualizada com Sucesso!</h2>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Sua nova senha foi salva. Você será redirecionado para a tela de login em instantes para entrar com suas novas credenciais.
              </p>
              <button
                type="button"
                onClick={() => navigate('/login', { replace: true })}
                className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider font-['Oswald',sans-serif] rounded-xl transition shadow-red-glow cursor-pointer"
              >
                Ir para o Login agora
              </button>
            </div>
          ) : hasRecoverySession === false ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-red-950/70 text-red-400 border border-red-800/60 flex items-center justify-center">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <h2 className="text-lg font-bold text-white">Link Inválido ou Expirado</h2>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Não foi possível validar sua sessão de recuperação. Solicite um novo link de redefinição de senha.
              </p>
              <Link
                to="/recuperar-senha"
                className="w-full inline-block py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider font-['Oswald',sans-serif] rounded-xl transition shadow-red-glow text-center"
              >
                Solicitar Novo Link
              </Link>
              <div className="pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar para o Login</span>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {submitError && (
                <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/80 flex items-start gap-3 text-red-300 text-xs">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{submitError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                  Nova senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...register('novaSenha')}
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-neutral-700 bg-[#0f0f0f] text-sm focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all text-white placeholder:text-neutral-500"
                  />
                </div>
                {errors.novaSenha ? (
                  <p className="text-xs text-red-500 mt-1">{errors.novaSenha.message}</p>
                ) : (
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Mínimo 8 caracteres, incluindo 1 letra maiúscula e 1 número.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                  Confirmar nova senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...register('confirmarSenha')}
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-neutral-700 bg-[#0f0f0f] text-sm focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all text-white placeholder:text-neutral-500"
                  />
                </div>
                {errors.confirmarSenha && (
                  <p className="text-xs text-red-500 mt-1">{errors.confirmarSenha.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || hasRecoverySession === null}
                className="w-full mt-2 py-3.5 px-4 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold text-xs uppercase tracking-wider font-['Oswald',sans-serif] rounded-xl transition shadow-red-glow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting || hasRecoverySession === null ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Salvar Nova Senha</span>
                  </>
                )}
              </button>

              <div className="pt-4 text-center">
                <Link
                  to="/login"
                  onClick={() => clearPasswordRecovery()}
                  className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar para tela de Login</span>
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
