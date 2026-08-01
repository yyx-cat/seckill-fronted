<template>
  <div class="pay-result-page">
    <NavBar />
    <el-main>
      <div class="result-container">
        <div class="result-icon" :class="isSuccess ? 'success' : 'failed'">
          <el-icon v-if="isSuccess"><CircleCheckFilled /></el-icon>
          <el-icon v-else><CircleCloseFilled /></el-icon>
        </div>
        <h2>{{ isSuccess ? '支付成功' : '支付失败' }}</h2>
        <p class="result-desc">{{ isSuccess ? '您的订单已成功支付' : '支付失败，请重试' }}</p>
        
        <el-card class="order-info" v-if="orderSn">
          <el-descriptions :column="2">
            <el-descriptions-item label="订单编号">{{ orderSn }}</el-descriptions-item>
            <el-descriptions-item label="交易号">{{ tradeNo }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
        
        <div class="action-buttons">
          <el-button type="primary" @click="goOrderList">查看订单</el-button>
          <el-button @click="goHome">返回首页</el-button>
        </div>
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { CircleCheckFilled, CircleCloseFilled } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const orderSn = route.query.orderSn
const tradeNo = route.query.tradeNo
const tradeStatus = route.query.tradeStatus

const isSuccess = computed(() => tradeStatus === 'TRADE_SUCCESS' || tradeStatus === 'TRADE_FINISHED')

function goOrderList() {
  router.push('/orders')
}

function goHome() {
  router.push('/')
}
</script>

<style scoped>
.pay-result-page {
  min-height: 100vh;
}

.result-container {
  text-align: center;
  padding: 60px 20px;
}

.result-icon {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 30px;
  font-size: 60px;
}

.result-icon.success {
  background: #f0f9eb;
  color: #67c23a;
}

.result-icon.failed {
  background: #fef0f0;
  color: #f56c6c;
}

.result-container h2 {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 15px;
}

.result-desc {
  font-size: 16px;
  color: #909399;
  margin-bottom: 30px;
}

.order-info {
  max-width: 400px;
  margin: 0 auto 30px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.action-buttons .el-button {
  width: 150px;
}
</style>
