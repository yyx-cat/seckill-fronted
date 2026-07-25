import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const cartItems = ref([])

  const totalCount = computed(() => {
    return cartItems.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const selectedItems = ref([])

  function setCartItems(items) {
    cartItems.value = items
  }

  function addItem(item) {
    const existing = cartItems.value.find(i => i.productId === item.productId)
    if (existing) {
      existing.quantity += item.quantity
    } else {
      cartItems.value.push(item)
    }
  }

  function removeItem(productId) {
    const index = cartItems.value.findIndex(i => i.productId === productId)
    if (index > -1) {
      cartItems.value.splice(index, 1)
    }
  }

  function updateQuantity(productId, quantity) {
    const item = cartItems.value.find(i => i.productId === productId)
    if (item) {
      item.quantity = quantity
    }
  }

  function toggleSelect(productId) {
    const index = selectedItems.value.indexOf(productId)
    if (index > -1) {
      selectedItems.value.splice(index, 1)
    } else {
      selectedItems.value.push(productId)
    }
  }

  function toggleSelectAll() {
    if (selectedItems.value.length === cartItems.value.length) {
      selectedItems.value = []
    } else {
      selectedItems.value = cartItems.value.map(item => item.productId)
    }
  }

  function getSelectedTotal() {
    return cartItems.value
      .filter(item => selectedItems.value.includes(item.productId))
      .reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  function getSelectedCount() {
    return cartItems.value
      .filter(item => selectedItems.value.includes(item.productId))
      .reduce((sum, item) => sum + item.quantity, 0)
  }

  function clearSelected() {
    cartItems.value = cartItems.value.filter(
      item => !selectedItems.value.includes(item.productId)
    )
    selectedItems.value = []
  }

  return {
    cartItems,
    totalCount,
    selectedItems,
    setCartItems,
    addItem,
    removeItem,
    updateQuantity,
    toggleSelect,
    toggleSelectAll,
    getSelectedTotal,
    getSelectedCount,
    clearSelected
  }
})
