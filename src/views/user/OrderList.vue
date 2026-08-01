<template>
  <div class="order-list-page">
    <NavBar />
    <el-main>
      <div class="order-container">
        <div class="order-header">
          <h2>我的订单</h2>
          <el-radio-group v-model="statusFilter">
            <el-radio :label="'ALL'">全部</el-radio>
            <el-radio :label="1">待支付</el-radio>
            <el-radio :label="2">已支付</el-radio>
            <el-radio :label="3">已发货</el-radio>
            <el-radio :label="4">已完成</el-radio>
          </el-radio-group>
        </div>
        <div class="order-list">
          <el-card v-for="order in orderList" :key="order.orderSn" class="order-card">
            <div class="order-header-row">
              <span class="order-sn" @click="goDetail(order.orderSn)">订单编号：{{ order.orderSn }}</span>
              <el-tag :type="getStatusTagType(order.status)">
                {{ getStatusText(order.status) }}
              </el-tag>
            </div>
            <div class="order-items">
              <div class="order-item" v-for="item in order.items" :key="item.productId">
                <img :src="item.image" :alt="item.name" class="item-image" />
                <div class="item-info">
                  <h4>{{ item.name }}</h4>
                  <p class="item-price">¥{{ item.price }}</p>
                  <p class="item-quantity">数量：{{ item.quantity }}</p>
                </div>
              </div>
            </div>
            <div class="order-footer">
              <div class="order-address">
                <el-icon><MapLocation /></el-icon>
                <span>{{ order.receiverName }} {{ order.receiverPhone }} {{ order.address }}</span>
              </div>
              <div class="order-actions">
                <span class="total-price">合计：¥{{ order.totalAmount }}</span>
                <el-button 
                  v-if="order.status === 1" 
                  type="primary" 
                  @click="handlePay(order.orderSn)"
                >
                  去支付
                </el-button>
                <el-button 
                  v-if="order.status === 1"
                  @click="handleCancel(order.orderSn)"
                >
                  取消订单
                </el-button>
                <el-button 
                  v-if="order.status === 3" 
                  @click="handleConfirm(order.orderSn)"
                >
                  确认收货
                </el-button>
                <el-button 
                  type="primary" 
                  link 
                  @click="goDetail(order.orderSn)"
                >
                  查看详情
                </el-button>
              </div>
            </div>
          </el-card>
        </div>
        <el-empty v-if="orderList.length === 0" description="暂无订单" />
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="page"
            v-model:page-size="pageSize"
            :total="total"
            @current-change="loadOrders"
            layout="total, prev, pager, next"
          />
        </div>
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { getOrderList, confirmDelivery, cancelOrder } from '../../api/order'
import { MapLocation } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const orderList = ref([])
const statusFilter = ref('ALL')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const statusMap = {
  0: '已取消',
  1: '待支付',
  2: '已支付',
  3: '已发货',
  4: '已完成'
}

const statusTagType = {
  0: 'danger',
  1: 'warning',
  2: '',
  3: 'info',
  4: 'success'
}

function getStatusText(status) {
  return statusMap[status] || status
}

function getStatusTagType(status) {
  return statusTagType[status] || ''
}

async function loadOrders() {
  try {
    const params = {
      page: page.value,
      pageSize: pageSize.value
    }
    if (statusFilter.value !== 'ALL') {
      params.status = statusFilter.value
    }
    const data = await getOrderList(params)
    orderList.value = data.list || []
    total.value = data.total || 0
  } catch (error) {
    console.error('加载订单列表失败:', error)
  }
}

function goDetail(orderSn) {
  router.push(`/order/${orderSn}`)
}

function handlePay(orderSn) {
  router.push({
    path: '/pay',
    query: { orderSn }
  })
}

async function handleCancel(orderSn) {
  await ElMessageBox.confirm(
    '确定要取消该订单吗？',
    '取消订单确认',
    {
      confirmButtonText: '确定取消',
      cancelButtonText: '我再想想',
      type: 'warning'
    }
  )
  
  try {
    await cancelOrder(orderSn)
    ElMessage.success('订单已取消')
    loadOrders()
  } catch (error) {
    console.error('取消订单失败:', error)
  }
}

async function handleConfirm(orderSn) {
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
    await confirmDelivery(orderSn)
    ElMessage.success('已确认收货')
    loadOrders()
  } catch (error) {
    console.error('确认收货失败:', error)
    ElMessage.error('确认收货失败')
  }
}

watch(statusFilter, () => {
  page.value = 1
  loadOrders()
})

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.order-list-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.order-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: #fff;
  padding: 15px 20px;
  border-radius: 8px;
}

.order-header h2 {
  font-size: 20px;
  font-weight: bold;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.order-card {
  transition: box-shadow 0.3s;
}

.order-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.order-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}

.order-sn {
  font-size: 14px;
  color: #409eff;
  cursor: pointer;
}

.order-sn:hover {
  text-decoration: underline;
}

.order-items {
  margin-bottom: 15px;
}

.order-item {
  display: flex;
  gap: 15px;
  margin-bottom: 10px;
}

.order-item:last-child {
  margin-bottom: 0;
}

.item-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.item-info {
  flex: 1;
}

.item-info h4 {
  font-size: 14px;
  margin-bottom: 5px;
}

.item-price {
  font-size: 16px;
  color: #f56c6c;
  font-weight: bold;
  margin-bottom: 5px;
}

.item-quantity {
  font-size: 12px;
  color: #909399;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
}

.order-address {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #909399;
  flex: 1;
}

.order-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.total-price {
  font-size: 18px;
  color: #f56c6c;
  font-weight: bold;
  margin-right: 10px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  padding: 20px;
}
</style>
