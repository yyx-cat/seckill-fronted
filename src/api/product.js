import { get, post } from '../utils/request'

export function getProductList(params) {
  return get('/product/list', params)
}

export function getProductDetail(id) {
  return get(`/product/${id}`)
}

export function searchProducts(params) {
  return get('/product/search', params)
}

export function getCategoryList() {
  return get('/category/list')
}

export function getProductListByCategory(categoryId, params) {
  return get(`/product/category/${categoryId}`, params)
}