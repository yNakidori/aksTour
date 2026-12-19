import React, { useEffect, useRef, useState } from "react";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../firebase/firbase";
import { useNavigate } from "react-router-dom";
import swiss from "../assets/images/swiss.jpg";
import Navbar from "../assets/navbar";
import Footer from "../assets/footer";

const iconPaths = {
  mail: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 2 10 6 10-6",
  lock: "M7 11V7a5 5 0 0 1 10 0v4M5 11h14a2 2 0 0 1 2 2v7H3v-7a2 2 0 0 1 2-2Zm7 4v2",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  eyeOff:
    "m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M5.1 6.9A14 14 0 0 0 2 12s3.5 7 10 7a11 11 0 0 0 3-.4M9.8 5.3A11 11 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-2.8 3.8",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  close: "m6 6 12 12M18 6 6 18",
  check: "m5 12 4 4L19 6",
  alert:
    "M12 9v4m0 4h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

const focusClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#926E2F]";

const inputClass =
  "block min-h-[54px] w-full rounded-none border border-[#DCD4C8] bg-[#FAF8F4] py-3 pl-12 pr-4 text-sm text-[#0E2C45] placeholder:text-[#73828C] outline-none transition-colors hover:border-[#B78E46]/60 focus:border-[#926E2F] focus:ring-2 focus:ring-[#B78E46]/20 disabled:cursor-not-allowed disabled:opacity-60";

const primaryClass =
  "inline-flex min-h-[52px] items-center justify-center gap-3 rounded-none border border-[#0E2C45] bg-[#0E2C45] px-5 py-3 text-sm font-semibold text-[#FAF8F4] transition-colors hover:border-[#234761] hover:bg-[#234761] disabled:cursor-wait disabled:opacity-60 " +
  focusClass;

function Spinner() {
  return (
    <span
      className="h-4 w-4 shrink-0 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin"
      aria-hidden="true"
    />
  );
}

function Feedback({ error, children }) {
  return (
    <div
      role={error ? "alert" : "status"}
      className={`flex items-start gap-3 border px-4 py-3 text-sm leading-relaxed ${
        error
          ? "border-[#A33B35]/25 bg-[#FFF7F4] text-[#913C35]"
          : "border-[#7C9E87]/40 bg-[#F4FAF5] text-[#346049]"
      }`}
    >
      <Icon
        name={error ? "alert" : "check"}
        className="mt-0.5 h-4 w-4 shrink-0"
      />
      <span>{children}</span>
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState(null);
  const [isResetLoading, setIsResetLoading] = useState(false);
  const resetDialogRef = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Acesso administrativo | AKS Vistos e Viagens";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    const dialog = resetDialogRef.current;
    if (!dialog) return;

    if (showResetModal && !dialog.open) {
      dialog.showModal();
    } else if (!showResetModal && dialog.open) {
      dialog.close();
    }
  }, [showResetModal]);

  async function handleLogin(event) {
    event.preventDefault();
    if (isLoading) return;
    setError(null);
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      navigate("/admin");
    } catch {
      setError("E-mail ou senha incorretos. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  function openResetModal() {
    setResetEmail(email.trim());
    setResetMessage(null);
    setShowResetModal(true);
  }

  function closeResetModal() {
    if (isResetLoading) return;
    setShowResetModal(false);
    setResetMessage(null);
  }

  async function handleResetPassword(event) {
    event.preventDefault();
    if (isResetLoading) return;
    setIsResetLoading(true);
    setResetMessage(null);

    try {
      await sendPasswordResetEmail(auth, resetEmail.trim());
      setResetMessage({
        error: false,
        text: "Se houver uma conta associada a este e-mail, você receberá as instruções para redefinir a senha.",
      });
    } catch (error) {
      // Não revele se um endereço específico está cadastrado.
      if (error?.code === "auth/user-not-found") {
        setResetMessage({
          error: false,
          text: "Se houver uma conta associada a este e-mail, você receberá as instruções para redefinir a senha.",
        });
      } else {
        setResetMessage({
          error: true,
          text: "Não foi possível enviar a solicitação. Verifique o endereço e tente novamente.",
        });
      }
    } finally {
      setIsResetLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#0E2C45]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-5 pb-12 pt-[112px] sm:px-8 sm:pb-16 min-[900px]:pt-[132px]">
        <div className="grid w-full max-w-[1120px] overflow-hidden border border-[#B78E46]/30 bg-white shadow-[0_18px_50px_rgba(14,44,69,0.06)] lg:min-h-[570px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.03fr)]">
          <section className="flex min-w-0 flex-col justify-center p-7 sm:p-12 lg:px-14 lg:py-12">
            <div className="mx-auto w-full max-w-[400px]">
              <div className="mb-9">
                <div className="mb-5 flex items-center gap-3">
                  <span
                    className="h-px w-8 shrink-0 bg-[#B78E46]"
                    aria-hidden="true"
                  />
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#926E2F]">
                    AKS Vistos e Viagens
                  </p>
                </div>
                <h1 className="font-serif text-[34px] font-normal leading-[1.12] tracking-tight text-[#0E2C45] sm:text-[42px]">
                  Bem-vindo de volta.
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#526473]">
                  Entre na sua conta para acessar o painel administrativo.
                </p>
              </div>

              <form onSubmit={handleLogin} className="grid gap-5">
                <div>
                  <label
                    htmlFor="aks-login-email"
                    className="mb-2 block text-sm font-semibold text-[#0E2C45]"
                  >
                    E-mail
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#926E2F]">
                      <Icon name="mail" className="h-[19px] w-[19px]" />
                    </span>
                    <input
                      id="aks-login-email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="Seu e-mail"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setError(null);
                      }}
                      className={inputClass}
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="aks-login-password"
                    className="mb-2 block text-sm font-semibold text-[#0E2C45]"
                  >
                    Senha
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#926E2F]">
                      <Icon name="lock" className="h-[19px] w-[19px]" />
                    </span>
                    <input
                      id="aks-login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Sua senha"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        setError(null);
                      }}
                      className={`${inputClass} !pr-14`}
                      disabled={isLoading}
                      required
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword ? "Ocultar senha" : "Mostrar senha"
                      }
                      aria-controls="aks-login-password"
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((previous) => !previous)}
                      className={`absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#526473] transition-colors hover:text-[#926E2F] ${focusClass}`}
                    >
                      <Icon name={showPassword ? "eyeOff" : "eye"} />
                    </button>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={openResetModal}
                      className={`text-xs font-semibold text-[#76591F] underline decoration-[#B78E46]/50 underline-offset-4 transition-colors hover:text-[#0E2C45] disabled:opacity-60 ${focusClass}`}
                    >
                      Esqueceu sua senha?
                    </button>
                  </div>
                </div>

                {error && <Feedback error>{error}</Feedback>}

                <button
                  type="submit"
                  className={`${primaryClass} mt-1 w-full`}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Spinner /> Entrando...
                    </>
                  ) : (
                    <>
                      Acessar painel{" "}
                      <Icon name="arrow" className="h-[18px] w-[18px]" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </section>

          <aside className="relative hidden min-h-full overflow-hidden bg-[#0E2C45] lg:block">
            <img
              src={swiss}
              alt=""
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0E2C45]/95 via-[#0E2C45]/15 to-[#0E2C45]/10"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-9 text-[#FAF8F4] xl:p-12">
              <span
                className="mb-4 block h-px w-12 bg-[#D4B477]"
                aria-hidden="true"
              />
              <p className="font-serif text-3xl font-normal leading-tight xl:text-4xl">
                AKS Vistos e Viagens
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#F2EEE7]">
                Gerencie seus serviços, destinos e publicações em um só lugar.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <dialog
        ref={resetDialogRef}
        aria-labelledby="aks-reset-title"
        aria-describedby="aks-reset-description"
        onCancel={(event) => {
          event.preventDefault();
          closeResetModal();
        }}
        onClose={() => setShowResetModal(false)}
        className="fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-[460px] overflow-y-auto rounded-none border border-[#B78E46]/40 bg-[#FAF8F4] p-0 text-[#0E2C45] shadow-2xl backdrop:bg-[#0E2C45]/65 backdrop:backdrop-blur-sm"
      >
        <section className="p-6 sm:p-9">
          <div className="mb-6 flex items-start justify-between gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#B78E46]/40 bg-[#F2EEE7] text-[#926E2F]">
              <Icon name="mail" />
            </span>
            <button
              type="button"
              aria-label="Fechar recuperação de senha"
              disabled={isResetLoading}
              onClick={closeResetModal}
              className={`flex h-10 w-10 shrink-0 items-center justify-center text-[#526473] hover:bg-[#F2EEE7] disabled:opacity-50 ${focusClass}`}
            >
              <Icon name="close" />
            </button>
          </div>

          <h2
            id="aks-reset-title"
            className="font-serif text-3xl font-normal leading-tight"
          >
            Redefinir senha
          </h2>
          <p
            id="aks-reset-description"
            className="mb-6 mt-3 text-sm leading-relaxed text-[#526473]"
          >
            Informe o e-mail da sua conta para receber as instruções de
            recuperação.
          </p>

          <form onSubmit={handleResetPassword} className="grid gap-4">
            <div>
              <label
                htmlFor="aks-reset-email"
                className="mb-2 block text-sm font-semibold"
              >
                E-mail
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#926E2F]">
                  <Icon name="mail" className="h-[19px] w-[19px]" />
                </span>
                <input
                  id="aks-reset-email"
                  type="email"
                  name="resetEmail"
                  autoComplete="email"
                  autoCapitalize="none"
                  placeholder="Seu e-mail"
                  value={resetEmail}
                  onChange={(event) => {
                    setResetEmail(event.target.value);
                    setResetMessage(null);
                  }}
                  className={`${inputClass} !bg-white`}
                  disabled={isResetLoading}
                  required
                  autoFocus
                />
              </div>
            </div>

            {resetMessage && (
              <Feedback error={resetMessage.error}>
                {resetMessage.text}
              </Feedback>
            )}

            <div className="mt-2 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={isResetLoading}
                onClick={closeResetModal}
                className={`min-h-[52px] flex-1 border border-[#DCD4C8] bg-white px-4 text-sm font-semibold text-[#0E2C45] transition-colors hover:bg-[#F2EEE7] disabled:opacity-50 ${focusClass}`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isResetLoading}
                className={`${primaryClass} flex-1`}
              >
                {isResetLoading ? (
                  <>
                    <Spinner /> Enviando...
                  </>
                ) : (
                  "Enviar link"
                )}
              </button>
            </div>
          </form>
        </section>
      </dialog>

      <Footer />
    </div>
  );
}
