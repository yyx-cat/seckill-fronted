<template>
  <el-header class="navbar">
    <div class="navbar-container">
      <div class="navbar-left">
        <el-button type="primary" link @click="goHome">秒杀商城</el-button>
        <el-menu :default-active="activeMenu" mode="horizontal" class="menu">
          <el-menu-item index="home" @click="goHome">首页</el-menu-item>
          <el-menu-item index="seckill" @click="goSeckill">秒杀专区</el-menu-item>
          <el-menu-item index="orders" @click="goOrders">我的订单</el-menu-item>
        </el-menu>
      </div>
      <div class="navbar-center">
        <el-input 
          v-model="searchText" 
          placeholder="搜索商品" 
          class="search-input"
          @keyup.enter="doSearch"
          size="default"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
          <template #append>
            <el-button @click="doSearch">搜索</el-button>
          </template>
        </el-input>
      </div>
      <div class="navbar-right">
        <el-button type="primary" link @click="goCart" class="cart-btn">
          <el-icon><ShoppingCart /></el-icon>
          <span>购物车</span>
          <el-badge :value="cartStore.totalCount" :hidden="cartStore.totalCount === 0" />
        </el-button>
        <el-dropdown v-if="userStore.isLoggedIn" @command="handleCommand">
          <el-button type="primary" link>
            {{ userStore.username }} <el-icon><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item command="orders">我的订单</el-dropdown-item>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button type="primary" link v-else @click="goLogin">登录</el-button>
      </div>
    </div>
  </el-header>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useCartStore } from '../stores/cartStore'
import { ShoppingCart, ArrowDown, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const cartStore = useCartStore()

const searchText = ref('')

const activeMenu = computed(() => {
  const path = route.path
  if (path === '/') return 'home'
  if (path === '/seckill') return 'seckill'
  if (path.startsWith('/orders')) return 'orders'
  return 'home'
})

function goHome() {
  router.push('/')
}

function goSeckill() {
  router.push('/seckill')
}

function goOrders() {
  router.push('/orders')
}

function goCart() {
  router.push('/cart')
}

function goLogin() {
  router.push('/login')
}

function goProfile() {
  router.push('/profile')
}

function doSearch() {
  const keyword = searchText.value.trim()
  if (!keyword) {
    ElMessage.warning('请输入搜索关键词')
    return
  }
  router.push({
    path: '/search',
    query: { keyword }
  })
}

function handleCommand(command) {
  if (command === 'logout') {
    userStore.logout()
    cartStore.setCartItems([])
    ElMessage.success('退出成功')
    router.push('/')
  } else if (command === 'profile') {
    goProfile()
  } else if (command === 'orders') {
    goOrders()
  }
}
</script>

<style scoped>
.navbar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 0 20px;
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  gap: 20px;
}

.navbar-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.navbar-left .el-button {
  color: #fff;
  font-size: 20px;
  font-weight: bold;
}

.menu {
  background: transparent;
  border: none;
}

.menu .el-menu-item {
  color: rgba(255, 255, 255, 0.9);
}

.menu .el-menu-item:hover,
.menu .el-menu-item.is-active {
  color: #fff;
  border-bottom: 2px solid #fff;
}

.navbar-center {
  flex: 1;
  max-width: 400px;
}

.search-input :deep(.el-input__wrapper) {
  background: #fff;
  border-radius: 4px 0 0 4px;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.navbar-right .el-button {
  color: #fff;
}

.cart-btn {
  position: relative;
}

.cart-btn .el-badge {
  position: absolute;
  top: -5px;
  right: -5px;
}
</style>
