import { get, post, put, del } from '../utils/request'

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

// 用户信息
export function getUserInfo() {
  return get('/user/info')
}

export function updateUserInfo(data) {
  return put('/user/update', data)
}

export function changePassword(data) {
  return post('/user/password', data)
}

// 收货地址
export function getAddressList() {
  return get('/address/list')
}

export function addAddress(data) {
  return post('/address/create', data)
}

export function updateAddress(data) {
  return put('/address/update', data)
}

export function deleteAddress(id) {
  return del('/address/delete', { id })
}

export function setDefaultAddress(id) {
  return post('/address/default', { id })
}
