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
  padding: 2rem 1.5rem 2.25rem;
  border-top: none;
  font-size: 0.75rem;
  margin-top: auto;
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
