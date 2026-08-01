<template>
  <div class="seckill-detail-page">
    <NavBar />
    <el-main>
      <div class="detail-container">
        <!-- 活动状态横幅 -->
        <div class="status-banner" :class="statusClass">
          <div class="banner-content">
            <el-icon class="status-icon"><component :is="statusIcon" /></el-icon>
            <div class="status-info">
              <h3>{{ statusText }}</h3>
              <p v-if="seckillDetail?.status === 'PENDING'">
                距开始 {{ countdown.hours }}:{{ countdown.minutes }}:{{ countdown.seconds }}
              </p>
              <p v-else-if="seckillDetail?.status === 'ACTIVE'">
                距结束 {{ countdown.hours }}:{{ countdown.minutes }}:{{ countdown.seconds }}
              </p>
              <p v-else>活动已结束</p>
            </div>
          </div>
        </div>

        <div class="detail-content" v-loading="loading">
          <!-- 左侧商品信息 -->
          <div class="product-left">
            <!-- 图片轮播 -->
            <el-carousel 
              v-if="seckillDetail?.images?.length > 1" 
              :height="400" 
              :interval="4000"
              class="image-carousel"
            >
              <el-carousel-item v-for="(img, index) in seckillDetail.images" :key="index">
                <img :src="img" :alt="seckillDetail.name" class="product-image" />
              </el-carousel-item>
            </el-carousel>
            <div v-else class="single-image">
              <img :src="seckillDetail?.image" :alt="seckillDetail?.name" />
            </div>

            <!-- 商品详情描述 -->
            <el-card class="desc-card" v-if="seckillDetail?.description">
              <template #header>
                <span>商品说明</span>
              </template>
              <div class="product-desc" v-html="seckillDetail.description"></div>
            </el-card>
          </div>

          <!-- 右侧购买信息 -->
          <div class="product-right">
            <el-card class="info-card">
              <h1 class="product-title">{{ seckillDetail?.name }}</h1>
              
              <!-- 价格对比 -->
              <div class="price-section">
                <div class="seckill-price-row">
                  <span class="label">秒杀价</span>
                  <span class="price">¥{{ seckillDetail?.seckillPrice }}</span>
                  <el-tag type="danger" effect="dark">
                    {{ discountText }}折
                  </el-tag>
                </div>
                <div class="original-price-row">
                  <span class="label">原价</span>
                  <span class="original">¥{{ seckillDetail?.price }}</span>
                </div>
                <div class="savings">
                  立省 <strong>¥{{ savings }}</strong>
                </div>
              </div>

              <!-- 库存信息 -->
              <div class="stock-section">
                <div class="stock-row">
                  <span class="label">库存</span>
                  <span class="value" :class="{ 'low': seckillDetail?.stock < 10 }">
                    {{ seckillDetail?.stock }} 件
                  </span>
                </div>
                <div class="sold-row">
                  <el-progress 
                    :percentage="soldPercent" 
                    :stroke-width="6"
                    :color="progressColor"
                    :show-text="false"
                  />
                  <span class="sold-text">已售 {{ soldPercent }}%</span>
                </div>
                <div class="limit-row" v-if="seckillDetail?.limitNum">
                  <span class="label">限购</span>
                  <span class="value">每人限购 {{ seckillDetail.limitNum }} 件</span>
                </div>
              </div>

              <!-- 倒计时 -->
              <div class="countdown-section" v-if="seckillDetail?.status !== 'ENDED'">
                <div class="countdown-header">
                  <span class="label">
                    {{ seckillDetail?.status === 'PENDING' ? '距活动开始' : '距活动结束' }}
                  </span>
                </div>
                <div class="countdown-display">
                  <div class="time-box">
                    <span class="time">{{ countdown.hours }}</span>
                    <span class="unit">时</span>
                  </div>
                  <span class="sep">:</span>
                  <div class="time-box">
                    <span class="time">{{ countdown.minutes }}</span>
                    <span class="unit">分</span>
                  </div>
                  <span class="sep">:</span>
                  <div class="time-box">
                    <span class="time">{{ countdown.seconds }}</span>
                    <span class="unit">秒</span>
                  </div>
                </div>
              </div>

              <!-- 数量选择 -->
              <div class="quantity-section" v-if="seckillDetail?.status === 'ACTIVE'">
                <span class="label">数量</span>
                <el-input-number 
                  v-model="quantity" 
                  :min="1" 
                  :max="maxQuantity"
                  :disabled="!canSeckill"
                />
              </div>

              <!-- 抢购按钮 -->
              <div class="action-section">
                <el-button
                  type="danger"
                  size="large"
                  :disabled="!canSeckill"
                  :loading="submitting"
                  @click="handleSeckill"
                  class="seckill-button"
                >
                  {{ buttonText }}
                </el-button>
                <p class="tip" v-if="!userStore.isLoggedIn">
                  请先登录后参与秒杀
                </p>
              </div>
            </el-card>
          </div>
        </div>

        <!-- 秒杀结果弹窗 -->
        <el-dialog 
          v-model="resultVisible" 
          title="秒杀结果" 
          width="400px"
          :close-on-click-modal="false"
          :close-on-press-escape="false"
          center
        >
          <div class="result-modal" v-if="seckillResult">
            <div class="result-icon" :class="seckillResult.type">
              <el-icon v-if="seckillResult.type === 'SUCCESS'"><CircleCheckFilled /></el-icon>
              <el-icon v-else-if="seckillResult.type === 'FAILED'"><CircleCloseFilled /></el-icon>
              <el-icon v-else><Loading /></el-icon>
            </div>
            <h3 class="result-title">{{ seckillResult.title }}</h3>
            <p class="result-message">{{ seckillResult.message }}</p>
            <p class="result-tip" v-if="seckillResult.type === 'SUCCESS'">
              订单编号：{{ seckillResult.orderSn }}
            </p>
            <p class="result-tip" v-if="seckillResult.type === 'QUEUING'">
              {{ queuingCountdown }}秒后自动查询结果
            </p>
          </div>
          <template #footer>
            <template v-if="seckillResult?.type === 'SUCCESS'">
              <el-button @click="goOrderList">查看订单</el-button>
              <el-button type="primary" @click="goPay">立即支付</el-button>
            </template>
            <template v-else-if="seckillResult?.type === 'FAILED'">
              <el-button @click="closeResult">关闭</el-button>
              <el-button type="primary" @click="retry">再次尝试</el-button>
            </template>
            <template v-else-if="seckillResult?.type === 'QUEUING'">
              <el-button type="primary" @click="goOrderList">前往订单列表</el-button>
            </template>
          </template>
        </el-dialog>

        <el-empty v-if="!loading && !seckillDetail" description="商品不存在或已下架" />
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../../stores/userStore'
import NavBar from '../../components/NavBar.vue'
import { getSeckillDetail, getSeckillUrl, createSeckillOrder, querySeckillOrder } from '../../api/seckill'
import { CircleCheckFilled, CircleCloseFilled, Loading, Goods } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 数据
const seckillDetail = ref(null)
const loading = ref(false)
const quantity = ref(1)
const submitting = ref(false)

// 结果弹窗
const resultVisible = ref(false)
const seckillResult = ref(null)
const queuingCountdown = ref(5)
const orderSn = ref('')

// 倒计时
const countdown = ref({ hours: '00', minutes: '00', seconds: '00' })

// 定时器
let countdownTimer = null
let queuePollTimer = null
let queueCountdownTimer = null

// 计算属性
const maxQuantity = computed(() => {
  if (!seckillDetail.value) return 1
  const limit = seckillDetail.value.limitNum || 1
  const stock = seckillDetail.value.stock || 1
  return Math.min(limit, stock)
})

const soldPercent = computed(() => {
  if (!seckillDetail.value) return 0
  const total = seckillDetail.value.totalStock || seckillDetail.value.stock || 0
  if (total === 0) return 100
  const sold = total - (seckillDetail.value.stock || 0)
  return Math.round((sold / total) * 100)
})

const discountText = computed(() => {
  if (!seckillDetail.value?.price) return '0'
  return (seckillDetail.value.seckillPrice / seckillDetail.value.price * 10).toFixed(1)
})

const savings = computed(() => {
  if (!seckillDetail.value) return 0
  return (seckillDetail.value.price - seckillDetail.value.seckillPrice).toFixed(2)
})

const progressColor = computed(() => {
  const percent = soldPercent.value
  if (percent >= 90) return '#f56c6c'
  if (percent >= 70) return '#e6a23c'
  return '#f56c6c'
})

const statusClass = computed(() => {
  const map = { PENDING: 'pending', ACTIVE: 'active', ENDED: 'ended' }
  return map[seckillDetail.value?.status] || ''
})

const statusText = computed(() => {
  const map = { PENDING: '活动即将开始', ACTIVE: '活动进行中', ENDED: '活动已结束' }
  return map[seckillDetail.value?.status] || ''
})

const statusIcon = computed(() => {
  return Goods
})

const canSeckill = computed(() => {
  if (!userStore.isLoggedIn) return false
  if (seckillDetail.value?.status !== 'ACTIVE') return false
  if (seckillDetail.value?.stock <= 0) return false
  return true
})

const buttonText = computed(() => {
  if (!userStore.isLoggedIn) return '请登录后抢购'
  const status = seckillDetail.value?.status
  if (status === 'PENDING') return '即将开始'
  if (status === 'ENDED') return '活动已结束'
  if (seckillDetail.value?.stock <= 0) return '已抢光'
  return '立即秒杀'
})

// 计算倒计时
function calcCountdown() {
  if (!seckillDetail.value) return
  
  const now = Date.now()
  let diff = 0
  
  if (seckillDetail.value.status === 'PENDING' && seckillDetail.value.startTime) {
    diff = seckillDetail.value.startTime - now
  } else if (seckillDetail.value.status === 'ACTIVE' && seckillDetail.value.endTime) {
    diff = seckillDetail.value.endTime - now
  } else {
    return
  }
  
  if (diff <= 0) {
    // 刷新状态
    loadDetail()
    return
  }
  
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)
  
  countdown.value = {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0')
  }
}

// 加载详情
async function loadDetail() {
  const productId = route.params.id
  if (!productId) {
    ElMessage.error('商品ID不存在')
    router.back()
    return
  }
  
  loading.value = true
  try {
    const data = await getSeckillDetail(productId)
    seckillDetail.value = data
    quantity.value = 1
  } catch (error) {
    console.error('加载秒杀详情失败:', error)
    ElMessage.error('加载商品详情失败')
  } finally {
    loading.value = false
  }
}

// 执行秒杀
async function handleSeckill() {
  if (!userStore.isLoggedIn) {
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }
  
  if (!canSeckill.value) {
    if (seckillDetail.value?.stock <= 0) {
      ElMessage.warning('商品已抢光')
    }
    return
  }
  
  if (submitting.value) return
  
  submitting.value = true
  
  try {
    // 步骤1：获取动态地址（防刷机制）
    const urlData = await getSeckillUrl(seckillDetail.value.id)
    const seckillUrl = urlData.url || urlData.seckillUrl || urlData
    
    // 步骤2：发起秒杀下单
    const result = await createSeckillOrder({
      productId: seckillDetail.value.id,
      quantity: quantity.value,
      seckillUrl: seckillUrl
    })
    
    // 步骤3：处理结果
    if (result.type === 'SUCCESS' || result.orderSn) {
      orderSn.value = result.orderSn
      seckillResult.value = {
        type: 'SUCCESS',
        title: '抢购成功！',
        message: '恭喜您抢到了秒杀商品',
        orderSn: result.orderSn
      }
      resultVisible.value = true
      ElMessage.success('抢购成功！')
      // 更新库存
      if (seckillDetail.value.stock > 0) {
        seckillDetail.value.stock--
      }
    } else if (result.type === 'QUEUING' || result.queuing) {
      orderSn.value = result.orderSn
      seckillResult.value = {
        type: 'QUEUING',
        title: '排队中...',
        message: '您的请求正在处理中，请稍候'
      }
      resultVisible.value = true
      startQueuePolling(result.orderSn)
    } else {
      seckillResult.value = {
        type: 'FAILED',
        title: '抢购失败',
        message: result.msg || result.message || '很遗憾，抢购失败'
      }
      resultVisible.value = true
    }
  } catch (error) {
    console.error('秒杀失败:', error)
    const msg = error?.response?.data?.msg || error?.msg || '网络异常，请稍后重试'
    seckillResult.value = {
      type: 'FAILED',
      title: '抢购失败',
      message: msg
    }
    resultVisible.value = true
  } finally {
    submitting.value = false
  }
}

// 排队轮询
function startQueuePolling(sn) {
  queuingCountdown.value = 5
  
  queueCountdownTimer = setInterval(() => {
    if (queuingCountdown.value > 0) {
      queuingCountdown.value--
    }
  }, 1000)
  
  queuePollTimer = setInterval(async () => {
    try {
      const data = await querySeckillOrder(sn)
      if (data.status === 2 || data.paid) {
        orderSn.value = sn
        seckillResult.value = { type: 'SUCCESS', title: '抢购成功！', message: '商品已下单成功', orderSn: sn }
        stopPolling()
        ElMessage.success('抢购成功！')
      } else if (data.status === 0 || data.cancelled) {
        seckillResult.value = { type: 'FAILED', title: '抢购失败', message: '订单已取消' }
        stopPolling()
      } else if (data.orderSn) {
        orderSn.value = sn
        seckillResult.value = { type: 'SUCCESS', title: '抢购成功！', message: '商品已下单成功', orderSn: sn }
        stopPolling()
        ElMessage.success('抢购成功！')
      }
    } catch (e) {
      // 继续轮询
    }
  }, 2000)
}

function stopPolling() {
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
function closeResult() {
  resultVisible.value = false
  seckillResult.value = null
}

function goPay() {
  closeResult()
  router.push({ path: '/pay', query: { orderSn: orderSn.value } })
}

function goOrderList() {
  closeResult()
  router.push('/orders')
}

function retry() {
  closeResult()
  handleSeckill()
}

onMounted(() => {
  loadDetail()
  countdownTimer = setInterval(calcCountdown, 1000)
})

onUnmounted(() => {
  if (countdownTimer) clearInterval(countdownTimer)
  stopPolling()
})
</script>

<style scoped>
.seckill-detail-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.detail-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* 状态横幅 */
.status-banner {
  padding: 15px 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  color: #fff;
}

.status-banner.pending {
  background: linear-gradient(135deg, #e6a23c, #f5c861);
}

.status-banner.active {
  background: linear-gradient(135deg, #f56c6c, #f89898);
}

.status-banner.ended {
  background: linear-gradient(135deg, #909399, #b1b3b8);
}

.banner-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.status-icon {
  font-size: 32px;
}

.status-info h3 {
  font-size: 18px;
  margin-bottom: 5px;
}

.status-info p {
  margin: 0;
  opacity: 0.9;
}

/* 商品详情布局 */
.detail-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

/* 左侧图片区 */
.product-left {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.image-carousel {
  border-radius: 8px;
  overflow: hidden;
}

.product-image {
  width: 100%;
  height: 400px;
  object-fit: cover;
}

.single-image {
  border-radius: 8px;
  overflow: hidden;
}

.single-image img {
  width: 100%;
  height: 400px;
  object-fit: cover;
}

.desc-card {
  border-radius: 8px;
}

.product-desc {
  line-height: 1.8;
  color: #606266;
}

/* 右侧购买区 */
.product-right {
  position: sticky;
  top: 20px;
  height: fit-content;
}

.info-card {
  border-radius: 8px;
}

.product-title {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 20px;
  color: #303133;
}

/* 价格区 */
.price-section {
  background: #fef0f0;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.price-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.price-row .label {
  color: #606266;
  width: 60px;
}

.seckill-price-row .price {
  font-size: 28px;
  color: #f56c6c;
  font-weight: bold;
}

.original-price-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.original-price-row .label {
  color: #909399;
  width: 60px;
}

.original-price-row .original {
  color: #909399;
  text-decoration: line-through;
}

.savings {
  margin-top: 8px;
  color: #f56c6c;
  font-size: 14px;
}

.savings strong {
  font-size: 16px;
}

/* 库存区 */
.stock-section {
  margin-bottom: 20px;
}

.stock-row, .limit-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.stock-row .label, .limit-row .label {
  color: #606266;
  width: 60px;
}

.stock-row .value {
  color: #67c23a;
  font-weight: bold;
}

.stock-row .value.low {
  color: #f56c6c;
}

.sold-row {
  position: relative;
  margin-top: 10px;
}

.sold-text {
  position: absolute;
  right: 0;
  top: -20px;
  font-size: 12px;
  color: #606266;
}

/* 倒计时区 */
.countdown-section {
  background: #303133;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.countdown-header {
  margin-bottom: 10px;
}

.countdown-header .label {
  color: #fff;
  font-size: 14px;
}

.countdown-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.time-box {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.time-box .time {
  background: #f56c6c;
  color: #fff;
  padding: 8px 12px;
  font-size: 24px;
  font-weight: bold;
  border-radius: 6px;
  min-width: 50px;
  text-align: center;
}

.time-box .unit {
  color: #fff;
  font-size: 12px;
  margin-top: 5px;
}

.countdown-display .sep {
  color: #fff;
  font-size: 24px;
  font-weight: bold;
  padding: 0 5px;
}

/* 数量选择 */
.quantity-section {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.quantity-section .label {
  color: #606266;
}

/* 抢购按钮 */
.action-section {
  text-align: center;
}

.seckill-button {
  width: 100%;
  height: 50px;
  font-size: 18px;
  font-weight: bold;
  background: linear-gradient(135deg, #f56c6c, #f89898);
  border: none;
}

.seckill-button:hover:not(:disabled) {
  background: linear-gradient(135deg, #e6a23c, #f5c861);
}

.tip {
  margin-top: 10px;
  color: #909399;
  font-size: 13px;
}

/* 结果弹窗 */
.result-modal {
  text-align: center;
  padding: 20px 0;
}

.result-icon {
  font-size: 64px;
  margin-bottom: 15px;
}

.result-icon.SUCCESS {
  color: #67c23a;
}

.result-icon.FAILED {
  color: #f56c6c;
}

.result-icon.QUEUING {
  color: #409eff;
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.result-title {
  font-size: 20px;
  margin-bottom: 10px;
}

.result-message {
  color: #606266;
  margin-bottom: 5px;
}

.result-tip {
  color: #909399;
  font-size: 13px;
  margin-top: 10px;
}

/* 响应式 */
@media (max-width: 900px) {
  .detail-content {
    grid-template-columns: 1fr;
  }
  
  .product-right {
    position: static;
  }
}
</style>