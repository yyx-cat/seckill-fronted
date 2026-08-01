<template>
  <div class="address-manage">
    <div class="address-header">
      <h3>收货地址管理</h3>
      <el-button type="primary" @click="openAddressModal()">
        <el-icon><Plus /></el-icon>
        新增地址
      </el-button>
    </div>

    <div class="address-list">
      <div 
        v-for="address in addressList" 
        :key="address.id" 
        class="address-item"
        :class="{ default: address.isDefault }"
      >
        <div class="address-info">
          <div class="address-user">
            <span class="name">{{ address.receiverName }}</span>
            <span class="phone">{{ address.receiverPhone }}</span>
            <el-tag v-if="address.isDefault" type="success" size="small">默认</el-tag>
          </div>
          <div class="address-detail">
            {{ address.province }}{{ address.city }}{{ address.district }}{{ address.detail }}
          </div>
        </div>
        <div class="address-actions">
          <el-button 
            v-if="!address.isDefault" 
            type="primary" 
            link 
            @click="handleSetDefault(address)"
          >
            设为默认
          </el-button>
          <el-button type="primary" link @click="openAddressModal(address)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(address)">删除</el-button>
        </div>
      </div>

      <el-empty v-if="addressList.length === 0" description="暂无收货地址" />
    </div>

    <!-- 地址表单弹窗 -->
    <el-dialog 
      v-model="modalVisible" 
      :title="isEdit ? '编辑地址' : '新增地址'" 
      width="500px"
    >
      <el-form 
        ref="formRef" 
        :model="addressForm" 
        :rules="rules" 
        label-width="80px"
      >
        <el-form-item label="收货人" prop="receiverName">
          <el-input v-model="addressForm.receiverName" placeholder="请输入收货人姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="receiverPhone">
          <el-input v-model="addressForm.receiverPhone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="所在地区" required>
          <div class="region-select">
            <el-select v-model="addressForm.province" placeholder="省" @change="onProvinceChange">
              <el-option v-for="p in provinces" :key="p" :label="p" :value="p" />
            </el-select>
            <el-select v-model="addressForm.city" placeholder="市" @change="onCityChange">
              <el-option v-for="c in cities" :key="c" :label="c" :value="c" />
            </el-select>
            <el-select v-model="addressForm.district" placeholder="区/县">
              <el-option v-for="d in districts" :key="d" :label="d" :value="d" />
            </el-select>
          </div>
        </el-form-item>
        <el-form-item label="详细地址" prop="detail">
          <el-input 
            v-model="addressForm.detail" 
            type="textarea" 
            :rows="3"
            placeholder="请输入详细地址，如街道、门牌号等"
          />
        </el-form-item>
        <el-form-item label="设为默认">
          <el-switch v-model="addressForm.isDefault" />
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
import { getAddressList, addAddress, updateAddress, deleteAddress, setDefaultAddress } from '../api/user'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const addressList = ref([])
const modalVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)

// 省市区数据（简化版本，实际应从接口获取或使用第三方库）
const regionData = {
  '北京市': {
    '北京市': ['东城区', '西城区', '朝阳区', '海淀区', '丰台区', '石景山区', '通州区', '昌平区']
  },
  '上海市': {
    '上海市': ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '浦东新区', '闵行区', '宝山区']
  },
  '广州市': {
    '广州市': ['越秀区', '海珠区', '荔湾区', '天河区', '白云区', '黄埔区', '番禺区', '花都区']
  },
  '深圳市': {
    '深圳市': ['福田区', '罗湖区', '南山区', '宝安区', '龙岗区', '盐田区', '龙华区', '坪山区']
  },
  '杭州市': {
    '杭州市': ['上城区', '下城区', '江干区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区']
  },
  '成都市': {
    '成都市': ['锦江区', '青羊区', '金牛区', '武侯区', '成华区', '龙泉驿区', '高新区']
  }
}

const provinces = ref(Object.keys(regionData))
const cities = ref([])
const districts = ref([])

const addressForm = reactive({
  id: '',
  receiverName: '',
  receiverPhone: '',
  province: '',
  city: '',
  district: '',
  detail: '',
  isDefault: false
})

const rules = {
  receiverName: [{ required: true, message: '请输入收货人姓名', trigger: 'blur' }],
  receiverPhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  detail: [{ required: true, message: '请输入详细地址', trigger: 'blur' }]
}

function onProvinceChange() {
  cities.value = Object.keys(regionData[addressForm.province] || {})
  districts.value = []
  addressForm.city = ''
  addressForm.district = ''
}

function onCityChange() {
  districts.value = regionData[addressForm.province]?.[addressForm.city] || []
  addressForm.district = ''
}

async function loadAddresses() {
  try {
    const data = await getAddressList()
    addressList.value = data || []
  } catch (error) {
    console.error('加载地址列表失败:', error)
  }
}

function openAddressModal(address = null) {
  isEdit.value = !!address
  if (address) {
    addressForm.id = address.id
    addressForm.receiverName = address.receiverName
    addressForm.receiverPhone = address.receiverPhone
    addressForm.province = address.province
    addressForm.city = address.city
    addressForm.district = address.district
    addressForm.detail = address.detail
    addressForm.isDefault = address.isDefault
    
    // 更新级联选择器数据
    cities.value = Object.keys(regionData[address.province] || {})
    districts.value = regionData[address.province]?.[address.city] || []
  } else {
    addressForm.id = ''
    addressForm.receiverName = ''
    addressForm.receiverPhone = ''
    addressForm.province = ''
    addressForm.city = ''
    addressForm.district = ''
    addressForm.detail = ''
    addressForm.isDefault = false
    cities.value = []
    districts.value = []
  }
  modalVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    if (!addressForm.province || !addressForm.city || !addressForm.district) {
      ElMessage.warning('请选择完整的地区信息')
      return
    }
    
    submitLoading.value = true
    try {
      const data = {
        receiverName: addressForm.receiverName,
        receiverPhone: addressForm.receiverPhone,
        province: addressForm.province,
        city: addressForm.city,
        district: addressForm.district,
        detail: addressForm.detail,
        isDefault: addressForm.isDefault
      }
      
      if (isEdit.value) {
        await updateAddress({ ...data, id: addressForm.id })
        ElMessage.success('地址更新成功')
      } else {
        await addAddress(data)
        ElMessage.success('地址添加成功')
      }
      
      modalVisible.value = false
      loadAddresses()
    } catch (error) {
      console.error('保存地址失败:', error)
    } finally {
      submitLoading.value = false
    }
  })
}

async function handleSetDefault(address) {
  try {
    await setDefaultAddress(address.id)
    ElMessage.success('已设为默认地址')
    loadAddresses()
  } catch (error) {
    console.error('设置默认地址失败:', error)
  }
}

async function handleDelete(address) {
  await ElMessageBox.confirm(
    `确定要删除地址"${address.province}${address.city}${address.district}${address.detail}"吗？`,
    '删除确认',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
  
  try {
    await deleteAddress(address.id)
    ElMessage.success('删除成功')
    loadAddresses()
  } catch (error) {
    console.error('删除地址失败:', error)
  }
}

onMounted(() => {
  loadAddresses()
})
</script>

<style scoped>
.address-manage {
  padding: 0;
}

.address-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.address-header h3 {
  font-size: 16px;
  font-weight: bold;
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.address-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 15px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  transition: box-shadow 0.3s;
}

.address-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.address-item.default {
  border-color: #67c23a;
  background: #f0f9eb;
}

.address-info {
  flex: 1;
}

.address-user {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.address-user .name {
  font-size: 15px;
  font-weight: 500;
}

.address-user .phone {
  color: #606266;
}

.address-detail {
  color: #606266;
  font-size: 14px;
}

.address-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}

.region-select {
  display: flex;
  gap: 10px;
  width: 100%;
}

.region-select .el-select {
  flex: 1;
}
</style>
