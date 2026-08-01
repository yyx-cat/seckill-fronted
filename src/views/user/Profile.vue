<template>
  <div class="profile-page">
    <NavBar />
    <el-main>
      <div class="profile-container">
        <el-tabs v-model="activeTab" type="border-card">
          <!-- 个人信息 Tab -->
          <el-tab-pane label="个人信息" name="info">
            <div class="info-section">
              <div class="avatar-section">
                <el-avatar :size="80" :src="userInfo.avatar">
                  {{ userInfo.username?.charAt(0)?.toUpperCase() }}
                </el-avatar>
                <div class="user-basic">
                  <h3>{{ userInfo.username }}</h3>
                  <p class="role-tag">
                    <el-tag :type="userInfo.role === 'ADMIN' ? 'danger' : ''">
                      {{ userInfo.role === 'ADMIN' ? '管理员' : '普通用户' }}
                    </el-tag>
                  </p>
                </div>
              </div>

              <el-divider />

              <el-form 
                ref="infoFormRef" 
                :model="infoForm" 
                :rules="infoRules" 
                label-width="100px"
                class="info-form"
              >
                <el-form-item label="用户名">
                  <el-input v-model="infoForm.username" disabled />
                </el-form-item>
                <el-form-item label="昵称" prop="nickname">
                  <el-input 
                    v-model="infoForm.nickname" 
                    placeholder="请输入昵称"
                    :disabled="!isEditing"
                  />
                </el-form-item>
                <el-form-item label="手机号" prop="phone">
                  <el-input 
                    v-model="infoForm.phone" 
                    placeholder="请输入手机号"
                    :disabled="!isEditing"
                  />
                </el-form-item>
                <el-form-item label="邮箱" prop="email">
                  <el-input 
                    v-model="infoForm.email" 
                    placeholder="请输入邮箱"
                    :disabled="!isEditing"
                  />
                </el-form-item>
                <el-form-item label="注册时间">
                  <el-input :model-value="userInfo.createTime" disabled />
                </el-form-item>
                <el-form-item>
                  <template v-if="!isEditing">
                    <el-button type="primary" @click="toggleEdit">编辑信息</el-button>
                    <el-button type="warning" @click="showPasswordDialog = true">修改密码</el-button>
                  </template>
                  <template v-else>
                    <el-button type="primary" @click="handleSaveInfo" :loading="saveLoading">保存</el-button>
                    <el-button @click="cancelEdit">取消</el-button>
                  </template>
                </el-form-item>
              </el-form>
            </div>
          </el-tab-pane>

          <!-- 收货地址 Tab -->
          <el-tab-pane label="收货地址" name="address">
            <AddressManage />
          </el-tab-pane>
        </el-tabs>

        <!-- 修改密码弹窗 -->
        <el-dialog 
          v-model="showPasswordDialog" 
          title="修改密码" 
          width="450px"
          :close-on-click-modal="false"
        >
          <el-form 
            ref="passwordFormRef" 
            :model="passwordForm" 
            :rules="passwordRules" 
            label-width="100px"
          >
            <el-form-item label="原密码" prop="oldPassword">
              <el-input 
                v-model="passwordForm.oldPassword" 
                type="password" 
                placeholder="请输入原密码"
                show-password
              />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input 
                v-model="passwordForm.newPassword" 
                type="password" 
                placeholder="请输入新密码（至少6位）"
                show-password
              />
              <div class="password-strength" v-if="passwordForm.newPassword">
                <span>密码强度：</span>
                <el-progress 
                  :percentage="passwordStrength.percent" 
                  :color="passwordStrength.color"
                  :show-text="false"
                  class="strength-bar"
                />
                <span :style="{ color: passwordStrength.color }">
                  {{ passwordStrength.text }}
                </span>
              </div>
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input 
                v-model="passwordForm.confirmPassword" 
                type="password" 
                placeholder="请再次输入新密码"
                show-password
              />
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showPasswordDialog = false">取消</el-button>
            <el-button type="primary" @click="handleChangePassword" :loading="passwordLoading">
              确定修改
            </el-button>
          </template>
        </el-dialog>
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from '../../components/NavBar.vue'
import AddressManage from '../../components/AddressManage.vue'
import { getUserInfo, updateUserInfo, changePassword } from '../../api/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '../../stores/userStore'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('info')
const showPasswordDialog = ref(false)
const isEditing = ref(false)
const saveLoading = ref(false)
const passwordLoading = ref(false)

const userInfo = ref({})
const infoFormRef = ref(null)
const passwordFormRef = ref(null)

const infoForm = reactive({
  nickname: '',
  phone: '',
  email: ''
})

const infoRules = {
  nickname: [{ max: 20, message: '昵称最长20个字符', trigger: 'blur' }],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱', trigger: 'blur' }
  ]
}

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordStrength = computed(() => {
  const pwd = passwordForm.newPassword
  if (!pwd) return { percent: 0, color: '#ddd', text: '' }
  
  let score = 0
  if (pwd.length >= 6) score++
  if (pwd.length >= 10) score++
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++
  if (/\d/.test(pwd)) score++
  if (/[^a-zA-Z0-9]/.test(pwd)) score++
  
  if (score <= 2) return { percent: 30, color: '#f56c6c', text: '弱' }
  if (score <= 3) return { percent: 60, color: '#e6a23c', text: '中等' }
  return { percent: 90, color: '#67c23a', text: '强' }
})

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

async function loadUserInfo() {
  try {
    const data = await getUserInfo()
    userInfo.value = data
    infoForm.nickname = data.nickname || data.username || ''
    infoForm.phone = data.phone || ''
    infoForm.email = data.email || ''
  } catch (error) {
    console.error('加载用户信息失败:', error)
  }
}

function toggleEdit() {
  isEditing.value = true
}

function cancelEdit() {
  isEditing.value = false
  // 恢复表单数据
  infoForm.nickname = userInfo.value.nickname || userInfo.value.username || ''
  infoForm.phone = userInfo.value.phone || ''
  infoForm.email = userInfo.value.email || ''
}

async function handleSaveInfo() {
  if (!infoFormRef.value) return
  
  await infoFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    saveLoading.value = true
    try {
      await updateUserInfo({
        nickname: infoForm.nickname,
        phone: infoForm.phone,
        email: infoForm.email
      })
      ElMessage.success('保存成功')
      isEditing.value = false
      loadUserInfo()
    } catch (error) {
      console.error('保存失败:', error)
    } finally {
      saveLoading.value = false
    }
  })
}

async function handleChangePassword() {
  if (!passwordFormRef.value) return
  
  await passwordFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    passwordLoading.value = true
    try {
      await changePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      })
      
      showPasswordDialog.value = false
      passwordForm.oldPassword = ''
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
      
      ElMessageBox.success(
        '密码修改成功，请重新登录',
        '提示',
        {
          confirmButtonText: '重新登录',
          callback: () => {
            userStore.logout()
            router.push('/login')
          }
        }
      )
    } catch (error) {
      console.error('修改密码失败:', error)
    } finally {
      passwordLoading.value = false
    }
  })
}

onMounted(() => {
  loadUserInfo()
})
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.profile-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.info-section {
  padding: 20px;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-basic h3 {
  font-size: 20px;
  margin-bottom: 10px;
}

.role-tag {
  margin: 0;
}

.info-form {
  max-width: 500px;
  margin-top: 20px;
}

.password-strength {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  font-size: 12px;
  color: #606266;
}

.strength-bar {
  width: 100px;
}
</style>
