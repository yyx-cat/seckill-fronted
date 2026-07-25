import { get, post } from '../utils/request'

export function getProductList(params) {
  return get('/product/list', params)
}

export function getProductDetail(id) {
  return get(`/product/${id}`)
}
