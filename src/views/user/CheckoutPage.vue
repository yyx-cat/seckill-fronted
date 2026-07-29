<template>
  <div class="checkout-page">
    <NavBar />
    <el-main>
      <div class="checkout-container">
        <div class="checkout-header">
          <h2>确认订单</h2>
        </div>
        <el-row :gutter="40">
          <el-col :span="16">
            <el-card title="收货信息">
              <el-form :model="addressForm" :rules="addressRules" ref="addressFormRef" label-width="80px">
                <el-form-item label="姓名" prop="name">
                  <el-input v-model="addressForm.name" placeholder="请输入姓名" />
                </el-form-item>
                <el-form-item label="手机号" prop="phone">
                  <el-input v-model="addressForm.phone" placeholder="请输入手机号" />
                </el-form-item>
                <el-form-item label="地址" prop="address">
                  <el-input v-model="addressForm.address" placeholder="请输入详细地址" />
                </el-form-item>
              </el-form>
            </el-card>
            <el-card title="商品清单" style="margin-top: 20px;">
              <el-table :data="orderItems" show-summary>
                <el-table-column prop="name" label="商品名称" min-width="200" />
                <el-table-column label="商品图片" width="100">
                  <template #default="scope">
                    <img :src="scope.row.image" :alt="scope.row.name" class="order-image" />
                  </template>
                </el-table-column>
                <el-table-column prop="price" label="单价" width="100">
                  <template #default="scope">
                    ¥{{ scope.row.price }}
                  </template>
                </el-table-column>
                <el-table-column prop="quantity" label="数量" width="80" />
                <el-table-column label="小计" width="100">
                  <template #default="scope">
                    ¥{{ scope.row.price * scope.row.quantity }}
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card title="订单金额">
              <div class="order-summary">
                <div class="summary-row">
                  <span>商品总价</span>
                  <span>¥{{ totalAmount }}</span>
                </div>
                <div class="summary-row">
                  <span>运费</span>
                  <span>¥0.00</span>
                </div>
                <div class="summary-row total">
                  <span>实付金额</span>
                  <span>¥{{ totalAmount }}</span>
                </div>
              </div>
              <el-button 
                type="primary" 
                @click="handleSubmitOrder" 
                :loading="submitting"
                :disabled="submitting"
                style="width: 100%; margin-top: 20px;"
              >
                提交订单
              </el-button>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { useCartStore } from '../../stores/cartStore'
import { getProductDetail } from '../../api/product'
import { createOrder } from '../../api/order'
import { clearCart } from '../../api/cart'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()
const addressFormRef = ref(null)
const orderItems = ref([])
const submitting = ref(false)

const addressForm = reactive({
  name: '',
  phone: '',
  address: ''
})

const addressRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  address: [{ required: true, message: '请输入地址', trigger: 'blur' }]
}

const totalAmount = computed(() => {
  return orderItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

async function loadOrderItems() {
  const productId = route.query.productId
  const quantity = parseInt(route.query.quantity)
  
  if (productId && quantity) {
    const product = await getProductDetail(productId)
    orderItems.value = [{
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image: product.image
    }]
  } else {
    orderItems.value = cartStore.cartItems
      .filter(item => cartStore.selectedItems.includes(item.productId))
      .map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      }))
  }
}

async function handleSubmitOrder() {
  if (!addressFormRef.value || submitting.value) return
  
  await addressFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      const data = await createOrder({
        receiverName: addressForm.name,
        receiverPhone: addressForm.phone,
        address: addressForm.address,
        productIds: orderItems.value.map(item => item.productId)
      })
      
      await clearCart()
      cartStore.setCartItems([])
      ElMessage.success('订单创建成功')
      router.push(`/pay?orderSn=${data.orderSn}`)
    } catch (error) {
      console.error('创建订单失败:', error)
      submitting.value = false
    }
  })
}

onMounted(() => {
  loadOrderItems()
})
</script>

<style scoped>
.checkout-page {
  min-height: 100vh;
}

.checkout-container {
  padding: 20px;
}

.checkout-header {
  margin-bottom: 20px;
}

.checkout-header h2 {
  font-size: 24px;
  font-weight: bold;
}

.order-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.order-summary {
  padding: 10px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.summary-row:last-child {
  border-bottom: none;
}

.summary-row.total {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
}
</style>
