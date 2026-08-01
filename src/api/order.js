import { get, post } from '../utils/request'

export function createOrder(data) {
  return post('/order/create', data)
}

export function getOrderList(params) {
  return get('/order/list', params)
}

export function getOrderDetail(orderSn) {
  return get(`/order/bySn/${orderSn}`)
}

export function cancelOrder(orderSn) {
  return post('/order/cancel', { orderSn })
}

export function confirmDelivery(orderSn) {
  return post('/order/confirm', { orderSn })
}

export function applyRefund(orderSn, reason) {
  return post('/order/refund', { orderSn, reason })
}
