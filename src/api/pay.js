import { get, post } from '../utils/request'

export function getOrderInfo(orderSn) {
  return get(`/order/bySn/${orderSn}`)
}

// 模拟支付
export function mockPay(orderSn, payAmount) {
  return post('/pay/mock', null, { 
    params: { 
      orderSn, 
      payAmount 
    } 
  })
}

// 支付宝支付
export function alipay(orderSn) {
  return post('/pay/alipay', null, { params: { orderSn } })
}
