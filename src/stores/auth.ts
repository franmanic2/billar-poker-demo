import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { apiService } from '../services/api.service';

// Autenticación local de la demo (sin servidor). Credenciales públicas: demo / demo123.
export const DEMO_USERNAME = 'demo';
export const DEMO_PASSWORD = 'demo123';
const SESSION_KEY = 'carambola-demo:session';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<any>(null);
  const router = useRouter();
  const loadingSession = ref(true);

  const isAuthenticated = computed(() => !!user.value);

  // Restaura la sesión guardada en el navegador
  const initPromise = (async () => {
    const userId = localStorage.getItem(SESSION_KEY);
    if (userId) {
      try {
        user.value = await apiService.getOne('users', userId);
      } catch {
        localStorage.removeItem(SESSION_KEY);
      }
    }
    loadingSession.value = false;
  })();

  async function login(username: string, password: string) {
    if (username.trim().toLowerCase() !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
      throw new Error(`Credenciales incorrectas. Usa ${DEMO_USERNAME} / ${DEMO_PASSWORD}`);
    }
    let userData: any;
    try {
      userData = await apiService.getOne('users', DEMO_USERNAME);
    } catch {
      userData = await apiService.create('users', { id: DEMO_USERNAME, username: DEMO_USERNAME, name: 'Usuario Demo', role: 'admin' });
    }
    localStorage.setItem(SESSION_KEY, userData.id);
    user.value = userData;
    return true;
  }

  async function logout() {
    localStorage.removeItem(SESSION_KEY);
    user.value = null;
    router.push('/login');
  }

  return {
    user,
    isAuthenticated,
    loadingSession,
    initPromise,
    login,
    logout,
  };
});
