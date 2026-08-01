<template>
  <div class="not-found-page">
    <div class="container">
      <div class="error-code">404</div>
      <div class="error-content">
        <h1>页面不存在</h1>
        <p>抱歉，您访问的页面可能已被移除、名称已更改或暂时不可用。</p>
        <div class="actions">
          <el-button type="primary" @click="goHome">返回首页</el-button>
          <el-button @click="goBack">返回上一页</el-button>
        </div>
      </div>
      <div class="error-image">
        <svg viewBox="0 0 404 200" class="svg-figure">
          <circle cx="202" cy="100" r="80" fill="none" stroke="#e6a23c" stroke-width="4" />
          <text x="202" y="120" text-anchor="middle" font-size="60" fill="#e6a23c" font-weight="bold">404</text>
          <line x1="122" y1="100" x2="142" y2="100" stroke="#f56c6c" stroke-width="3" />
          <line x1="262" y1="100" x2="282" y2="100" stroke="#f56c6c" stroke-width="3" />
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
  router.push('/')
}

function goBack() {
  router.back()
}
</script>

<style scoped>
.not-found-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
}

.container {
  text-align: center;
  padding: 40px;
}

.error-code {
  font-size: 120px;
  font-weight: bold;
  color: #e6a23c;
  line-height: 1;
  margin-bottom: 20px;
}

.error-content h1 {
  font-size: 24px;
  margin-bottom: 10px;
  color: #303133;
}

.error-content p {
  color: #909399;
  margin-bottom: 30px;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.error-image {
  margin-top: 40px;
}

.svg-figure {
  width: 200px;
  height: 100px;
}
</style>
