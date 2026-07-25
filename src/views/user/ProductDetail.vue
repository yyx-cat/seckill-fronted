<template>
  <div class="product-detail">
    <NavBar />
    <el-main>
      <div class="detail-container" v-if="product">
        <el-row :gutter="40">
          <el-col :span="10">
            <div class="product-image">
              <img :src="product.image" :alt="product.name" />
            </div>
          </el-col>
          <el-col :span="14">
            <div class="product-info">
              <h2 class="product-name">{{ product.name }}</h2>
              <p class="product-price">¥{{ product.price }}</p>
              <p class="product-stock">库存：{{ product.stock }}</p>
              <p class="product-description">{{ product.description }}</p>
              <div class="quantity-select">
                <span>数量：</span>
                <el-input-number
                  v-model="quantity"
                  :min="1"
                  :max="product.stock"
                  :step="1"
                  size="large"
                />
              </div>
              <div class="action-buttons">
                <el-button type="primary" @click="handleAddToCart" size="large">
                  加入购物车
                </el-button>
                <el-button type="danger" @click="handleBuyNow" size="large">
                  立即购买
                </el-button>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
      <el-empty v-else description="商品加载中..." />
    </el-main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { getProductDetail } from '../../api/product'
import { addToCart } from '../../api/cart'
import { useCartStore } from '../../stores/cartStore'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const product = ref(null)
const quantity = ref(1)

async function loadProduct() {
  const id = route.params.id
  try {
    product.value = await getProductDetail(id)
  } catch (error) {
    console.error('加载商品详情失败:', error)
  }
}

async function handleAddToCart() {
  if (!product.value) return
  
  try {
    await addToCart({
      productId: product.value.id,
      quantity: quantity.value
    })
    ElMessage.success('添加购物车成功')
    cartStore.addItem({
      productId: product.value.id,
      price: product.value.price,
      quantity: quantity.value,
      name: product.value.name,
      image: product.value.image
    })
  } catch (error) {
    console.error('添加购物车失败:', error)
  }
}

function handleBuyNow() {
  if (!product.value) return
  
  router.push({
    path: '/checkout',
    query: {
      productId: product.value.id,
      quantity: quantity.value
    }
  })
}

onMounted(() => {
  loadProduct()
})
</script>

<style scoped>
.product-detail {
  min-height: 100vh;
}

.detail-container {
  padding: 40px;
}

.product-image {
  height: 400px;
  overflow: hidden;
  border: 1px solid #eee;
  border-radius: 8px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  padding: 20px;
}

.product-name {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 20px;
}

.product-price {
  font-size: 32px;
  color: #f56c6c;
  font-weight: bold;
  margin-bottom: 15px;
}

.product-stock {
  font-size: 16px;
  color: #606266;
  margin-bottom: 20px;
}

.product-description {
  font-size: 14px;
  color: #909399;
  line-height: 1.8;
  margin-bottom: 30px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
}

.quantity-select {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 30px;
  font-size: 16px;
}

.action-buttons {
  display: flex;
  gap: 20px;
}

.action-buttons .el-button {
  width: 180px;
}
</style>
