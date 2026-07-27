import { get, post, put, del } from '../utils/request'

export function getProductList(params) {
  return get('/product/list', params)
}

export function createProduct(data) {
  return post('/product/create', data)
}

export function updateProduct(data) {
  return put('/product/update', data)
}

export function deleteProduct(id) {
  return del('/product/delete', { id })
}

export function updateProductStatus(data) {
  return post('/product/updateStatus', data)
}

export function getOrderList(params) {
  return get('/order/list', params)
}

export function shipOrder(data) {
  return post('/delivery/ship', data)
}

export function getOrderDetail(orderSn) {
  return get(`/order/${orderSn}`)
}
