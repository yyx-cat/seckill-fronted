<template>
  <div class="pay-page">
    <NavBar />
    <el-main>
      <div class="pay-container">
        <!-- 支付倒计时提示 -->
        <el-alert 
          v-if="order && order.status === 1" 
          type="warning" 
          :closable="false"
          show-icon
          class="countdown-alert"
        >
          <template #title>
            订单将在 <strong>{{ countdown }}</strong> 后自动取消，请尽快完成支付
          </template>
        </el-alert>

        <el-card v-if="order" class="order-info">
          <h3>订单信息</h3>
          <el-descriptions :column="2">
            <el-descriptions-item label="订单编号">{{ order.orderSn }}</el-descriptions-item>
            <el-descriptions-item label="订单金额">
              <span class="amount">¥{{ order.totalAmount }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="订单状态">{{ getStatusText(order.status) }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ order.createTime }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card class="pay-method">
          <h3>选择支付方式</h3>
          <el-radio-group v-model="payMethod">
            <el-radio label="mock">
              <div class="pay-option">
                <span class="pay-name">模拟支付</span>
                <span class="pay-desc">测试用，点击即支付成功</span>
              </div>
            </el-radio>
            <el-radio label="alipay">
              <div class="pay-option">
                <span class="pay-name">支付宝支付</span>
                <span class="pay-desc">跳转到支付宝完成支付</span>
              </div>
            </el-radio>
          </el-radio-group>
          <el-button 
            type="primary" 
            @click="handlePay" 
            :loading="loading"
            :disabled="order?.status !== 1 || isExpired"
            class="pay-btn"
          >
            {{ isExpired ? '订单已超时' : '立即支付' }}
          </el-button>
        </el-card>

        <div v-if="alipayForm" v-html="alipayForm" class="alipay-form"></div>
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { getOrderInfo, mockPay, alipay } from '../../api/pay'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const order = ref(null)
const payMethod = ref('mock')
const loading = ref(false)
const alipayForm = ref('')
const countdown = ref('30:00')
const isExpired = ref(false)

let countdownTimer = null

const statusMap = {
  0: '已取消',
  1: '待支付',
  2: '已支付',
  3: '已发货',
  4: '已完成'
}

function getStatusText(status) {
  return statusMap[status] || status
}

function startCountdown(createTime) {
  if (!createTime) return
  
  const orderCreateTime = new Date(createTime).getTime()
  const expireTime = orderCreateTime + 30 * 60 * 1000 // 30分钟
  let remaining = expireTime - Date.now()
  
  if (remaining <= 0) {
    isExpired.value = true
    countdown.value = '00:00'
    return
  }
  
  updateCountdown(remaining)
  
  countdownTimer = setInterval(() => {
    remaining = expireTime - Date.now()
    if (remaining <= 0) {
      isExpired.value = true
      countdown.value = '00:00'
      stopCountdown()
      ElMessageBox.alert('订单已超时自动取消，请重新下单', '订单超时', {
        callback: () => {
          router.push('/orders')
        }
      })
    } else {
      updateCountdown(remaining)
    }
  }, 1000)
}

function updateCountdown(ms) {
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  countdown.value = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function stopCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
}

async function loadOrder() {
  const orderSn = route.query.orderSn
  if (!orderSn) {
    ElMessage.error('订单编号不能为空')
    router.push('/orders')
    return
  }
  
  try {
    order.value = await getOrderInfo(orderSn)
    
    if (order.value.status === 1) {
      startCountdown(order.value.createTime)
    }
  } catch (error) {
    console.error('加载订单信息失败:', error)
    ElMessage.error('加载订单信息失败')
  }
}

async function handlePay() {
  if (!order.value) return
  
  if (order.value.status !== 1) {
    ElMessage.warning('该订单状态不支持支付')
    return
  }
  
  if (isExpired.value) {
    ElMessage.warning('订单已超时，请重新下单')
    return
  }
  
  loading.value = true
  try {
    if (payMethod.value === 'mock') {
      await mockPay(order.value.orderSn)
      ElMessage.success('支付成功')
      stopCountdown()
      router.push({
        path: '/pay/result',
        query: {
          orderSn: order.value.orderSn,
          out_trade_no: order.value.orderSn,
          trade_status: 'SUCCESS'
        }
      })
    } else {
      const html = await alipay(order.value.orderSn)
      alipayForm.value = html
      setTimeout(() => {
        const form = document.querySelector('.alipay-form form')
        if (form) {
          form.submit()
        }
      }, 500)
    }
  } catch (error) {
    console.error('支付失败:', error)
    ElMessage.error('支付失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadOrder()
})

onUnmounted(() => {
  stopCountdown()
})
</script>

<style scoped>
.pay-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.pay-container {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
}

.countdown-alert {
  margin-bottom: 20px;
}

.order-info {
  margin-bottom: 20px;
}

.order-info h3 {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
}

.amount {
  color: #f56c6c;
  font-size: 20px;
  font-weight: bold;
}

.pay-method {
  margin-bottom: 20px;
}

.pay-method h3 {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
}

.pay-option {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.pay-name {
  font-weight: 500;
}

.pay-desc {
  font-size: 12px;
  color: #909399;
}

.pay-btn {
  width: 100%;
  margin-top: 20px;
  font-size: 16px;
  height: 50px;
}

.alipay-form {
  display: none;
}
</style>
