<template>
  <div class="product-manage">
    <div class="page-header">
      <h2>商品管理</h2>
      <el-button type="primary" @click="openCreateModal">新增商品</el-button>
    </div>
    <div class="search-bar">
      <el-input v-model="searchKeyword" placeholder="搜索商品名称/分类" class="search-input" @keyup.enter="loadProducts" />
      <el-select v-model="statusFilter" placeholder="筛选状态">
        <el-option label="全部" value="" />
        <el-option label="上架" value="ON_SHELF" />
        <el-option label="下架" value="OFF_SHELF" />
      </el-select>
      <el-button type="primary" @click="loadProducts">搜索</el-button>
    </div>
    <el-table :data="productList" border>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="商品名称" min-width="200" />
      <el-table-column label="商品图片" width="100">
        <template #default="scope">
          <img :src="scope.row.image" :alt="scope.row.name" class="product-image" />
        </template>
      </el-table-column>
      <el-table-column prop="price" label="价格" width="100">
        <template #default="scope">¥{{ scope.row.price }}</template>
      </el-table-column>
      <el-table-column prop="stock" label="库存" width="100" />
      <el-table-column prop="category" label="分类" width="100" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === 'ON_SHELF' ? 'success' : 'danger'">
            {{ scope.row.status === 'ON_SHELF' ? '上架' : '下架' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250">
        <template #default="scope">
          <el-button type="primary" link @click="openEditModal(scope.row)">编辑</el-button>
          <el-button type="primary" link @click="handleStatus(scope.row)">
            {{ scope.row.status === 'ON_SHELF' ? '下架' : '上架' }}
          </el-button>
          <el-button type="primary" danger link @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        @current-change="loadProducts"
        layout="total, prev, pager, next"
      />
    </div>
    <el-dialog :title="isEdit ? '编辑商品' : '新增商品'" :visible.sync="modalVisible" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="商品价格" prop="price">
          <el-input-number v-model="form.price" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="商品库存" prop="stock">
          <el-input-number v-model="form.stock" :min="0" />
        </el-form-item>
        <el-form-item label="商品分类" prop="category">
          <el-input v-model="form.category" placeholder="请输入商品分类" />
        </el-form-item>
        <el-form-item label="商品图片" prop="image">
          <el-input v-model="form.image" placeholder="请输入图片URL" />
        </el-form-item>
        <el-form-item label="商品描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="modalVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import {
  getProductList,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStatus
} from '../../api/admin'
import { ElMessage, ElMessageBox } from 'element-plus'

const productList = ref([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchKeyword = ref('')
const statusFilter = ref('')
const modalVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)

const form = reactive({
  id: '',
  name: '',
  price: 0,
  stock: 0,
  category: '',
  image: '',
  description: ''
})

const rules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  price: [{ required: true, message: '请输入商品价格', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入商品库存', trigger: 'blur' }]
}

async function loadProducts() {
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
    const data = await getProductList(params)
    productList.value = data.list || []
    total.value = data.total || 0
  } catch (error) {
    console.error('加载商品列表失败:', error)
  }
}

function openCreateModal() {
  isEdit.value = false
  form.id = ''
  form.name = ''
  form.price = 0
  form.stock = 0
  form.category = ''
  form.image = ''
  form.description = ''
  modalVisible.value = true
}

function openEditModal(row) {
  isEdit.value = true
  form.id = row.id
  form.name = row.name
  form.price = row.price
  form.stock = row.stock
  form.category = row.category
  form.image = row.image
  form.description = row.description
  modalVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitLoading.value = true
    try {
      if (isEdit.value) {
        await updateProduct(form)
        ElMessage.success('编辑成功')
      } else {
        await createProduct(form)
        ElMessage.success('创建成功')
      }
      modalVisible.value = false
      loadProducts()
    } catch (error) {
      console.error('操作失败:', error)
    } finally {
      submitLoading.value = false
    }
  })
}

async function handleStatus(row) {
  try {
    await updateProductStatus({
      id: row.id,
      status: row.status === 'ON_SHELF' ? 'OFF_SHELF' : 'ON_SHELF'
    })
    ElMessage.success('状态更新成功')
    loadProducts()
  } catch (error) {
    console.error('更新状态失败:', error)
  }
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确定删除该商品吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
  
  try {
    await deleteProduct(row.id)
    ElMessage.success('删除成功')
    loadProducts()
  } catch (error) {
    console.error('删除失败:', error)
  }
}

onMounted(() => {
  loadProducts()
})
</script>

<style scoped>
.product-manage {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.product-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  padding: 20px;
}
</style>
