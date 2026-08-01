<template>
  <div class="seckill-page">
    <NavBar />
    <el-main>
      <!-- 头部横幅 -->
      <div class="seckill-banner">
        <div class="banner-content">
          <h1>⚡ 限时秒杀</h1>
          <p>超值优惠 · 限量抢购 · 售完即止</p>
          <div class="activity-status" v-if="currentActivity">
            <span class="status-dot" :class="currentActivity.status"></span>
            <span class="status-text">{{ getActivityStatusText() }}</span>
          </div>
        </div>
        <div class="banner-countdown" v-if="currentActivity?.status === 'PENDING'">
          <span class="countdown-label">距活动开始</span>
          <div class="countdown-box">
            <span class="time-block">{{ countdown.hours }}</span>
            <span class="time-sep">:</span>
            <span class="time-block">{{ countdown.minutes }}</span>
            <span class="time-sep">:</span>
            <span class="time-block">{{ countdown.seconds }}</span>
          </div>
        </div>
      </div>

      <!-- 商品列表 -->
      <div class="product-section">
        <!-- 正在进行中 -->
        <div class="section-block" v-if="activeProducts.length > 0">
          <h2 class="section-title"><span class="dot live"></span>正在秒杀</h2>
          <div class="product-grid">
            <el-card 
              v-for="product in activeProducts" 
              :key="product.id" 
              class="seckill-card"
              @click="goDetail(product)"
            >
              <div class="card-badge hot" v-if="getSoldPercent(product) > 80">即将售罄</div>
              <div class="product-image">
                <img :src="product.image" :alt="product.name" />
                <div class="seckill-tag">秒杀</div>
              </div>
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <div class="price-row">
                  <span class="seckill-price">¥{{ product.seckillPrice }}</span>
                  <span class="original-price">¥{{ product.price }}</span>
                  <el-tag size="small" type="danger" effect="dark">
                    {{ getDiscount(product) }}折
                  </el-tag>
                </div>
                <div class="sold-progress">
                  <el-progress 
                    :percentage="getSoldPercent(product)" 
                    :stroke-width="8"
                    :color="getProgressColor(product)"
                    :show-text="false"
                  />
                  <span class="sold-text">已售 {{ getSoldPercent(product) }}%</span>
                </div>
                <div class="stock-row">
                  <span class="stock-num" :class="{ 'low': product.stock < 10 }">
                    库存 {{ product.stock }} 件
                  </span>
                  <el-button
                    type="danger"
                    size="small"
                    @click.stop="handleSeckill(product)"
                    :disabled="!canSeckill(product)"
                    :loading="loadingIds.includes(product.id)"
                    class="seckill-btn"
                  >
                    {{ getButtonText(product) }}
                  </el-button>
                </div>
              </div>
            </el-card>
          </div>
        </div>

        <!-- 即将开始 -->
        <div class="section-block" v-if="pendingProducts.length > 0">
          <h2 class="section-title"><span class="dot soon"></span>即将开始</h2>
          <div class="product-grid">
            <el-card 
              v-for="product in pendingProducts" 
              :key="product.id" 
              class="seckill-card coming"
              @click="goDetail(product)"
            >
              <div class="coming-countdown">
                <span class="label">距开始</span>
                <span class="time">{{ getComingCountdown(product).hours }}</span>:
                <span class="time">{{ getComingCountdown(product).minutes }}</span>:
                <span class="time">{{ getComingCountdown(product).seconds }}</span>
              </div>
              <div class="product-image">
                <img :src="product.image" :alt="product.name" />
                <div class="seckill-tag coming">即将开始</div>
              </div>
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <div class="price-row">
                  <span class="seckill-price">¥{{ product.seckillPrice }}</span>
                  <span class="original-price">¥{{ product.price }}</span>
                </div>
                <p class="stock-text">库存 {{ product.totalStock }} 件</p>
                <el-button type="info" size="small" disabled class="seckill-btn">
                  等待开抢
                </el-button>
              </div>
            </el-card>
          </div>
        </div>

        <!-- 已结束 -->
        <div class="section-block" v-if="endedProducts.length > 0">
          <h2 class="section-title"><span class="dot end"></span>已结束</h2>
          <div class="product-grid">
            <el-card 
              v-for="product in endedProducts" 
              :key="product.id" 
              class="seckill-card ended"
              @click="goDetail(product)"
            >
              <div class="product-image">
                <img :src="product.image" :alt="product.name" />
                <div class="seckill-tag ended">已结束</div>
              </div>
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <div class="price-row">
                  <span class="seckill-price">¥{{ product.seckillPrice }}</span>
                  <span class="original-price">¥{{ product.price }}</span>
                </div>
                <p class="stock-text">活动已结束</p>
                <el-button type="info" size="small" disabled class="seckill-btn">
                  查看详情
                </el-button>
              </div>
            </el-card>
          </div>
        </div>

        <el-empty 
          v-if="allProducts.length === 0 && !loading" 
          description="暂无秒杀活动" 
        />
      </div>

      <!-- 秒杀结果弹窗 -->
      <el-dialog 
        v-model="resultDialogVisible" 
        title="秒杀结果" 
        width="420px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        class="result-dialog"
      >
        <div class="result-content" v-if="seckillResult">
          <!-- 成功 -->
          <template v-if="seckillResult.type === 'SUCCESS'">
            <div class="result-icon-wrap success">
              <el-icon class="result-icon"><CircleCheckFilled /></el-icon>
            </div>
            <h3 class="result-title">抢购成功！</h3>
            <p class="result-desc">订单编号：{{ seckillResult.orderSn }}</p>
            <p class="result-tip">请在30分钟内完成支付</p>
          </template>
          
          <!-- 失败 -->
          <template v-else-if="seckillResult.type === 'FAILED'">
            <div class="result-icon-wrap failed">
              <el-icon class="result-icon"><CircleCloseFilled /></el-icon>
            </div>
            <h3 class="result-title">抢购失败</h3>
            <p class="result-desc">{{ seckillResult.message || '很遗憾，抢购失败' }}</p>
            <p class="result-tip">可稍后再来尝试</p>
          </template>
          
          <!-- 排队中 -->
          <template v-else-if="seckillResult.type === 'QUEUING'">
            <div class="result-icon-wrap queuing">
              <el-icon class="result-icon"><Loading /></el-icon>
            </div>
            <h3 class="result-title">排队中...</h3>
            <p class="result-desc">您的请求正在处理中</p>
            <p class="result-tip">{{ queuingCountdown }}秒后自动查询结果，也可前往订单列表查看</p>
          </template>
        </div>
        <template #footer>
          <div class="result-actions">
            <template v-if="seckillResult?.type === 'SUCCESS'">
              <el-button @click="goOrderList">查看订单</el-button>
              <el-button type="primary" @click="goToPay">立即支付</el-button>
            </template>
            <template v-else-if="seckillResult?.type === 'FAILED'">
              <el-button @click="closeResultDialog">关闭</el-button>
              <el-button type="primary" @click="retrySeckill">再次尝试</el-button>
            </template>
            <template v-else-if="seckillResult?.type === 'QUEUING'">
              <el-button @click="goOrderList">查看订单</el-button>
            </template>
            <template v-else>
              <el-button @click="closeResultDialog">关闭</el-button>
            </template>
          </div>
        </template>
      </el-dialog>
    </el-main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/userStore'
import NavBar from '../../components/NavBar.vue'
import { getSeckillProducts, getCurrentSeckill, getSeckillUrl, createSeckillOrder, querySeckillOrder } from '../../api/seckill'
import { CircleCheckFilled, CircleCloseFilled, Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

// 数据
const allProducts = ref([])
const loading = ref(false)
const loadingIds = ref([])
const currentActivity = ref(null)

// 秒杀结果弹窗
const resultDialogVisible = ref(false)
const seckillResult = ref(null)
const queuingCountdown = ref(5)
const seckillOrderSn = ref('')
const lastSeckillProduct = ref(null)

// 倒计时
const countdown = ref({ hours: '00', minutes: '00', seconds: '00' })

// 定时器
let countdownTimer = null
let stockRefreshTimer = null
let queuePollTimer = null
let queueCountdownTimer = null

// 商品分类
const activeProducts = computed(() => 
  allProducts.value.filter(p => getSeckillStatus(p) === 'ACTIVE')
)
const pendingProducts = computed(() => 
  allProducts.value.filter(p => getSeckillStatus(p) === 'PENDING')
)
const endedProducts = computed(() => 
  allProducts.value.filter(p => getSeckillStatus(p) === 'ENDED')
)

// 获取秒杀状态
function getSeckillStatus(product) {
  const now = Date.now()
  if (product.startTime && now < product.startTime) return 'PENDING'
  if (product.endTime && now > product.endTime) return 'ENDED'
  return 'ACTIVE'
}

// 活动状态文字
function getActivityStatusText() {
  if (!currentActivity.value) return ''
  const statusMap = {
    PENDING: '活动即将开始',
    ACTIVE: '活动进行中',
    ENDED: '活动已结束'
  }
  return statusMap[currentActivity.value.status] || ''
}

// 已售百分比
function getSoldPercent(product) {
  const total = product.totalStock || product.stock || 0
  if (total === 0) return 100
  const sold = total - (product.stock || 0)
  return Math.round((sold / total) * 100)
}

// 折扣
function getDiscount(product) {
  if (!product.price || product.price === 0) return 0
  return (product.seckillPrice / product.price * 10).toFixed(1)
}

// 进度条颜色
function getProgressColor(product) {
  const percent = getSoldPercent(product)
  if (percent >= 90) return '#f56c6c'
  if (percent >= 70) return '#e6a23c'
  return '#f56c6c'
}

// 倒计时（距开始）
function getComingCountdown(product) {
  const now = Date.now()
  let diff = (product.startTime || 0) - now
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

// 是否可秒杀
function canSeckill(product) {
  if (!userStore.isLoggedIn) return false
  if (getSeckillStatus(product) !== 'ACTIVE') return false
  if (product.stock <= 0) return false
  return true
}

// 按钮文字
function getButtonText(product) {
  if (!userStore.isLoggedIn) return '请登录'
  const status = getSeckillStatus(product)
  if (status === 'PENDING') return '等待开抢'
  if (status === 'ENDED') return '已结束'
  if (product.stock <= 0) return '已抢光'
  return '立即抢购'
}

// 跳转详情页
function goDetail(product) {
  router.push(`/seckill/detail/${product.id}`)
}

// 执行秒杀
async function handleSeckill(product) {
  if (!userStore.isLoggedIn) {
    router.push({ path: '/login', query: { redirect: '/seckill' } })
    return
  }
  
  if (!canSeckill(product)) {
    if (product.stock <= 0) {
      ElMessage.warning('商品已抢光')
    } else if (getSeckillStatus(product) === 'PENDING') {
      ElMessage.info('活动尚未开始')
    } else if (getSeckillStatus(product) === 'ENDED') {
      ElMessage.info('活动已结束')
    }
    return
  }
  
  if (loadingIds.value.includes(product.id)) return
  
  loadingIds.value.push(product.id)
  lastSeckillProduct.value = product
  
  try {
    // 步骤1：获取动态地址（防刷机制）
    const urlData = await getSeckillUrl(product.id)
    const seckillUrl = urlData.url || urlData.seckillUrl || urlData
    
    // 步骤2：使用动态地址发起秒杀请求
    const result = await createSeckillOrder({
      productId: product.id,
      quantity: 1,
      seckillUrl: seckillUrl
    })
    
    // 步骤3：处理结果
    if (result.type === 'SUCCESS' || result.orderSn) {
      seckillResult.value = { type: 'SUCCESS', orderSn: result.orderSn }
      seckillOrderSn.value = result.orderSn
      resultDialogVisible.value = true
      ElMessage.success('抢购成功！')
      // 刷新库存
      refreshStock(product.id)
    } else if (result.type === 'QUEUING' || result.queuing) {
      seckillResult.value = { type: 'QUEUING' }
      resultDialogVisible.value = true
      startQueuePolling(result.orderSn)
    } else {
      seckillResult.value = { 
        type: 'FAILED', 
        message: result.msg || result.message || '抢购失败' 
      }
      resultDialogVisible.value = true
    }
  } catch (error) {
    console.error('秒杀失败:', error)
    const msg = error?.response?.data?.msg || error?.msg || error?.message || '网络异常，请稍后重试'
    seckillResult.value = { type: 'FAILED', message: msg }
    resultDialogVisible.value = true
  } finally {
    loadingIds.value = loadingIds.value.filter(id => id !== product.id)
  }
}

// 刷新库存
async function refreshStock(productId) {
  try {
    const { getSeckillStock } = await import('../../api/seckill')
    const data = await getSeckillStock(productId)
    const product = allProducts.value.find(p => p.id === productId)
    if (product && data) {
      product.stock = data.stock ?? data
    }
  } catch (e) {
    // 静默失败
  }
}

// 排队轮询
function startQueuePolling(orderSn) {
  queuingCountdown.value = 5
  
  queueCountdownTimer = setInterval(() => {
    if (queuingCountdown.value > 0) {
      queuingCountdown.value--
    }
  }, 1000)
  
  queuePollTimer = setInterval(async () => {
    try {
      const data = await querySeckillOrder(orderSn)
      if (data.status === 2 || data.paid) {
        seckillResult.value = { type: 'SUCCESS', orderSn: orderSn }
        seckillOrderSn.value = orderSn
        stopQueuePolling()
        ElMessage.success('抢购成功！')
      } else if (data.status === 0 || data.cancelled) {
        seckillResult.value = { type: 'FAILED', message: '订单已取消' }
        stopQueuePolling()
      } else if (data.orderSn) {
        seckillResult.value = { type: 'SUCCESS', orderSn: orderSn }
        seckillOrderSn.value = orderSn
        stopQueuePolling()
        ElMessage.success('抢购成功！')
      }
    } catch (e) {
      // 继续轮询
    }
  }, 2000)
}

function stopQueuePolling() {
  if (queuePollTimer) {
    clearInterval(queuePollTimer)
    queuePollTimer = null
  }
  if (queueCountdownTimer) {
    clearInterval(queueCountdownTimer)
    queueCountdownTimer = null
  }
}

// 弹窗操作
function closeResultDialog() {
  resultDialogVisible.value = false
  seckillResult.value = null
}

function goToPay() {
  resultDialogVisible.value = false
  router.push({ path: '/pay', query: { orderSn: seckillOrderSn.value } })
}

function goOrderList() {
  resultDialogVisible.value = false
  router.push('/orders')
}

function retrySeckill() {
  closeResultDialog()
  if (lastSeckillProduct.value) {
    handleSeckill(lastSeckillProduct.value)
  }
}

// 加载数据
async function loadData() {
  loading.value = true
  try {
    const [products, current] = await Promise.all([
      getSeckillProducts().catch(() => []),
      getCurrentSeckill().catch(() => null)
    ])
    allProducts.value = products || []
    currentActivity.value = current
  } catch (error) {
    console.error('加载秒杀数据失败:', error)
    ElMessage.error('加载秒杀活动失败')
  } finally {
    loading.value = false
  }
}

// 更新倒计时
function updateCountdown() {
  if (currentActivity.value?.status === 'PENDING' && currentActivity.value.startTime) {
    const diff = currentActivity.value.startTime - Date.now()
    if (diff > 0) {
      countdown.value = getComingCountdownFromTime(diff)
    } else {
      // 活动开始
      loadData()
    }
  }
  
  // 更新即将开始商品的倒计时
  pendingProducts.value.forEach(product => {
    // 触发更新
    product._updateTick = Date.now()
  })
}

function getComingCountdownFromTime(diff) {
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)
  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0')
  }
}

// 启动库存刷新
function startStockRefresh() {
  stockRefreshTimer = setInterval(() => {
    activeProducts.value.forEach(product => {
      refreshStock(product.id)
    })
  }, 5000)
}

onMounted(() => {
  loadData()
  countdownTimer = setInterval(updateCountdown, 1000)
  startStockRefresh()
})

onUnmounted(() => {
  if (countdownTimer) clearInterval(countdownTimer)
  if (stockRefreshTimer) clearInterval(stockRefreshTimer)
  stopQueuePolling()
})
</script>

<style scoped>
.seckill-page {
  min-height: 100vh;
  background: #f5f5f5;
}

/* 头部横幅 */
.seckill-banner {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 50%, #f8b4b4 100%);
  color: #fff;
  padding: 40px 30px;
  margin-bottom: 20px;
  position: relative;
  overflow: hidden;
}

.seckill-banner::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 300px;
  height: 300px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

.banner-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.banner-content h1 {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 8px;
}

.banner-content p {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.activity-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #fff;
}

.status-dot.PENDING {
  background: #ffd700;
  animation: pulse 1.5s infinite;
}

.status-dot.ACTIVE {
  background: #00ff00;
  animation: pulse 1s infinite;
}

.status-dot.ENDED {
  background: #999;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.banner-countdown {
  background: rgba(0, 0, 0, 0.2);
  padding: 15px 25px;
  border-radius: 10px;
  text-align: center;
}

.banner-countdown .countdown-label {
  display: block;
  font-size: 14px;
  margin-bottom: 10px;
}

.banner-countdown .countdown-box {
  display: flex;
  align-items: center;
  gap: 5px;
}

.banner-countdown .time-block {
  background: #fff;
  color: #f56c6c;
  padding: 8px 12px;
  font-size: 24px;
  font-weight: bold;
  border-radius: 6px;
  min-width: 45px;
  text-align: center;
}

.banner-countdown .time-sep {
  font-size: 24px;
  font-weight: bold;
}

/* 商品区域 */
.product-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.section-block {
  margin-bottom: 40px;
}

.section-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-title .dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.section-title .dot.live {
  background: #f56c6c;
  animation: pulse 1s infinite;
}

.section-title .dot.soon {
  background: #e6a23c;
}

.section-title .dot.end {
  background: #909399;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

/* 商品卡片 */
.seckill-card {
  position: relative;
  overflow: visible;
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
  border-radius: 8px;
}

.seckill-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(245, 108, 108, 0.2);
}

.seckill-card.coming {
  opacity: 0.9;
}

.seckill-card.ended {
  opacity: 0.6;
}

.card-badge {
  position: absolute;
  top: -10px;
  right: 10px;
  background: #f56c6c;
  color: #fff;
  padding: 4px 10px;
  font-size: 12px;
  border-radius: 4px;
  z-index: 10;
}

.card-badge.hot {
  animation: bounce 1s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

.product-image {
  position: relative;
  height: 180px;
  overflow: hidden;
  margin-bottom: 12px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.seckill-card:hover .product-image img {
  transform: scale(1.05);
}

.seckill-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  background: #f56c6c;
  color: #fff;
  padding: 3px 10px;
  font-size: 12px;
  font-weight: bold;
  border-radius: 4px;
}

.seckill-tag.coming {
  background: #e6a23c;
}

.seckill-tag.ended {
  background: #909399;
}

.coming-countdown {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  padding: 12px 20px;
  border-radius: 8px;
  text-align: center;
  z-index: 5;
}

.coming-countdown .label {
  display: block;
  font-size: 12px;
  margin-bottom: 5px;
  opacity: 0.8;
}

.coming-countdown .time {
  background: #f56c6c;
  padding: 4px 6px;
  font-weight: bold;
  border-radius: 3px;
  font-size: 14px;
}

.product-info {
  padding: 0 5px;
}

.product-name {
  font-size: 15px;
  font-weight: bold;
  margin-bottom: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 10px;
}

.seckill-price {
  font-size: 22px;
  color: #f56c6c;
  font-weight: bold;
}

.original-price {
  font-size: 13px;
  color: #909399;
  text-decoration: line-through;
}

.sold-progress {
  position: relative;
  margin-bottom: 15px;
}

.sold-progress .el-progress {
  margin-bottom: 5px;
}

.sold-text {
  position: absolute;
  right: 0;
  top: -18px;
  font-size: 12px;
  color: #606266;
}

.stock-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stock-num {
  font-size: 13px;
  color: #606266;
}

.stock-num.low {
  color: #f56c6c;
  font-weight: bold;
}

.stock-text {
  font-size: 13px;
  color: #909399;
  margin: 0 0 15px;
}

.seckill-btn {
  font-weight: bold;
  width: 100%;
}

/* 结果弹窗 */
.result-content {
  text-align: center;
  padding: 20px 0;
}

.result-icon-wrap {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 20px;
}

.result-icon-wrap.success {
  background: #f0f9eb;
}

.result-icon-wrap.failed {
  background: #fef0f0;
}

.result-icon-wrap.queuing {
  background: #ecf5ff;
}

.result-icon {
  font-size: 48px;
}

.result-icon-wrap.success .result-icon {
  color: #67c23a;
}

.result-icon-wrap.failed .result-icon {
  color: #f56c6c;
}

.result-icon-wrap.queuing .result-icon {
  color: #409eff;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.result-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 10px;
}

.result-desc {
  color: #606266;
  margin-bottom: 5px;
}

.result-tip {
  color: #909399;
  font-size: 12px;
  margin-top: 10px;
}

.result-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

/* 响应式 */
@media (max-width: 1200px) {
  .product-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 900px) {
  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .banner-content {
    flex-direction: column;
    text-align: center;
  }
}

@media (max-width: 600px) {
  .product-grid {
    grid-template-columns: 1fr;
  }
}
</style>