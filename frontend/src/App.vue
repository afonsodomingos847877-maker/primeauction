<template>
  <Navbar />
  <main>
    <router-view v-slot="{ Component }">
      <Transition name="page-fade" mode="out-in">
        <component :is="Component" />
      </Transition>
    </router-view>
  </main>

  <ChatAssistant />

  <!-- Scroll to Top Button -->
  <Transition name="scroll-top">
    <button
      v-if="showScrollTop"
      id="scroll-top-btn"
      class="scroll-top-btn"
      @click="scrollToTop"
      aria-label="Voltar ao topo"
      title="Voltar ao topo"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="18 15 12 9 6 15"/>
      </svg>
    </button>
  </Transition>

  <footer class="app-footer">
    <div class="footer-app-download">
      <span class="footer-app-label">Baixe o nosso App</span>
      <div class="footer-app-badges">
        <a href="#" class="store-badge" aria-label="Download on the App Store">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.59.68-1.11 1.79-.97 2.84 1.04.08 2.09-.52 2.73-1.3z"/>
          </svg>
          <span class="store-badge-text">
            <small>Download on the</small>
            <strong>App Store</strong>
          </span>
        </a>

        <a href="#" class="store-badge" aria-label="Get it on Google Play">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path fill="#4285F4" d="M3.61 1.814L13.793 12 3.61 22.186a1.77 1.77 0 0 1-.61-1.344V3.158c0-.517.224-.994.61-1.344z"/>
            <path fill="#34A853" d="M17.256 8.537L13.793 12l3.463 3.463 3.914-2.226c.908-.516.908-1.958 0-2.474l-3.914-2.226z"/>
            <path fill="#FBBC05" d="M3.61 22.186L13.793 12l3.463 3.463-12.164 6.916c-.537.305-1.132.238-1.482-.193z"/>
            <path fill="#EA4335" d="M17.256 8.537L5.092 1.621c-.537-.305-1.132-.238-1.482.193L13.793 12l3.463-3.463z"/>
          </svg>
          <span class="store-badge-text">
            <small>GET IT ON</small>
            <strong>Google Play</strong>
          </span>
        </a>
      </div>
    </div>

    <nav class="footer-minimal-nav" aria-label="Rodapé">
      <span class="footer-copy">Prime Auction &copy; {{ new Date().getFullYear() }}</span>
      <router-link to="/auctions" class="footer-link">Leilões Activos</router-link>
      <router-link to="/calendario" class="footer-link">Calendário</router-link>
      <router-link to="/vender" class="footer-link">Vender Connosco</router-link>
      <router-link to="/contacto" class="footer-link">Contacto</router-link>
      <a href="tel:+258841234567" class="footer-link">+258 84 123 4567</a>
      <a href="mailto:info@primeauction.mz" class="footer-link">info@primeauction.mz</a>
      <a href="https://www.wehosthere.com/" target="_blank" rel="noopener noreferrer" class="footer-link">
        Wehosthere
      </a>
    </nav>
  </footer>

  <!-- Global Toast Notifications -->
  <Teleport to="body">
    <div class="toast-container">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toastStore.toasts"
          :key="toast.id"
          class="toast-item"
          :class="toast.type"
          @click="toastStore.remove(toast.id)"
        >
          <span class="toast-icon">
            <svg v-if="toast.type === 'success'" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
            <svg v-else-if="toast.type === 'error'" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <svg v-else-if="toast.type === 'warning'" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </span>
          <span class="toast-msg">{{ toast.message }}</span>
          <button class="toast-close" @click.stop="toastStore.remove(toast.id)">×</button>
          <div class="toast-progress"><div class="toast-progress-bar" :style="{ animationDuration: toast.duration + 'ms' }"></div></div>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import Navbar from './components/Navbar.vue';
import ChatAssistant from './components/ChatAssistant.vue';
import { useAuthStore } from './stores/authStore';
import { useToastStore } from './stores/toastStore';

const authStore = useAuthStore();
const toastStore = useToastStore();

const showScrollTop = ref(false);

const handleScroll = () => {
  showScrollTop.value = window.scrollY > 300;
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

onMounted(() => {
  if (authStore.token) {
    authStore.fetchUser();
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<style>
#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

main {
  flex-grow: 1;
}

/* Page transition */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}
.page-fade-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.app-footer {
  background-color: #ffffff;
  color: #5c5e62;
  padding: 2.25rem 1.5rem 2.25rem;
  border-top: none;
  font-size: 0.75rem;
  margin-top: auto;
}

.footer-app-download {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.75rem;
}

.footer-app-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #171a20;
  letter-spacing: -0.01em;
}

.dark .footer-app-label {
  color: #f3f4f6;
}

.footer-app-badges {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.store-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  background-color: #000000;
  color: #ffffff;
  border: 1px solid #2a2d36;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  min-width: 146px;
  text-decoration: none;
  transition: background-color 0.2s ease, transform 0.15s ease, border-color 0.2s ease;
}

.store-badge:hover {
  background-color: #171a20;
  border-color: #393c41;
  transform: translateY(-1px);
}

.store-badge-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
  text-align: left;
}

.store-badge-text small {
  font-size: 0.62rem;
  font-weight: 400;
  opacity: 0.85;
  letter-spacing: 0.02em;
}

.store-badge-text strong {
  font-size: 0.92rem;
  font-weight: 600;
  color: #ffffff;
  letter-spacing: -0.01em;
}

.dark .app-footer {
  background-color: #0d0f12;
  color: #9ca3af;
  border-top: none;
}

.footer-minimal-nav {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 0.5rem 1.15rem;
}

.footer-copy {
  color: #5c5e62;
  font-weight: 500;
  white-space: nowrap;
}

.dark .footer-copy {
  color: #9ca3af;
}

.footer-link {
  color: #5c5e62;
  text-decoration: none;
  font-weight: 500;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.footer-link:hover {
  color: #171a20;
  text-decoration: none;
}

.dark .footer-link {
  color: #9ca3af;
}

.dark .footer-link:hover {
  color: #ffffff;
}

@media (max-width: 600px) {
  .app-footer {
    padding: 1.75rem 1rem 2rem;
  }

  .footer-minimal-nav {
    gap: 0.55rem 0.9rem;
  }
}

/* ─── Scroll to Top Button (Minimal Tesla Style) ─── */
.scroll-top-btn {
  position: fixed;
  bottom: 5.5rem;
  right: 2rem;
  z-index: 998;
  width: 44px;
  height: 44px;
  border-radius: 4px;
  background: #ffffff;
  color: #171a20;
  border: 1px solid #e2e4e8;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(23, 26, 32, 0.08);
  transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.scroll-top-btn:hover {
  background: #f4f4f4;
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(23, 26, 32, 0.12);
}

.dark .scroll-top-btn {
  background: #22252b;
  color: #f3f4f6;
  border-color: #393c41;
}

.scroll-top-btn:active {
  transform: scale(0.95);
}

@media (max-width: 768px) {
  .scroll-top-btn {
    right: 1.25rem;
    bottom: 5.25rem;
    width: 42px;
    height: 42px;
  }
}

/* Transition animation */
.scroll-top-enter-active,
.scroll-top-leave-active {
  transition: opacity 0.3s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.scroll-top-enter-from,
.scroll-top-leave-to {
  opacity: 0;
  transform: translateY(16px) scale(0.85);
}
</style>
