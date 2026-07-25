<template>
  <div class="pay-page">
    <NavBar />
    <el-main>
      <div class="pay-container">
        <div class="pay-header">
          <h2>订单支付</h2>
        </div>
        <el-card v-if="order" class="order-info">
          <h3>订单信息</h3>
          <el-descriptions :column="2">
            <el-descriptions-item label="订单编号">{{ order.orderSn }}</el-descriptions-item>
            <el-descriptions-item label="订单金额">¥{{ order.totalAmount }}</el-descriptions-item>
            <el-descriptions-item label="订单状态">{{ getStatusText(order.status) }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ order.createTime }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
        <el-card class="pay-method">
          <h3>选择支付方式</h3>
          <el-radio-group v-model="payMethod">
            <el-radio label="mock">模拟支付</el-radio>
            <el-radio label="alipay">支付宝支付</el-radio>
          </el-radio-group>
          <el-button type="primary" @click="handlePay" :loading="loading" style="width: 100%; margin-top: 20px;">
            立即支付
          </el-button>
        </el-card>
        <div v-if="alipayForm" v-html="alipayForm" class="alipay-form"></div>
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { getOrderInfo, mockPay, alipay } from '../../api/pay'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const order = ref(null)
const payMethod = ref('mock')
const loading = ref(false)
const alipayForm = ref('')

const statusMap = {
  'PENDING': '待支付',
  'PAID': '已支付',
  'SHIPPED': '已发货',
  'COMPLETED': '已完成',
  'CANCELLED': '已取消'
}

function getStatusText(status) {
  return statusMap[status] || status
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
  } catch (error) {
    console.error('加载订单信息失败:', error)
    ElMessage.error('加载订单信息失败')
  }
}

async function handlePay() {
  if (!order.value) return
  
  if (order.value.status !== 'PENDING') {
    ElMessage.warning('该订单状态不支持支付')
    return
  }
  
  loading.value = true
  try {
    if (payMethod.value === 'mock') {
      await mockPay(order.value.orderSn)
      ElMessage.success('支付成功')
      router.push({
        path: '/pay/result',
        query: {
          orderSn: order.value.orderSn,
          tradeNo: 'MOCK' + Date.now(),
          tradeStatus: 'SUCCESS'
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
</script>

<style scoped>
.pay-page {
  min-height: 100vh;
}

.pay-container {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
}

.pay-header {
  margin-bottom: 20px;
}

.pay-header h2 {
  font-size: 24px;
  font-weight: bold;
}

.order-info {
  margin-bottom: 20px;
}

.order-info h3,
.pay-method h3 {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
}

.alipay-form {
  display: none;
}
</style>
