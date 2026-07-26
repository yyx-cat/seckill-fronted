<template>
  <div class="seckill-page">
    <NavBar />
    <el-main>
      <div class="seckill-header">
        <h2>⚡ 限时秒杀</h2>
        <p class="seckill-desc">超值优惠，限时抢购</p>
      </div>
      <div class="product-list">
        <el-row :gutter="20">
          <el-col :span="6" v-for="product in seckillProducts" :key="product.id">
            <el-card class="seckill-card">
              <div class="product-image">
                <img :src="product.image" :alt="product.name" />
                <div class="seckill-tag">秒杀</div>
              </div>
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <div class="price-area">
                  <span class="seckill-price">¥{{ product.seckillPrice }}</span>
                  <span class="original-price">¥{{ product.price }}</span>
                </div>
                <div class="countdown-area" v-if="getSeckillStatus(product) !== 'ENDED'">
                  <span class="countdown-label">
                    {{ getSeckillStatus(product) === 'PENDING' ? '距离开始' : '剩余时间' }}
                  </span>
                  <div class="countdown">
                    <span class="countdown-item">{{ getCountdown(product).hours }}</span>
                    <span class="countdown-separator">:</span>
                    <span class="countdown-item">{{ getCountdown(product).minutes }}</span>
                    <span class="countdown-separator">:</span>
                    <span class="countdown-item">{{ getCountdown(product).seconds }}</span>
                  </div>
                </div>
                <p class="stock-info" :class="{ 'low-stock': product.stock < 10 }">
                  剩余库存：{{ product.stock }}
                </p>
                <el-button
                  type="danger"
                  @click="handleSeckill(product)"
                  :disabled="!canSeckill(product)"
                  :loading="loadingIds.includes(product.id)"
                  class="seckill-btn"
                >
                  {{ getButtonText(product) }}
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
      <el-empty v-if="seckillProducts.length === 0" description="暂无秒杀商品" />
    </el-main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/userStore'
import NavBar from '../../components/NavBar.vue'
import { getSeckillProducts, createSeckillOrder } from '../../api/seckill'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const seckillProducts = ref([])
const loadingIds = ref([])
let timer = null

const statusMap = {
  'PENDING': '即将开始',
  'ACTIVE': '进行中',
  'ENDED': '已结束'
}

function getSeckillStatus(product) {
  const now = Date.now()
  if (now < product.startTime) return 'PENDING'
  if (now > product.endTime) return 'ENDED'
  return 'ACTIVE'
}

function getCountdown(product) {
  const now = Date.now()
  let diff = 0
  if (getSeckillStatus(product) === 'PENDING') {
    diff = product.startTime - now
  } else {
    diff = product.endTime - now
  }
  
  if (diff < 0) diff = 0
  
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)
  
  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0')
  }
}

function canSeckill(product) {
  if (!userStore.isLoggedIn) return false
  if (getSeckillStatus(product) !== 'ACTIVE') return false
  if (product.stock <= 0) return false
  return true
}

function getButtonText(product) {
  if (!userStore.isLoggedIn) return '请登录'
  const status = getSeckillStatus(product)
  if (status === 'PENDING') return '即将开始'
  if (status === 'ENDED') return '已结束'
  if (product.stock <= 0) return '已抢光'
  return '立即抢购'
}

async function handleSeckill(product) {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  
  if (!canSeckill(product)) {
    return
  }
  
  loadingIds.value.push(product.id)
  try {
    const data = await createSeckillOrder({
      productId: product.id,
      quantity: 1
    })
    ElMessage.success('抢购成功！')
    router.push({
      path: '/pay',
      query: { orderSn: data.orderSn }
    })
  } catch (error) {
    console.error('抢购失败:', error)
    ElMessage.error('抢购失败，请稍后重试')
  } finally {
    loadingIds.value = loadingIds.value.filter(id => id !== product.id)
  }
}

async function loadSeckillProducts() {
  try {
    seckillProducts.value = await getSeckillProducts()
  } catch (error) {
    console.error('加载秒杀商品失败:', error)
  }
}

onMounted(() => {
  loadSeckillProducts()
  timer = setInterval(() => {
    seckillProducts.value = [...seckillProducts.value]
  }, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style scoped>
.seckill-page {
  min-height: 100vh;
}

.seckill-header {
  text-align: center;
  padding: 30px 0;
  background: linear-gradient(135deg, #f56c6c 0%, #f8b4b4 100%);
  color: #fff;
  margin-bottom: 20px;
}

.seckill-header h2 {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 10px;
}

.seckill-desc {
  font-size: 16px;
  opacity: 0.9;
}

.product-list {
  padding: 20px;
}

.seckill-card {
  position: relative;
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
}

.seckill-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(245, 108, 108, 0.2);
}

.product-image {
  position: relative;
  height: 200px;
  overflow: hidden;
  margin-bottom: 15px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.seckill-tag {
  position: absolute;
  top: 10px;
  left: 10px;
  background: #f56c6c;
  color: #fff;
  padding: 4px 12px;
  font-size: 12px;
  font-weight: bold;
  border-radius: 4px;
}

.product-info {
  padding: 0 10px;
}

.product-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.price-area {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
}

.seckill-price {
  font-size: 24px;
  color: #f56c6c;
  font-weight: bold;
}

.original-price {
  font-size: 14px;
  color: #909399;
  text-decoration: line-through;
}

.countdown-area {
  margin-bottom: 10px;
}

.countdown-label {
  font-size: 12px;
  color: #606266;
  display: block;
  margin-bottom: 5px;
}

.countdown {
  display: flex;
  align-items: center;
  gap: 2px;
}

.countdown-item {
  background: #303133;
  color: #fff;
  padding: 4px 8px;
  font-size: 14px;
  font-weight: bold;
  border-radius: 4px;
  min-width: 30px;
  text-align: center;
}

.countdown-separator {
  color: #303133;
  font-weight: bold;
}

.stock-info {
  font-size: 12px;
  color: #909399;
  margin-bottom: 15px;
}

.stock-info.low-stock {
  color: #f56c6c;
}

.seckill-btn {
  width: 100%;
  font-weight: bold;
}
</style>
