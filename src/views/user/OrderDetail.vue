<template>
  <div class="order-detail-page">
    <NavBar />
    <el-main>
      <div class="detail-container">
        <div class="page-header">
          <el-button @click="goBack">返回</el-button>
          <h2>订单详情</h2>
        </div>

        <div v-loading="loading">
          <template v-if="orderInfo">
            <!-- 订单状态卡片 -->
            <el-card class="status-card">
              <div class="status-section">
                <div class="status-icon" :class="getStatusClass(orderInfo.status)">
                  <el-icon><component :is="getStatusIcon(orderInfo.status)" /></el-icon>
                </div>
                <div class="status-info">
                  <h3>{{ getStatusText(orderInfo.status) }}</h3>
                  <p>{{ getStatusDesc(orderInfo.status) }}</p>
                </div>
                <div class="status-actions" v-if="orderInfo.status === 1">
                  <el-button type="primary" @click="goPay">去支付</el-button>
                  <el-button @click="handleCancel">取消订单</el-button>
                </div>
                <div class="status-actions" v-else-if="orderInfo.status === 3">
                  <el-button type="primary" @click="handleConfirm">确认收货</el-button>
                </div>
                <div class="status-actions" v-else-if="orderInfo.status === 4">
                  <el-button type="primary" @click="handleRefund">申请退款</el-button>
                </div>
              </div>
            </el-card>

            <!-- 收货信息 -->
            <el-card class="info-card">
              <template #header>
                <div class="card-header">
                  <el-icon><Location /></el-icon>
                  <span>收货信息</span>
                </div>
              </template>
              <el-descriptions :column="2">
                <el-descriptions-item label="收货人">{{ orderInfo.receiverName }}</el-descriptions-item>
                <el-descriptions-item label="联系电话">{{ orderInfo.receiverPhone }}</el-descriptions-item>
                <el-descriptions-item label="收货地址" :span="2">{{ orderInfo.address }}</el-descriptions-item>
              </el-descriptions>
            </el-card>

            <!-- 商品清单 -->
            <el-card class="info-card">
              <template #header>
                <div class="card-header">
                  <el-icon><Goods /></el-icon>
                  <span>商品清单</span>
                </div>
              </template>
              <div class="product-list">
                <div class="product-item" v-for="item in orderInfo.items" :key="item.productId">
                  <img :src="item.image" :alt="item.name" class="product-image" />
                  <div class="product-info">
                    <h4>{{ item.name }}</h4>
                    <p class="product-desc">{{ item.description || '商品描述' }}</p>
                  </div>
                  <div class="product-price">
                    <span class="price">¥{{ item.price }}</span>
                    <span class="quantity">× {{ item.quantity }}</span>
                  </div>
                  <div class="subtotal">
                    ¥{{ (item.price * item.quantity).toFixed(2) }}
                  </div>
                </div>
              </div>
            </el-card>

            <!-- 金额汇总 -->
            <el-card class="info-card">
              <template #header>
                <div class="card-header">
                  <el-icon><Money /></el-icon>
                  <span>金额信息</span>
                </div>
              </template>
              <div class="amount-summary">
                <div class="amount-row">
                  <span>商品金额</span>
                  <span>¥{{ orderInfo.totalAmount }}</span>
                </div>
                <div class="amount-row">
                  <span>运费</span>
                  <span>¥0.00</span>
                </div>
                <div class="amount-row total">
                  <span>实付金额</span>
                  <span class="total-amount">¥{{ orderInfo.totalAmount }}</span>
                </div>
              </div>
            </el-card>

            <!-- 订单信息 -->
            <el-card class="info-card">
              <template #header>
                <div class="card-header">
                  <el-icon><Document /></el-icon>
                  <span>订单信息</span>
                </div>
              </template>
              <el-descriptions :column="2">
                <el-descriptions-item label="订单编号">{{ orderInfo.orderSn }}</el-descriptions-item>
                <el-descriptions-item label="下单时间">{{ orderInfo.createTime }}</el-descriptions-item>
                <el-descriptions-item label="支付时间" v-if="orderInfo.payTime">{{ orderInfo.payTime }}</el-descriptions-item>
                <el-descriptions-item label="发货时间" v-if="orderInfo.shipTime">{{ orderInfo.shipTime }}</el-descriptions-item>
                <el-descriptions-item label="收货时间" v-if="orderInfo.receiveTime">{{ orderInfo.receiveTime }}</el-descriptions-item>
                <el-descriptions-item label="支付方式" v-if="orderInfo.payMethod">{{ getPayMethodText(orderInfo.payMethod) }}</el-descriptions-item>
              </el-descriptions>
            </el-card>

            <!-- 支付信息 -->
            <el-card class="info-card" v-if="orderInfo.status >= 2 && orderInfo.status !== 0">
              <template #header>
                <div class="card-header">
                  <el-icon><Wallet /></el-icon>
                  <span>支付信息</span>
                </div>
              </template>
              <el-descriptions :column="2">
                <el-descriptions-item label="支付金额">¥{{ orderInfo.totalAmount }}</el-descriptions-item>
                <el-descriptions-item label="支付方式">{{ getPayMethodText(orderInfo.payMethod) }}</el-descriptions-item>
                <el-descriptions-item label="支付时间">{{ orderInfo.payTime || '-' }}</el-descriptions-item>
                <el-descriptions-item label="交易流水号">{{ orderInfo.transactionNo || '-' }}</el-descriptions-item>
              </el-descriptions>
            </el-card>

            <!-- 物流信息 -->
            <el-card class="info-card" v-if="orderInfo.status >= 3 && orderInfo.status !== 0">
              <template #header>
                <div class="card-header">
                  <el-icon><Van /></el-icon>
                  <span>物流信息</span>
                </div>
              </template>
              <el-descriptions :column="2">
                <el-descriptions-item label="物流公司">{{ orderInfo.logisticsCompany || '-' }}</el-descriptions-item>
                <el-descriptions-item label="物流单号">{{ orderInfo.logisticsNo || '-' }}</el-descriptions-item>
                <el-descriptions-item label="发货时间">{{ orderInfo.shipTime || '-' }}</el-descriptions-item>
                <el-descriptions-item label="物流状态">
                  <el-tag :type="orderInfo.status === 3 ? 'warning' : 'success'">
                    {{ orderInfo.status === 3 ? '运输中' : '已签收' }}
                  </el-tag>
                </el-descriptions-item>
              </el-descriptions>
            </el-card>

            <!-- 订单状态流转 -->
            <el-card class="info-card">
              <template #header>
                <div class="card-header">
                  <el-icon><Clock /></el-icon>
                  <span>订单状态流转</span>
                </div>
              </template>
              <el-timeline class="order-timeline">
                <el-timeline-item
                  v-for="(item, index) in timelineItems"
                  :key="index"
                  :timestamp="item.time"
                  :color="item.color"
                  :icon="item.icon"
                >
                  {{ item.text }}
                </el-timeline-item>
              </el-timeline>
            </el-card>
          </template>

          <el-empty v-else-if="!loading" description="订单信息不存在" />
        </div>
      </div>
    </el-main>

    <!-- 申请退款弹窗 -->
    <el-dialog v-model="showRefundDialog" title="申请退款" width="450px">
      <el-form :model="{ reason: refundReason }" label-width="80px">
        <el-form-item label="退款原因">
          <el-select v-model="refundReason" placeholder="请选择退款原因" filterable allow-create>
            <el-option 
              v-for="reason in refundReasons" 
              :key="reason" 
              :label="reason" 
              :value="reason" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="说明">
          <el-input 
            type="textarea" 
            :rows="3" 
            placeholder="请详细描述退款原因（选填）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRefundDialog = false">取消</el-button>
        <el-button type="primary" @click="submitRefund">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { getOrderDetail, cancelOrder, confirmDelivery, applyRefund } from '../../api/order'
import { 
  Location, Goods, Money, Document, Van, Wallet,
  CircleCheckFilled, CircleCloseFilled, Clock, Box, SuccessFilled
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const orderInfo = ref(null)
const loading = ref(false)

const statusMap = {
  0: { text: '已取消', desc: '订单已取消' },
  1: { text: '待支付', desc: '请尽快完成支付，超时后订单将自动取消' },
  2: { text: '已支付', desc: '订单已支付，等待商家发货' },
  3: { text: '已发货', desc: '商品已发出，请注意查收' },
  4: { text: '已完成', desc: '交易已完成，感谢您的购买' }
}

function getStatusText(status) {
  return statusMap[status]?.text || '未知状态'
}

function getStatusDesc(status) {
  return statusMap[status]?.desc || ''
}

function getStatusIcon(status) {
  const icons = {
    0: CircleCloseFilled,
    1: Clock,
    2: Box,
    3: Van,
    4: SuccessFilled
  }
  return icons[status] || Clock
}

function getStatusClass(status) {
  const classes = {
    0: 'cancelled',
    1: 'pending',
    2: 'paid',
    3: 'shipped',
    4: 'completed'
  }
  return classes[status] || ''
}

function getPayMethodText(method) {
  const map = {
    'mock': '模拟支付',
    'alipay': '支付宝',
    'wechat': '微信支付'
  }
  return map[method] || method
}

function goBack() {
  router.back()
}

function goPay() {
  router.push({
    path: '/pay',
    query: { orderSn: orderInfo.value.orderSn }
  })
}

async function handleCancel() {
  await ElMessageBox.confirm(
    '确定要取消该订单吗？取消后库存将被释放。',
    '取消订单确认',
    {
      confirmButtonText: '确定取消',
      cancelButtonText: '我再想想',
      type: 'warning'
    }
  )
  
  try {
    await cancelOrder(orderInfo.value.orderSn)
    ElMessage.success('订单已取消')
    loadOrder()
  } catch (error) {
    console.error('取消订单失败:', error)
  }
}

async function handleConfirm() {
  await ElMessageBox.confirm(
    '请确认已收到商品，确认后订单将无法修改。',
    '确认收货',
    {
      confirmButtonText: '确认已收到',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
  
  try {
    await confirmDelivery(orderInfo.value.orderSn)
    ElMessage.success('已确认收货')
    loadOrder()
  } catch (error) {
    console.error('确认收货失败:', error)
  }
}

// 退款弹窗
const showRefundDialog = ref(false)
const refundReason = ref('')
const refundReasons = ['商品质量问题', '商品与描述不符', '收到商品损坏', '其他原因']

// 订单状态流转时间线
const timelineItems = computed(() => {
  if (!orderInfo.value) return []
  
  const items = []
  const status = orderInfo.value
  
  // 下单
  items.push({
    text: '提交订单',
    time: status.createTime,
    color: '#409eff',
    icon: CircleCheckFilled
  })
  
  // 支付
  if (status.status >= 2) {
    items.push({
      text: '支付成功',
      time: status.payTime,
      color: '#409eff',
      icon: Wallet
    })
  }
  
  // 发货
  if (status.status >= 3 && status.status !== 0) {
    items.push({
      text: '商品出库',
      time: status.shipTime,
      color: '#67c23a',
      icon: Van
    })
  }
  
  // 收货完成
  if (status.status === 4) {
    items.push({
      text: '确认收货',
      time: status.receiveTime,
      color: '#67c23a',
      icon: SuccessFilled
    })
  }
  
  // 取消
  if (status.status === 0) {
    items.push({
      text: '订单已取消',
      time: status.cancelTime || '-',
      color: '#f56c6c',
      icon: CircleCloseFilled
    })
  }
  
  return items
})

function handleRefund() {
  refundReason.value = ''
  showRefundDialog.value = true
}

async function submitRefund() {
  if (!refundReason.value) {
    ElMessage.warning('请选择或填写退款原因')
    return
  }
  
  try {
    await applyRefund(orderInfo.value.orderSn, refundReason.value)
    ElMessage.success('退款申请已提交，请等待管理员审核')
    showRefundDialog.value = false
  } catch (error) {
    console.error('提交退款申请失败:', error)
  }
}

async function loadOrder() {
  const orderSn = route.query.orderSn || route.params.orderSn
  if (!orderSn) {
    ElMessage.error('订单编号不存在')
    router.push('/orders')
    return
  }
  
  loading.value = true
  try {
    orderInfo.value = await getOrderDetail(orderSn)
  } catch (error) {
    console.error('加载订单详情失败:', error)
    ElMessage.error('加载订单详情失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadOrder()
})
</script>

<style scoped>
.order-detail-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.detail-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 22px;
  font-weight: bold;
}

.status-card {
  margin-bottom: 20px;
}

.status-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.status-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 28px;
}

.status-icon.pending {
  background: #fdf6ec;
  color: #e6a23c;
}

.status-icon.paid {
  background: #ecf5ff;
  color: #409eff;
}

.status-icon.shipped {
  background: #f0f9eb;
  color: #67c23a;
}

.status-icon.completed {
  background: #f0f9eb;
  color: #67c23a;
}

.status-icon.cancelled {
  background: #fef0f0;
  color: #f56c6c;
}

.status-info {
  flex: 1;
}

.status-info h3 {
  font-size: 18px;
  margin-bottom: 5px;
}

.status-info p {
  color: #909399;
  font-size: 14px;
}

.status-actions {
  display: flex;
  gap: 10px;
}

.info-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
}

.product-list {
  width: 100%;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
}

.product-item:last-child {
  border-bottom: none;
}

.product-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.product-info {
  flex: 1;
}

.product-info h4 {
  font-size: 14px;
  margin-bottom: 5px;
}

.product-desc {
  color: #909399;
  font-size: 12px;
  margin: 0;
}

.product-price {
  text-align: center;
  min-width: 80px;
}

.product-price .price {
  color: #f56c6c;
  font-weight: bold;
}

.product-price .quantity {
  display: block;
  color: #909399;
  font-size: 12px;
}

.subtotal {
  text-align: right;
  min-width: 80px;
  color: #f56c6c;
  font-weight: bold;
}

.amount-summary {
  max-width: 400px;
  margin-left: auto;
}

.amount-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px dashed #f0f0f0;
}

.amount-row:last-child {
  border-bottom: none;
}

.amount-row.total {
  font-size: 16px;
  font-weight: bold;
  padding-top: 15px;
  border-top: 2px solid #f0f0f0;
  border-bottom: none;
}

.total-amount {
  color: #f56c6c;
  font-size: 24px;
}

.order-timeline {
  padding: 10px 0;
}
</style>
