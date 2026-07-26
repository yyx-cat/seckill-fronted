<template>
  <div class="dashboard">
    <h2>控制台</h2>
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon orders">
            <el-icon><Document /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-value">{{ stats.totalOrders }}</p>
            <p class="stat-label">总订单数</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon products">
            <el-icon><ShoppingBag /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-value">{{ stats.totalProducts }}</p>
            <p class="stat-label">商品总数</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon pending">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-value">{{ stats.pendingOrders }}</p>
            <p class="stat-label">待发货订单</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon revenue">
            <el-icon><Wallet /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-value">¥{{ stats.totalRevenue }}</p>
            <p class="stat-label">总销售额</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <div style="margin-top: 20px;">
      <el-card>
        <h3>最近订单</h3>
        <el-table :data="recentOrders" border>
          <el-table-column prop="orderSn" label="订单号" min-width="180" />
          <el-table-column prop="username" label="用户名" width="120" />
          <el-table-column prop="totalAmount" label="金额" width="100">
            <template #default="scope">¥{{ scope.row.totalAmount }}</template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getStatusTagType(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="下单时间" width="180" />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getOrderList } from '../../api/admin'
import { Document, ShoppingBag, Clock, Wallet } from '@element-plus/icons-vue'

const stats = ref({
  totalOrders: 0,
  totalProducts: 0,
  pendingOrders: 0,
  totalRevenue: 0
})

const recentOrders = ref([])

const statusMap = {
  'PENDING': '待支付',
  'PAID': '已支付',
  'SHIPPING': '待发货',
  'SHIPPED': '已发货',
  'COMPLETED': '已完成',
  'CANCELLED': '已取消'
}

const statusTagType = {
  'PENDING': 'warning',
  'PAID': '',
  'SHIPPING': 'info',
  'SHIPPED': '',
  'COMPLETED': 'success',
  'CANCELLED': 'danger'
}

function getStatusText(status) {
  return statusMap[status] || status
}

function getStatusTagType(status) {
  return statusTagType[status] || ''
}

async function loadStats() {
  try {
    const data = await getOrderList({ page: 1, pageSize: 5 })
    recentOrders.value = data.list || []
    stats.value = {
      totalOrders: data.total || 0,
      totalProducts: 0,
      pendingOrders: (data.list || []).filter(o => o.status === 'SHIPPING').length,
      totalRevenue: (data.list || []).reduce((sum, o) => sum + o.totalAmount, 0)
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.dashboard h2 {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 28px;
}

.stat-icon.orders {
  background: #e6f7ff;
  color: #1890ff;
}

.stat-icon.products {
  background: #f6ffed;
  color: #52c41a;
}

.stat-icon.pending {
  background: #fff7e6;
  color: #fa8c16;
}

.stat-icon.revenue {
  background: #fff0f6;
  color: #eb2f96;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}
</style>
