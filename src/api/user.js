import { post } from '../utils/request'

export function login(data) {
  return post('/user/login', data)
}

export function register(data) {
  return post('/user/register', data)
}

export function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('userId')
  localStorage.removeItem('username')
  localStorage.removeItem('role')
}
