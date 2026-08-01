<template>
  <div class="admin-login-page">
    <div class="login-container">
      <div class="login-header">
        <h1>⚡ 秒杀商城管理后台</h1>
        <p>管理员登录入口</p>
      </div>
      <el-card class="login-card">
        <el-form 
          ref="formRef" 
          :model="loginForm" 
          :rules="rules" 
          class="login-form"
          @keyup.enter="handleLogin"
        >
          <el-form-item prop="username">
            <el-input 
              v-model="loginForm.username" 
              placeholder="请输入管理员用户名"
              size="large"
            >
              <template #prefix>
                <el-icon><User /></el-icon>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item prop="password">
            <el-input 
              v-model="loginForm.password" 
              type="password" 
              placeholder="请输入密码"
              size="large"
              show-password
            >
              <template #prefix>
                <el-icon><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-button 
              type="primary" 
              @click="handleLogin" 
              :loading="loginLoading"
              size="large"
              class="login-btn"
            >
              管理员登录
            </el-button>
          </el-form-item>
        </el-form>
        <div class="login-footer">
          <el-link type="primary" @click="goBack">返回商城首页</el-link>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/userStore'
import { login } from '../../api/user'
import { User, Lock } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref(null)
const loginLoading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度为3-20个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ]
}

async function handleLogin() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    loginLoading.value = true
    try {
      const data = await login({
        username: loginForm.username,
        password: loginForm.password
      })
      
      if (data.role !== 'ADMIN') {
        ElMessage.error('您没有管理员权限，请使用普通用户登录')
        return
      }
      
      userStore.login(data)
      ElMessage.success('管理员登录成功')
      router.push('/admin')
    } catch (error) {
      console.error('登录失败:', error)
    } finally {
      loginLoading.value = false
    }
  })
}

function goBack() {
  router.push('/')
}
</script>

<style scoped>
.admin-login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-container {
  width: 100%;
  max-width: 420px;
  padding: 20px;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
  color: #fff;
}

.login-header h1 {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 10px;
}

.login-header p {
  font-size: 14px;
  opacity: 0.8;
}

.login-card {
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-form {
  padding: 20px 0;
}

.login-btn {
  width: 100%;
  font-size: 16px;
  height: 45px;
}

.login-footer {
  text-align: center;
  margin-top: 15px;
}
</style>
