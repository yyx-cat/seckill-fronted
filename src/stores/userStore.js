import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userId = ref(localStorage.getItem('userId') || '')
  const username = ref(localStorage.getItem('username') || '')
  const role = ref(localStorage.getItem('role') || '')

  const isLoggedIn = computed(() => !!token.value)

  function login(userInfo) {
    token.value = userInfo.token
    userId.value = userInfo.userId
    username.value = userInfo.username
    role.value = userInfo.role

    localStorage.setItem('token', userInfo.token)
    localStorage.setItem('userId', userInfo.userId)
    localStorage.setItem('username', userInfo.username)
    localStorage.setItem('role', userInfo.role)
  }

  function logout() {
    token.value = ''
    userId.value = ''
    username.value = ''
    role.value = ''

    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('username')
    localStorage.removeItem('role')
  }

  function restoreSession() {
    token.value = localStorage.getItem('token') || ''
    userId.value = localStorage.getItem('userId') || ''
    username.value = localStorage.getItem('username') || ''
    role.value = localStorage.getItem('role') || ''
  }

  return {
    token,
    userId,
    username,
    role,
    isLoggedIn,
    login,
    logout,
    restoreSession
  }
})
