<template>
  <div class="cart-page">
    <NavBar />
    <el-main>
      <div class="cart-container">
        <div class="cart-header">
          <h2>我的购物车</h2>
        </div>
        <el-table :data="cartStore.cartItems" v-if="cartStore.cartItems.length > 0">
          <el-table-column type="selection" width="55">
            <template #default="scope">
              <el-checkbox
                v-model="scope.row.selected"
                @change="cartStore.toggleSelect(scope.row.productId)"
              />
            </template>
          </el-table-column>
          <el-table-column prop="name" label="商品名称" min-width="200" />
          <el-table-column label="商品图片" width="120">
            <template #default="scope">
              <img :src="scope.row.image" :alt="scope.row.name" class="cart-image" />
            </template>
          </el-table-column>
          <el-table-column prop="price" label="单价" width="100">
            <template #default="scope">
              ¥{{ scope.row.price }}
            </template>
          </el-table-column>
          <el-table-column label="数量" width="150">
            <template #default="scope">
              <el-input-number
                v-model="scope.row.quantity"
                :min="1"
                @change="handleQuantityChange(scope.row.productId, scope.row.quantity)"
              />
            </template>
          </el-table-column>
          <el-table-column label="小计" width="100">
            <template #default="scope">
              ¥{{ scope.row.price * scope.row.quantity }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="scope">
              <el-button type="primary" link @click="handleRemove(scope.row.productId)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-empty v-else description="购物车为空" />
        <div class="cart-footer" v-if="cartStore.cartItems.length > 0">
          <div class="footer-left">
            <el-checkbox
              :checked="cartStore.selectedItems.length === cartStore.cartItems.length"
              @change="cartStore.toggleSelectAll"
            >全选</el-checkbox>
            <el-button type="primary" link @click="handleBatchRemove">删除选中</el-button>
          </div>
          <div class="footer-right">
            <span>已选商品：{{ cartStore.getSelectedCount() }} 件</span>
            <span class="total-price">合计：¥{{ cartStore.getSelectedTotal() }}</span>
            <el-button type="primary" @click="handleCheckout">去结算</el-button>
          </div>
        </div>
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { getCartList, removeFromCart, updateCart } from '../../api/cart'
import { useCartStore } from '../../stores/cartStore'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const cartStore = useCartStore()

async function loadCart() {
  try {
    const data = await getCartList()
    cartStore.setCartItems(data)
  } catch (error) {
    console.error('加载购物车失败:', error)
  }
}

async function handleQuantityChange(productId, quantity) {
  try {
    await updateCart({ productId, quantity })
    cartStore.updateQuantity(productId, quantity)
  } catch (error) {
    console.error('更新数量失败:', error)
    ElMessage.error('更新数量失败')
  }
}

async function handleRemove(productId) {
  try {
    await removeFromCart({ productId })
    await loadCart()
    ElMessage.success('删除成功')
  } catch (error) {
    console.error('删除失败:', error)
  }
}

async function handleBatchRemove() {
  if (cartStore.selectedItems.length === 0) {
    ElMessage.warning('请选择要删除的商品')
    return
  }
  
  await ElMessageBox.confirm('确定删除选中的商品吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
  
  try {
    await removeFromCart({ productIds: cartStore.selectedItems })
    await loadCart()
    ElMessage.success('删除成功')
  } catch (error) {
    console.error('批量删除失败:', error)
  }
}

function handleCheckout() {
  if (cartStore.selectedItems.length === 0) {
    ElMessage.warning('请选择要结算的商品')
    return
  }
  router.push('/checkout')
}

onMounted(() => {
  loadCart()
})
</script>

<style scoped>
.cart-page {
  min-height: 100vh;
}

.cart-container {
  padding: 20px;
}

.cart-header {
  margin-bottom: 20px;
}

.cart-header h2 {
  font-size: 24px;
  font-weight: bold;
}

.cart-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-top: 20px;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.total-price {
  font-size: 20px;
  color: #f56c6c;
  font-weight: bold;
}

.footer-right .el-button {
  width: 120px;
}
</style>
