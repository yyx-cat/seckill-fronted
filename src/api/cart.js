import { get, post, del } from '../utils/request'

export function getCartList() {
  return get('/cart/list')
}

export function addToCart(params) {
  return post('/cart/add', null, { params })
}

export function updateCart(data) {
  return post('/cart/update', data)
}

export function removeFromCart(data) {
  return del('/cart/remove', data)
}

export function clearCart() {
  return post('/cart/clear')
}
