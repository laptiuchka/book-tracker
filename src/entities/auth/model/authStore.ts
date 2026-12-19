import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { LoginPayload, User } from './types'

export const useAuthStore = defineStore(
  'auth',
  () => {
    const user = ref<User | null>(null)

    const isAuthenticated = computed(() => Boolean(user.value))

    async function login(payload: LoginPayload): Promise<User> {
      await new Promise((resolve) => setTimeout(resolve, 600))

      const normalizedEmail = payload.email.trim().toLowerCase()
      const nameFromEmail = normalizedEmail.split('@')[0] || 'Reader'
      const loggedInUser: User = {
        id: normalizedEmail,
        email: normalizedEmail,
        name: nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1),
      }

      user.value = loggedInUser
      return loggedInUser
    }

    function logout() {
      user.value = null
    }

    return {
      user,
      isAuthenticated,
      login,
      logout,
    }
  },
  {
    persist: true,
  },
)