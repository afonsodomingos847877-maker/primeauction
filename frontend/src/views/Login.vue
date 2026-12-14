<template>
  <div class="auth-container">
    <div class="auth-tesla-shell">
      <!-- Left: Form (Tesla "Dados do condutor" style) -->
      <div class="auth-form-side">
        <div class="auth-form-wrap animate-fade-in">
          <h1 class="auth-title">Entrar</h1>
          <p class="auth-subtitle">Não tem conta? <router-link to="/register">Registe-se gratuitamente</router-link></p>

          <form @submit.prevent="handleLogin" class="auth-form">
            <div class="form-group">
              <label class="form-label" for="email">Endereço de e-mail</label>
              <input
                type="email"
                id="email"
                v-model="email"
                class="form-input"
                placeholder="o-seu@email.com"
                autocomplete="email"
                required
              />
            </div>

            <div class="form-group">
              <div class="label-row">
                <label class="form-label" for="password">Senha</label>
                <router-link to="/forgot-password" class="forgot-link">Esqueceu a senha?</router-link>
              </div>
              <div class="input-wrapper">
                <input
                  :type="showPass ? 'text' : 'password'"
                  id="password"
                  v-model="password"
                  class="form-input"
                  placeholder="••••••••"
                  autocomplete="current-password"
                  required
                />
                <button type="button" class="toggle-pass" @click="showPass = !showPass" tabindex="-1" :aria-label="showPass ? 'Ocultar senha' : 'Mostrar senha'">
                  <EyeOff v-if="showPass" :size="18" />
                  <Eye v-else :size="18" />
                </button>
              </div>
            </div>

            <p class="legal-note">
              Ao iniciar sessão, aceita os termos e condições da Prime Auction.
            </p>

            <button type="submit" class="btn btn-primary submit-btn" :disabled="authStore.loading">
              <span v-if="authStore.loading" class="btn-spinner"></span>
              {{ authStore.loading ? 'A entrar...' : 'Entrar' }}
            </button>

            <div class="divider">
              <span>ou continue com</span>
            </div>

            <button type="button" @click="handleGoogleLogin" class="btn btn-google">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continuar com Google
            </button>
          </form>
        </div>
      </div>

      <!-- Right: Clean automotive showcase with interactive color switcher -->
      <div class="auth-visual">
        <div class="auth-visual-frame">
          <div class="auth-car-stage">
            <img
              v-if="hasCustomAdminImage"
              :src="authShowcaseImage"
              alt="Prime Auction - Veículos Verificados"
              class="auth-car-img auth-car-layer active"
              loading="eager"
              fetchpriority="high"
              decoding="async"
            />
            <template v-else>
              <img
                v-for="option in carColors"
                :key="option.id"
                :src="option.src"
                :alt="`Lexus ${option.label}`"
                class="auth-car-img auth-car-layer"
                :class="{ active: selectedCarColor === option.id }"
                :loading="option.id === 'white' ? 'eager' : 'lazy'"
                :fetchpriority="option.id === 'white' ? 'high' : 'low'"
                decoding="async"
              />
            </template>
            <div v-if="!hasCustomAdminImage" class="car-color-picker" role="group" aria-label="Escolher cor do veículo">
              <button
                v-for="option in carColors"
                :key="option.id"
                type="button"
                class="color-swatch"
                :class="{ active: selectedCarColor === option.id }"
                :style="{ backgroundColor: option.hex }"
                :title="option.label"
                :aria-label="`Cor ${option.label}`"
                @click="selectCarColor(option.id)"
              ></button>
            </div>
          </div>
          <div class="auth-visual-caption">
            <h2>Bem-vindo de volta.</h2>
            <p>Aceda à sua conta e continue a explorar os melhores leilões de Moçambique.</p>
            <div class="visual-badges">
              <span class="v-badge"><Zap :size="14" /> Lances em tempo real</span>
              <span class="v-badge"><ShieldCheck :size="14" /> 100% seguro</span>
              <span class="v-badge"><ArrowDownToLine :size="14" /> Leilões exclusivos</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { API_URL } from '../services/api';
import { ref, onMounted, onUnmounted } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../stores/authStore';
import { useRouter } from 'vue-router';
import { useToastStore } from '../stores/toastStore';
import { getDetailImageUrl } from '../utils/imageOptimizer';
import { Zap, ShieldCheck, ArrowDownToLine, Eye, EyeOff } from '@lucide/vue';

const carColors = [
  { id: 'white', label: 'Branco', hex: '#ffffff', src: '/auth-lexus.jpg' },
  { id: 'black', label: 'Preto', hex: '#171a20', src: '/auth-lexus-black.jpg' },
  { id: 'red', label: 'Vermelho', hex: '#cc1f26', src: '/auth-lexus-red.jpg' },
  { id: 'yellow', label: 'Amarelo', hex: '#f5c400', src: '/auth-lexus-yellow.jpg' }
];

const getSavedColor = () => {
  try {
    const saved = localStorage.getItem('prime_auth_car_color');
    return carColors.some(c => c.id === saved) ? saved : 'white';
  } catch {
    return 'white';
  }
};

const selectedCarColor = ref(getSavedColor());
const getCachedAuthImage = () => {
  try {
    return localStorage.getItem('prime_auth_image_url') || '';
  } catch {
    return '';
  }
};
const customAdminImage = ref(getCachedAuthImage());
const hasCustomAdminImage = ref(Boolean(customAdminImage.value));

const authShowcaseImage = ref(
  hasCustomAdminImage.value
    ? getDetailImageUrl(customAdminImage.value)
    : carColors.find(c => c.id === selectedCarColor.value)?.src || '/auth-lexus.jpg'
);

let colorCycleInterval = null;
let colorResumeTimeout = null;

const selectCarColor = (colorId, isManual = true) => {
  selectedCarColor.value = colorId;
  const chosen = carColors.find(c => c.id === colorId);
  if (chosen) {
    authShowcaseImage.value = chosen.src;
    if (isManual) {
      try { localStorage.setItem('prime_auth_car_color', colorId); } catch {}
      pauseAutoCycleTemporarily();
    }
  }
};

const startAutoCycle = () => {
  if (colorCycleInterval) clearInterval(colorCycleInterval);
  colorCycleInterval = setInterval(() => {
    if (hasCustomAdminImage.value) return;
    const currentIndex = carColors.findIndex(c => c.id === selectedCarColor.value);
    const nextIndex = (currentIndex + 1) % carColors.length;
    selectCarColor(carColors[nextIndex].id, false);
  }, 4000);
};

const pauseAutoCycleTemporarily = () => {
  if (colorCycleInterval) clearInterval(colorCycleInterval);
  if (colorResumeTimeout) clearTimeout(colorResumeTimeout);
  colorResumeTimeout = setTimeout(() => {
    startAutoCycle();
  }, 8000);
};

const fetchAuthShowcaseImage = async () => {
  try {
    const res = await axios.get(`${API_URL}/api/settings/homepage`);
    const url = res.data?.data?.authImageUrl;
    if (url) {
      customAdminImage.value = url;
      hasCustomAdminImage.value = true;
      authShowcaseImage.value = getDetailImageUrl(url);
      try { localStorage.setItem('prime_auth_image_url', url); } catch {}
    } else {
      hasCustomAdminImage.value = false;
      try { localStorage.removeItem('prime_auth_image_url'); } catch {}
    }
  } catch {
    // keep cached or selected Lexus color
  }
};

const email = ref('');
const password = ref('');
const showPass = ref(false);
const authStore = useAuthStore();
const router = useRouter();
const toastStore = useToastStore();

const handleLogin = async () => {
  await authStore.login(email.value, password.value);
  if (authStore.isAuthenticated) {
    toastStore.success(`Bem-vindo, ${authStore.user?.name}!`);
    router.push(authStore.isAdmin ? '/admin' : '/');
  } else if (authStore.error) {
    toastStore.error(authStore.error);
  }
};

const handleGoogleLogin = () => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || API_URL;
  window.location.href = `${backendUrl}/api/auth/google`;
};

// Verificar token na URL após callback do Google
onMounted(() => {
  fetchAuthShowcaseImage();
  carColors.forEach((c) => {
    const img = new Image();
    img.src = c.src;
  });
  startAutoCycle();
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  
  if (token) {
    localStorage.setItem('token', token);
    authStore.fetchUser();
    toastStore.success(`Bem-vindo, ${authStore.user?.name}!`);
    router.push(authStore.isAdmin ? '/admin' : '/');
    
    // Limpar token da URL
    window.history.replaceState({}, document.title, window.location.pathname);
  }
});

onUnmounted(() => {
  if (colorCycleInterval) clearInterval(colorCycleInterval);
  if (colorResumeTimeout) clearTimeout(colorResumeTimeout);
});
</script>

<style scoped>
/* ── Container (Tesla "Dados do condutor" layout) ── */
.auth-container {
  min-height: 100svh;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--navbar-height, 56px) + 2.5rem) 2rem 3.5rem;
}

.dark .auth-container {
  background-color: #0d0f12;
}

.auth-tesla-shell {
  display: grid;
  grid-template-columns: minmax(0, 440px) minmax(0, 1fr);
  gap: 4.5rem;
  align-items: center;
  width: 100%;
  max-width: 1120px;
}

/* ── Left Form Panel ── */
.auth-form-side {
  width: 100%;
}

.auth-form-wrap {
  width: 100%;
}

.auth-title {
  font-size: clamp(1.85rem, 3vw, 2.25rem);
  font-weight: 600;
  letter-spacing: -0.025em;
  color: #171a20;
  margin-bottom: 0.45rem;
}

.dark .auth-title {
  color: #f3f4f6;
}

.auth-subtitle {
  font-size: 0.875rem;
  color: #5c5e62;
  margin-bottom: 2rem;
}

.auth-subtitle a {
  color: #171a20;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.dark .auth-subtitle a {
  color: #60a5fa;
}

.auth-subtitle a:hover {
  color: #3e6ae1;
}

.form-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #5c5e62;
  margin-bottom: 0.45rem;
}

.form-input {
  width: 100%;
  padding: 0.78rem 1rem;
  border: 1px solid transparent;
  border-radius: 4px;
  background-color: #f4f4f4;
  color: #171a20;
  font-size: 0.9375rem;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.form-input:hover {
  background-color: #ececec;
}

.form-input:focus {
  outline: none;
  border-color: #393c41;
  background-color: #f4f4f4;
  box-shadow: none;
}

.input-wrapper {
  position: relative;
}

.input-wrapper .form-input {
  padding-right: 2.75rem;
}

.toggle-pass {
  position: absolute;
  right: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: #5c5e62;
  display: flex;
  align-items: center;
  padding: 0;
  transition: color 0.2s;
}

.toggle-pass:hover {
  color: #171a20;
}

.label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.forgot-link {
  font-size: 0.78rem;
  color: #393c41;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 2px;
  margin-bottom: 0.45rem;
}

.forgot-link:hover {
  color: #3e6ae1;
}

.legal-note {
  font-size: 0.75rem;
  color: #5c5e62;
  line-height: 1.5;
  margin: 0.5rem 0 1.25rem;
}

.submit-btn {
  width: 100%;
  padding: 0.82rem 1.5rem;
  font-size: 0.9rem;
  font-weight: 500;
  background-color: #3e6ae1;
  color: #ffffff;
  border-radius: 4px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: background-color 0.2s ease;
}

.submit-btn:hover:not(:disabled) {
  background-color: #3457b1;
}

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.35);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

@keyframes spin { to { transform: rotate(360deg); } }

.divider {
  display: flex;
  align-items: center;
  margin: 1.25rem 0;
  color: #5c5e62;
  font-size: 0.8rem;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e2e4e8;
}

.divider span {
  padding: 0 0.85rem;
}

.btn-google {
  width: 100%;
  padding: 0.78rem 1.25rem;
  background: #f4f4f4;
  border: 1px solid #e2e4e8;
  border-radius: 4px;
  color: #171a20;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
  font-size: 0.875rem;
}

.btn-google:hover {
  background: #eaeaea;
  border-color: #cfd2d8;
}

.dark .btn-google {
  background: #161b22;
  border-color: #30363d;
  color: #f3f4f6;
}

/* ── Right Clean Visual Panel ── */
.auth-visual {
  width: 100%;
}

.auth-visual-frame {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f4f4f4;
}

.auth-car-stage {
  position: relative;
  width: 100%;
  height: 440px;
  overflow: hidden;
  background-color: #d8d9db;
}

.auth-car-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.auth-car-layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity;
  pointer-events: none;
}

.auth-car-layer.active {
  opacity: 1;
}

.car-color-picker {
  position: absolute;
  bottom: 14px;
  right: 14px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(23, 26, 32, 0.08);
  border-radius: 999px;
  box-shadow: 0 4px 12px rgba(23, 26, 32, 0.12);
}

.color-swatch {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1.5px solid rgba(23, 26, 32, 0.22);
  cursor: pointer;
  padding: 0;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.color-swatch:hover {
  transform: scale(1.12);
}

.color-swatch.active {
  box-shadow: 0 0 0 2px #ffffff, 0 0 0 3.5px #171a20;
  transform: scale(1.08);
}

.auth-visual-caption {
  padding: 1.5rem 1.75rem;
  background: #f4f4f4;
  border-top: 1px solid #e2e4e8;
}

.dark .auth-visual-caption {
  background: #161b22;
  border-top-color: #30363d;
}

.auth-visual-caption h2 {
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #171a20;
  margin-bottom: 0.35rem;
}

.auth-visual-caption p {
  font-size: 0.875rem;
  color: #5c5e62;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.visual-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.v-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: #ffffff;
  border: 1px solid #e2e4e8;
  color: #171a20;
  padding: 0.35rem 0.7rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
}

.dark .v-badge {
  background: #0d0f12;
  border-color: #30363d;
  color: #e5e7eb;
}

/* ── Mobile ── */
@media (max-width: 900px) {
  .auth-tesla-shell {
    grid-template-columns: 1fr;
    gap: 2.5rem;
    max-width: 460px;
  }

  .auth-visual {
    display: none;
  }

  .auth-container {
    align-items: flex-start;
    padding: calc(var(--navbar-height, 56px) + 2rem) 1.25rem 3rem;
  }
}
</style>
