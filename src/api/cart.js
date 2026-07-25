import { get, post, del } from '../utils/request'

export function getCartList() {
  return get('/cart/list')
}

export function addToCart(data) {
  return post('/cart/add', data)
}

export function removeFromCart(data) {
  return del('/cart/remove', data)
}
