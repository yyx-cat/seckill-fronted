<template>
  <div class="login-container">
    <div class="login-box">
      <h2>{{ isRegister ? '用户注册' : '用户登录' }}</h2>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item>
         <button
          type="button"
          @click="handleSubmit"
          :disabled="loading"
          style="width:100%; padding:12px; background:#409EFF; color:white; border:0; border-radius:4px; font-size:16px; cursor:pointer;">
          {{ isRegister ? '注册' : '登录' }}
        </button>
        </el-form-item>
        <el-form-item>
          <span>{{ isRegister ? '已有账号？' : '还没有账号？' }}</span>
          <el-button type="primary" link @click="switchMode">{{ isRegister ? '立即登录' : '立即注册' }}</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/userStore'
import { login, register } from '../../api/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)
const isRegister = ref(false)

const form = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

async function handleLogin() {
  console.log('登录按钮被点击了')
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    loading.value = true
    try {
      const data = await login({
        username: form.username,
        password: form.password
      })
      
      userStore.login({
        token: data.token,
        userId: data.userId,
        username: data.username,
        role: data.role
      })
      
      if (data.role === 'ADMIN') {
        router.push('/admin')
      } else {
        router.push('/')
      }
    } finally {
      loading.value = false
    }
  })
}

function handleSubmit() {
  console.log('handleSubmit 被调用')
  if (isRegister.value) {
    handleRegister()
  } else {
    handleLogin()
  }
}

async function handleRegister() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    loading.value = true
    try {
      await register({
        username: form.username,
        password: form.password
      })
      
      ElMessage.success('注册成功，请登录')
      form.username = ''
      form.password = ''
      isRegister.value = false
    } finally {
      loading.value = false
    }
  })
}

function switchMode() {
  isRegister.value = !isRegister.value
}

function testClick() {
  console.log('原生按钮被点击了')
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  width: 400px;
  padding: 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.login-box h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #303133;
}

.login-box span {
  color: #909399;
}
</style>
