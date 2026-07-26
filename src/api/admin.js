import { get, post, put, del } from '../utils/request'

export function getProductList(params) {
  return get('/admin/product/list', params)
}

export function createProduct(data) {
  return post('/admin/product/create', data)
}

export function updateProduct(data) {
  return put('/admin/product/update', data)
}

export function deleteProduct(id) {
  return del('/admin/product/delete', { id })
}

export function updateProductStatus(data) {
  return post('/admin/product/updateStatus', data)
}

export function getOrderList(params) {
  return get('/admin/order/list', params)
}

export function shipOrder(data) {
  return post('/admin/delivery/ship', data)
}

export function getOrderDetail(orderSn) {
  return get(`/admin/order/${orderSn}`)
}
