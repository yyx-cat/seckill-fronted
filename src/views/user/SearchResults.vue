<template>
  <div class="search-page">
    <NavBar />
    <el-main>
      <div class="search-container">
        <div class="search-header">
          <h2>搜索结果</h2>
          <span v-if="keyword" class="keyword-hint">
            关键词"<strong>{{ keyword }}</strong>"共找到 <strong>{{ total }}</strong> 个商品
          </span>
        </div>

        <div class="search-bar">
          <el-input 
            v-model="searchKeyword" 
            placeholder="输入商品名称或描述搜索"
            size="large"
            @keyup.enter="doSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button type="primary" size="large" @click="doSearch">搜索</el-button>
        </div>

        <div class="filter-bar">
          <span class="filter-label">排序方式：</span>
          <el-radio-group v-model="sortBy" @change="loadResults">
            <el-radio label="default">综合</el-radio>
            <el-radio label="price-asc">价格从低到高</el-radio>
            <el-radio label="price-desc">价格从高到低</el-radio>
          </el-radio-group>
        </div>

        <div class="product-result-list" v-loading="loading">
          <el-row :gutter="20" v-if="productList.length > 0">
            <el-col 
              v-for="product in productList" 
              :key="product.id" 
              :span="6"
              class="product-col"
            >
              <el-card class="product-card" @click="goDetail(product.id)">
                <div class="product-image">
                  <img :src="product.image" :alt="product.name" />
                </div>
                <div class="product-info">
                  <h4 class="product-name">{{ product.name }}</h4>
                  <p class="product-desc" v-if="product.description">{{ product.description }}</p>
                  <div class="product-bottom">
                    <span class="price">¥{{ product.price }}</span>
                    <span class="stock">库存：{{ product.stock }}</span>
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>

          <el-empty v-else-if="!loading" description="没有找到相关商品" />
        </div>

        <div class="pagination-container" v-if="total > pageSize">
          <el-pagination
            v-model:current-page="page"
            v-model:page-size="pageSize"
            :total="total"
            @current-change="loadResults"
            layout="total, prev, pager, next"
          />
        </div>
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { searchProducts } from '../../api/product'
import { Search } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const keyword = ref('')
const searchKeyword = ref('')
const sortBy = ref('default')
const productList = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(12)
const loading = ref(false)

function getSearchParams() {
  const params = {
    page: page.value,
    pageSize: pageSize.value,
    keyword: keyword.value
  }
  
  if (sortBy.value === 'price-asc') {
    params.sortBy = 'price'
    params.sortOrder = 'asc'
  } else if (sortBy.value === 'price-desc') {
    params.sortBy = 'price'
    params.sortOrder = 'desc'
  }
  
  return params
}

async function loadResults() {
  if (!keyword.value) {
    productList.value = []
    total.value = 0
    return
  }
  
  loading.value = true
  try {
    const data = await searchProducts(getSearchParams())
    productList.value = data.list || data || []
    total.value = data.total || productList.value.length
  } catch (error) {
    console.error('搜索失败:', error)
  } finally {
    loading.value = false
  }
}

function doSearch() {
  if (!searchKeyword.value.trim()) return
  
  keyword.value = searchKeyword.value.trim()
  page.value = 1
  router.push({
    path: '/search',
    query: { keyword: keyword.value }
  })
  loadResults()
}

function goDetail(id) {
  router.push(`/product/${id}`)
}

onMounted(() => {
  const queryKeyword = route.query.keyword
  if (queryKeyword) {
    keyword.value = queryKeyword
    searchKeyword.value = queryKeyword
    loadResults()
  }
})
</script>

<style scoped>
.search-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.search-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.search-header {
  margin-bottom: 20px;
}

.search-header h2 {
  font-size: 22px;
  margin-bottom: 10px;
}

.keyword-hint {
  color: #606266;
  font-size: 14px;
}

.keyword-hint strong {
  color: #f56c6c;
}

.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.search-bar .el-input {
  flex: 1;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background: #fff;
  border-radius: 4px;
}

.filter-label {
  color: #606266;
  font-weight: 500;
}

.product-result-list {
  min-height: 300px;
}

.product-col {
  margin-bottom: 20px;
}

.product-card {
  cursor: pointer;
  transition: box-shadow 0.3s, transform 0.3s;
}

.product-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-3px);
}

.product-image {
  height: 180px;
  overflow: hidden;
  margin-bottom: 10px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  padding: 0 5px;
}

.product-name {
  font-size: 14px;
  margin-bottom: 5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-desc {
  font-size: 12px;
  color: #909399;
  margin-bottom: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  color: #f56c6c;
  font-size: 18px;
  font-weight: bold;
}

.stock {
  font-size: 12px;
  color: #909399;
}

.pagination-container {
  display: flex;
  justify-content: center;
  padding: 30px 0;
}
</style>
