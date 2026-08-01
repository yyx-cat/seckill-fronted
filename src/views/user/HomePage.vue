<template>
  <div class="home-page">
    <NavBar />
    <el-main>
      <div class="main-content">
        <!-- 左侧分类导航 -->
        <div class="category-sidebar">
          <div class="sidebar-header">
            <el-icon><Menu /></el-icon>
            <span>商品分类</span>
          </div>
          <el-menu
            :default-active="selectedCategory"
            class="category-menu"
            @select="handleCategorySelect"
          >
            <el-menu-item index="">
              <el-icon><Grid /></el-icon>
              <span>全部商品</span>
            </el-menu-item>
            <el-menu-item
              v-for="category in categoryList"
              :key="category.id"
              :index="String(category.id)"
            >
              <el-icon><Folder /></el-icon>
              <span>{{ category.name }}</span>
            </el-menu-item>
          </el-menu>
        </div>

        <!-- 右侧商品列表 -->
        <div class="product-section">
          <!-- 筛选和排序栏 -->
          <div class="filter-bar">
            <div class="price-filter">
              <span>价格区间：</span>
              <el-input-number
                v-model="priceRange.min"
                :min="0"
                :precision="0"
                :controls="false"
                placeholder="最低价"
                size="small"
                style="width: 80px"
              />
              <span>-</span>
              <el-input-number
                v-model="priceRange.max"
                :min="0"
                :precision="0"
                :controls="false"
                placeholder="最高价"
                size="small"
                style="width: 80px"
              />
              <el-button type="primary" size="small" @click="handlePriceFilter">
                确定
              </el-button>
              <el-button 
                v-if="priceRange.min || priceRange.max" 
                size="small" 
                @click="resetPriceFilter"
              >
                清除
              </el-button>
            </div>
            
            <div class="sort-filter">
              <span>排序方式：</span>
              <el-radio-group v-model="sortBy" size="small" @change="handleSort">
                <el-radio-button value="">综合排序</el-radio-button>
                <el-radio-button value="price_asc">价格↑</el-radio-button>
                <el-radio-button value="price_desc">价格↓</el-radio-button>
                <el-radio-button value="newest">新品优先</el-radio-button>
              </el-radio-group>
            </div>
          </div>

          <!-- 筛选标签 -->
          <div class="filter-tags" v-if="hasActiveFilters">
            <el-tag
              v-if="selectedCategory && categoryName"
              closable
              @close="clearCategory"
            >
              分类：{{ categoryName }}
            </el-tag>
            <el-tag
              v-if="priceRange.min || priceRange.max"
              closable
              @close="resetPriceFilter"
            >
              价格：{{ priceRange.min || 0 }} - {{ priceRange.max || '∞' }}
            </el-tag>
            <el-button type="primary" link @click="clearAllFilters">
              清除全部
            </el-button>
          </div>

          <!-- 商品列表 -->
          <div class="product-list" v-loading="loading">
            <el-row :gutter="20">
              <el-col :span="6" v-for="product in productList" :key="product.id">
                <el-card class="product-card" @click="goDetail(product.id)">
                  <div class="product-image">
                    <img :src="product.image" :alt="product.name" />
                  </div>
                  <div class="product-info">
                    <h3 class="product-name">{{ product.name }}</h3>
                    <p class="product-price">¥{{ product.price }}</p>
                    <p class="product-stock" :class="{ 'low-stock': product.stock < 10 }">
                      库存：{{ product.stock }}
                    </p>
                  </div>
                </el-card>
              </el-col>
            </el-row>
            
            <el-empty v-if="productList.length === 0 && !loading" description="暂无符合条件的商品" />
          </div>

          <!-- 分页 -->
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="page"
              v-model:page-size="pageSize"
              :total="total"
              @current-change="loadProductList"
              layout="total, prev, pager, next"
            />
          </div>
        </div>
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { getProductList, getCategoryList, getProductListByCategory } from '../../api/product'
import { Menu, Grid, Folder } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 商品列表数据
const productList = ref([])
const page = ref(1)
const pageSize = ref(8)
const total = ref(0)
const loading = ref(false)

// 分类数据
const categoryList = ref([])
const selectedCategory = ref('')

// 价格区间
const priceRange = ref({
  min: null,
  max: null
})

// 排序方式
const sortBy = ref('')

// 计算属性
const categoryName = computed(() => {
  const category = categoryList.value.find(c => String(c.id) === selectedCategory.value)
  return category?.name || ''
})

const hasActiveFilters = computed(() => {
  return selectedCategory.value || priceRange.value.min || priceRange.value.max
})

// 加载分类列表
async function loadCategoryList() {
  try {
    categoryList.value = await getCategoryList()
  } catch (error) {
    console.error('加载分类列表失败:', error)
    // 使用默认分类
    categoryList.value = [
      { id: 1, name: '电子产品' },
      { id: 2, name: '服装鞋包' },
      { id: 3, name: '食品饮料' },
      { id: 4, name: '家居用品' },
      { id: 5, name: '图书音像' }
    ]
  }
}

// 加载商品列表
async function loadProductList() {
  loading.value = true
  
  try {
    const params = {
      page: page.value,
      pageSize: pageSize.value,
      minPrice: priceRange.value.min,
      maxPrice: priceRange.value.max,
      sortBy: sortBy.value
    }
    
    let data
    if (selectedCategory.value) {
      data = await getProductListByCategory(selectedCategory.value, params)
    } else {
      data = await getProductList(params)
    }
    
    productList.value = data.list || data || []
    total.value = data.total || productList.value.length
  } catch (error) {
    console.error('加载商品列表失败:', error)
    ElMessage.error('加载商品列表失败')
  } finally {
    loading.value = false
  }
}

// 处理分类选择
function handleCategorySelect(categoryId) {
  selectedCategory.value = categoryId
  page.value = 1
  loadProductList()
}

// 处理价格筛选
function handlePriceFilter() {
  if (priceRange.value.max && priceRange.value.min > priceRange.value.max) {
    ElMessage.warning('最低价不能大于最高价')
    return
  }
  page.value = 1
  loadProductList()
}

// 重置价格筛选
function resetPriceFilter() {
  priceRange.value = { min: null, max: null }
  page.value = 1
  loadProductList()
}

// 处理排序
function handleSort() {
  page.value = 1
  loadProductList()
}

// 清除分类
function clearCategory() {
  selectedCategory.value = ''
  page.value = 1
  loadProductList()
}

// 清除所有筛选
function clearAllFilters() {
  selectedCategory.value = ''
  priceRange.value = { min: null, max: null }
  sortBy.value = ''
  page.value = 1
  loadProductList()
}

// 跳转商品详情
function goDetail(id) {
  router.push(`/product/${id}`)
}

// 初始化
onMounted(() => {
  loadCategoryList()
  loadProductList()
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.main-content {
  display: flex;
  gap: 20px;
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

/* 左侧分类导航 */
.category-sidebar {
  width: 200px;
  flex-shrink: 0;
  background: #fff;
  border-radius: 8px;
  height: fit-content;
  position: sticky;
  top: 20px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 15px;
  font-size: 16px;
  font-weight: bold;
  border-bottom: 1px solid #f0f0f0;
}

.category-menu {
  border-right: none;
}

.category-menu .el-menu-item {
  height: 45px;
  line-height: 45px;
}

.category-menu .el-menu-item.is-active {
  background: #ecf5ff;
  color: #409eff;
}

/* 右侧商品区域 */
.product-section {
  flex: 1;
  min-width: 0;
}

/* 筛选栏 */
.filter-bar {
  background: #fff;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 15px;
}

.price-filter {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.price-filter span {
  color: #606266;
  font-size: 14px;
}

.sort-filter {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-filter span {
  color: #606266;
  font-size: 14px;
}

/* 筛选标签 */
.filter-tags {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

/* 商品列表 */
.product-list {
  min-height: 400px;
}

.product-card {
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
  margin-bottom: 20px;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.product-image {
  height: 200px;
  overflow: hidden;
  margin-bottom: 15px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  padding: 0 10px;
}

.product-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  font-size: 20px;
  color: #f56c6c;
  font-weight: bold;
  margin-bottom: 5px;
}

.product-stock {
  font-size: 12px;
  color: #909399;
}

.product-stock.low-stock {
  color: #f56c6c;
}

/* 分页 */
.pagination-container {
  display: flex;
  justify-content: center;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  margin-top: 15px;
}
</style>