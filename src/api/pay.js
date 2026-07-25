import { get, post } from '../utils/request'

export function getOrderInfo(orderSn) {
  return get(`/order/${orderSn}`)
}

export function mockPay(orderSn) {
  return post('/pay/mock', { orderSn })
}

export function alipay(orderSn) {
  return get('/pay/alipay', { orderSn }, { responseType: 'text' })
}
