import { get, post } from '../utils/request'

// 获取秒杀活动列表（包含未开始、进行中、已结束）
export function getSeckillProducts() {
  return get('/seckill/products')
}

// 获取秒杀商品详情
export function getSeckillDetail(productId) {
  return get(`/seckill/detail/${productId}`)
}

// 获取秒杀动态地址（防刷机制）
export function getSeckillUrl(productId) {
  return get(`/seckill/url/${productId}`)
}

// 发起秒杀下单
export function createSeckillOrder(data) {
  return post('/seckill/order', data)
}

// 查询秒杀订单状态（排队轮询）
export function querySeckillOrder(orderSn) {
  return get('/seckill/order/status', { orderSn })
}

// 获取秒杀实时库存
export function getSeckillStock(productId) {
  return get(`/seckill/stock/${productId}`)
}

// 获取当前秒杀活动信息
export function getCurrentSeckill() {
  return get('/seckill/current')
}