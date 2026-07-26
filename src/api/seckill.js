import { get, post } from '../utils/request'

export function getSeckillProducts() {
  return get('/seckill/products')
}

export function createSeckillOrder(data) {
  return post('/seckill/order', data)
}
