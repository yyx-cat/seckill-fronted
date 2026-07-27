<template>
  <div class="admin-layout">
    <el-container>
      <el-aside width="200px" class="aside">
        <div class="logo">秒杀商城管理</div>
        <el-menu :default-active="activeMenu" mode="vertical" class="menu">
          <el-menu-item index="/admin" @click="goDashboard">
            <el-icon><DataAnalysis /></el-icon>
            <span>控制台</span>
          </el-menu-item>
          <el-menu-item index="/admin/products" @click="goProducts">
            <el-icon><ShoppingBag /></el-icon>
            <span>商品管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/orders" @click="goOrders">
            <el-icon><Document /></el-icon>
            <span>订单管理</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header class="header">
          <div class="header-right">
            <span>欢迎，{{ userStore.username }}</span>
            <el-button type="primary" link @click="handleLogout">退出登录</el-button>
          </div>
        </el-header>
        <el-main class="main">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { DataAnalysis, ShoppingBag, Document } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

function goDashboard() {
  router.push('/admin')
}

function goProducts() {
  router.push('/admin/products')
}

function goOrders() {
  router.push('/admin/orders')
}

function handleLogout() {
  userStore.logout()
  ElMessage.success('退出成功')
  router.push('/login')
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
}

.aside {
  background: #2a2a3a;
}

.logo {
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  padding: 20px;
  border-bottom: 1px solid #3a3a4a;
}

.menu {
  border-right: none;
}

.menu .el-menu-item {
  color: rgba(255, 255, 255, 0.9);
}

.menu .el-menu-item:hover,
.menu .el-menu-item.is-active {
  background: #1a1a2a;
}

.header {
  background: #fff;
  border-bottom: 1px solid #e0e0e0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-right span {
  color: #606266;
}

.main {
  padding: 20px;
}
</style>
