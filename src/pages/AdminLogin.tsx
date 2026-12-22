import { useState, type FormEvent } from 'react';
import { ArrowLeft, Gem, Lock, ShieldCheck } from 'lucide-react';

interface AdminLoginProps {
  precisaConfigurarSenha: boolean;
  onConfigurarSenhaInicial: (senha: string, chaveSetup: string) => Promise<void>;
  onFazerLogin: (senha: string) => Promise<void>;
  onVoltarVitrine: () => void;
}

export function AdminLogin({
  precisaConfigurarSenha,
  onConfigurarSenhaInicial,
  onFazerLogin,
  onVoltarVitrine,
}: AdminLoginProps) {
  const [senha, setSenha] = useState('');
  const [chaveSetup, setChaveSetup] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro('');

    if (precisaConfigurarSenha) {
      if (senha.trim().length < 6) {
        setErro('Escolha uma senha com pelo menos 6 caracteres.');
        return;
      }
      if (senha !== confirmacao) {
        setErro('A confirmação da senha não confere.');
        return;
      }
      if (!chaveSetup.trim()) {
        setErro('Informe a chave de configuração fornecida pela pessoa responsável pelo servidor.');
        return;
      }
    }

    setCarregando(true);
    try {
      if (precisaConfigurarSenha) {
        await onConfigurarSenhaInicial(senha, chaveSetup);
      } else {
        await onFazerLogin(senha);
      }
      setSenha('');
      setChaveSetup('');
      setConfirmacao('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível autenticar.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="min-h-screen bg-onyx text-ink-primary flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md border border-hairline bg-graphite p-8 sm:p-10">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center border border-hairline bg-onyx text-silver">
            {precisaConfigurarSenha ? (
              <ShieldCheck className="h-5 w-5 stroke-[1.5]" />
            ) : (
              <Lock className="h-5 w-5 stroke-[1.5]" />
            )}
          </div>

          <span className="mt-5 text-[10px] font-normal uppercase tracking-[0.28em] text-silver">
            Acesso Restrito · Lojista
          </span>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-ink-primary">
            {precisaConfigurarSenha ? 'Configurar Painel' : 'Painel Administrativo'}
          </h1>
          <p className="mt-2.5 text-xs font-light leading-relaxed text-ink-secondary">
            {precisaConfigurarSenha
              ? 'Primeiro acesso detectado. Defina a senha exclusiva do administrador para proteger o catálogo, vendas e aparência da loja.'
              : 'Área exclusiva da administração. Clientes da vitrine pública não têm permissão para acessar esta área.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {erro && (
            <div className="border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              {erro}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[10px] font-medium uppercase tracking-luxury text-ink-secondary mb-2"
            >
              {precisaConfigurarSenha ? 'Nova Senha Administrativa' : 'Senha Administrativa'}
            </label>
            <input
              id="admin-password"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder={
                precisaConfigurarSenha ? 'Mínimo de 6 caracteres' : 'Digite sua senha'
              }
              autoFocus
              required
              className="w-full border border-hairline bg-onyx px-3.5 py-3 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-silver focus:outline-none transition-colors"
            />
          </div>

          {precisaConfigurarSenha && (
            <div>
              <label
                htmlFor="admin-setup-key"
                className="block text-[10px] font-medium uppercase tracking-luxury text-ink-secondary mb-2"
              >
                Chave de Configuração
              </label>
              <input
                id="admin-setup-key"
                type="password"
                value={chaveSetup}
                onChange={(e) => setChaveSetup(e.target.value)}
                placeholder="Chave fornecida pela pessoa responsável"
                required
                className="w-full border border-hairline bg-onyx px-3.5 py-3 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-silver focus:outline-none transition-colors"
              />
            </div>
          )}

          {precisaConfigurarSenha && (
            <div>
              <label
                htmlFor="admin-password-confirm"
                className="block text-[10px] font-medium uppercase tracking-luxury text-ink-secondary mb-2"
              >
                Confirmar Senha
              </label>
              <input
                id="admin-password-confirm"
                type="password"
                value={confirmacao}
                onChange={(e) => setConfirmacao(e.target.value)}
                placeholder="Repita a senha escolhida"
                required
                className="w-full border border-hairline bg-onyx px-3.5 py-3 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-silver focus:outline-none transition-colors"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="mt-2 w-full bg-silver-light py-3.5 text-xs font-medium uppercase tracking-luxury text-onyx transition-all duration-300 ease-luxury hover:bg-ink-primary disabled:opacity-50"
          >
            {carregando
              ? 'Verificando...'
              : precisaConfigurarSenha
                ? 'Salvar Senha e Entrar'
                : 'Entrar no Painel'}
          </button>
        </form>

        <div className="mt-8 border-t border-hairline pt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={onVoltarVitrine}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-luxury text-ink-secondary transition-colors hover:text-ink-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Voltar à Vitrine</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-editorial text-ink-secondary/70">
            <Gem className="h-3 w-3 stroke-[1.5]" />
            <span>GabyPratas</span>
          </span>
        </div>
      </div>
    </div>
  );
}
