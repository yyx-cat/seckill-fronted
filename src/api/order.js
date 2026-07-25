import { get, post } from '../utils/request'

export function createOrder(data) {
  return post('/order/create', data)
}

export function getOrderList(params) {
  return get('/order/list', params)
}

export function getOrderDetail(orderSn) {
  return get(`/order/${orderSn}`)
}

export function confirmDelivery(orderSn) {
  return post('/delivery/confirm', { orderSn })
}
