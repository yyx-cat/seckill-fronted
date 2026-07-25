<template>
  <div class="home-page">
    <NavBar />
    <el-main>
      <div class="product-list">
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
      </div>
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          @current-change="loadProductList"
          layout="total, prev, pager, next"
        />
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import { getProductList } from '../../api/product'

const router = useRouter()
const productList = ref([])
const page = ref(1)
const pageSize = ref(8)
const total = ref(0)

async function loadProductList() {
  try {
    const data = await getProductList({
      page: page.value,
      pageSize: page.value
    })
    productList.value = data.list || []
    total.value = data.total || 0
  } catch (error) {
    console.error('加载商品列表失败:', error)
  }
}

function goDetail(id) {
  router.push(`/product/${id}`)
}

onMounted(() => {
  loadProductList()
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
}

.product-list {
  padding: 20px;
}

.product-card {
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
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

.pagination-container {
  display: flex;
  justify-content: center;
  padding: 20px;
}
</style>
