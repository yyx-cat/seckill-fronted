<template>
  <div class="order-manage">
    <div class="page-header">
      <h2>订单管理</h2>
    </div>
    <div class="search-bar">
      <el-input v-model="searchKeyword" placeholder="搜索订单号/用户名" class="search-input" @keyup.enter="loadOrders" />
      <el-select v-model="statusFilter" placeholder="筛选状态">
        <el-option label="全部" value="" />
        <el-option label="待支付" value="PENDING" />
        <el-option label="已支付" value="PAID" />
        <el-option label="待发货" value="SHIPPING" />
        <el-option label="已发货" value="SHIPPED" />
        <el-option label="已完成" value="COMPLETED" />
        <el-option label="已取消" value="CANCELLED" />
      </el-select>
      <el-button type="primary" @click="loadOrders">搜索</el-button>
    </div>
    <el-table :data="orderList" border>
      <el-table-column prop="orderSn" label="订单号" min-width="180">
        <template #default="scope">
          <el-button type="primary" link @click="viewDetail(scope.row.orderSn)">{{ scope.row.orderSn }}</el-button>
        </template>
      </el-table-column>
      <el-table-column prop="username" label="用户名" width="120" />
      <el-table-column label="商品" min-width="200">
        <template #default="scope">
          <span>{{ scope.row.items.map(item => item.name).join(', ') }}</span>
        </template>
      </el-table-column>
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
      <el-table-column label="收货地址" min-width="200">
        <template #default="scope">
          <span>{{ scope.row.address.name }} {{ scope.row.address.phone }} {{ scope.row.address.address }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="下单时间" width="180" />
      <el-table-column label="操作" width="120">
        <template #default="scope">
          <el-button type="primary" link v-if="scope.row.status === 'SHIPPING'" @click="openShipModal(scope.row)">
            发货
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        @current-change="loadOrders"
        layout="total, prev, pager, next"
      />
    </div>
    <el-dialog title="发货" :visible.sync="shipModalVisible" width="400px">
      <el-form :model="shipForm" :rules="shipRules" ref="shipFormRef" label-width="80px">
        <el-form-item label="物流公司" prop="logisticsCompany">
          <el-input v-model="shipForm.logisticsCompany" placeholder="请输入物流公司" />
        </el-form-item>
        <el-form-item label="物流单号" prop="logisticsNo">
          <el-input v-model="shipForm.logisticsNo" placeholder="请输入物流单号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="shipModalVisible = false">取消</el-button>
        <el-button type="primary" @click="handleShip" :loading="shipLoading">确定</el-button>
      </template>
    </el-dialog>
    <el-dialog title="订单详情" :visible.sync="detailModalVisible" width="600px">
      <el-descriptions v-if="orderDetail" :column="2">
        <el-descriptions-item label="订单编号">{{ orderDetail.orderSn }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">¥{{ orderDetail.totalAmount }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">{{ getStatusText(orderDetail.status) }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ orderDetail.createTime }}</el-descriptions-item>
        <el-descriptions-item label="收货人" :span="2">
          {{ orderDetail.address.name }} {{ orderDetail.address.phone }}
        </el-descriptions-item>
        <el-descriptions-item label="收货地址" :span="2">{{ orderDetail.address.address }}</el-descriptions-item>
      </el-descriptions>
      <h4 style="margin-top: 20px;">商品清单</h4>
      <el-table :data="orderDetail?.items" border>
        <el-table-column prop="name" label="商品名称" />
        <el-table-column prop="price" label="单价">
          <template #default="scope">¥{{ scope.row.price }}</template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" />
        <el-table-column label="小计">
          <template #default="scope">¥{{ scope.row.price * scope.row.quantity }}</template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getOrderList, shipOrder, getOrderDetail } from '../../api/admin'
import { ElMessage } from 'element-plus'

const orderList = ref([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchKeyword = ref('')
const statusFilter = ref('')
const shipModalVisible = ref(false)
const detailModalVisible = ref(false)
const shipLoading = ref(false)
const shipFormRef = ref(null)
const orderDetail = ref(null)
const currentOrderSn = ref('')

const shipForm = reactive({
  logisticsCompany: '',
  logisticsNo: ''
})

const shipRules = {
  logisticsCompany: [{ required: true, message: '请输入物流公司', trigger: 'blur' }],
  logisticsNo: [{ required: true, message: '请输入物流单号', trigger: 'blur' }]
}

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

async function loadOrders() {
  try {
    const params = {
      page: page.value,
      pageSize: page.value
    }
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    const data = await getOrderList(params)
    orderList.value = data.list || []
    total.value = data.total || 0
  } catch (error) {
    console.error('加载订单列表失败:', error)
  }
}

function openShipModal(row) {
  currentOrderSn.value = row.orderSn
  shipForm.logisticsCompany = ''
  shipForm.logisticsNo = ''
  shipModalVisible.value = true
}

async function handleShip() {
  if (!shipFormRef.value) return
  
  await shipFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    shipLoading.value = true
    try {
      await shipOrder({
        orderSn: currentOrderSn.value,
        logisticsCompany: shipForm.logisticsCompany,
        logisticsNo: shipForm.logisticsNo
      })
      ElMessage.success('发货成功')
      shipModalVisible.value = false
      loadOrders()
    } catch (error) {
      console.error('发货失败:', error)
    } finally {
      shipLoading.value = false
    }
  })
}

async function viewDetail(orderSn) {
  try {
    orderDetail.value = await getOrderDetail(orderSn)
    detailModalVisible.value = true
  } catch (error) {
    console.error('查看订单详情失败:', error)
  }
}

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.order-manage {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 24px;
  font-weight: bold;
}

.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  padding: 20px;
}
</style>
