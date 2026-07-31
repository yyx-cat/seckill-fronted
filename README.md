# 高并发秒杀商城系统 - 前端开发文档

本项目前端基于 **Vue 3 + Vite + Element Plus + Pinia + Axios** 构建，与后端 Spring Boot 完全分离。  
本文档旨在指导开发者完成前端项目的搭建、开发与部署，并重点解决支付流程中的同步/异步通知时序问题。

---

## 📌 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue 3 | ^3.4.0 | 渐进式 JavaScript 框架 |
| Vite | ^5.0.0 | 下一代前端构建工具 |
| Element Plus | ^2.6.0 | 桌面端 UI 组件库 |
| Pinia | ^2.1.0 | Vue 3 官方状态管理库 |
| Vue Router | ^4.2.0 | 路由管理 |
| Axios | ^1.6.0 | HTTP 请求库 |

---

## 🗂️ 推荐项目结构

```
src/
├── api/                    # API 接口封装
│   ├── user.js
│   ├── product.js
│   ├── cart.js
│   ├── order.js
│   ├── pay.js
│   └── seckill.js
├── assets/                 # 静态资源（图片、字体等）
├── components/             # 公共组件
│   ├── NavBar.vue
│   └── AdminLayout.vue
├── stores/                 # Pinia 状态管理
│   ├── userStore.js        # 用户信息、Token
│   └── cartStore.js        # 购物车数据
├── utils/
│   └── request.js          # Axios 封装（拦截器）
├── views/
│   ├── user/               # 用户端页面
│   │   ├── Login.vue
│   │   ├── HomePage.vue
│   │   ├── ProductDetail.vue
│   │   ├── CartPage.vue
│   │   ├── CheckoutPage.vue
│   │   ├── Pay.vue
│   │   ├── PayResult.vue
│   │   └── OrderList.vue
│   ├── seckill/
│   │   └── SeckillPage.vue # 秒杀专场
│   └── admin/              # 管理后台
│       ├── AdminLogin.vue
│       ├── AdminDashboard.vue
│       ├── ProductManage.vue
│       └── OrderManage.vue
├── router/
│   └── index.js            # 路由配置
├── App.vue
├── main.js
├── style.css
├── .env.development
├── .env.production
├── index.html
├── package.json
└── vite.config.js
```

---

## 🔌 API 封装与 Axios 配置

### 1. 创建 `utils/request.js`

```javascript
import axios from 'axios'
import { useUserStore } from '@/stores/userStore'
import { ElMessage } from 'element-plus'
import router from '@/router'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000
})

// 请求拦截器：自动携带 Token
request.interceptors.request.use(
  config => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// 响应拦截器：统一处理错误和 Result 结构
request.interceptors.response.use(
  response => {
    const res = response.data
    if (res.code === 200) {
      return res.data  // 直接返回 data 字段
    } else {
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || 'Error'))
    }
  },
  error => {
    if (error.response?.status === 401) {
      const userStore = useUserStore()
      userStore.logout()
      router.push('/login')
    } else {
      ElMessage.error(error.message || '网络错误')
    }
    return Promise.reject(error)
  }
)

export default request
```

### 2. API 模块示例（`api/order.js`）

```javascript
import request from '@/utils/request'

export const createOrder = (data) => request.post('/api/order/create', data)
export const getOrderInfo = (orderSn) => request.get(`/api/order/bySn/${orderSn}`)
export const getOrderList = (params) => request.get('/api/order/list', { params })
export const confirmDelivery = (orderSn) => request.put(`/api/order/confirm/${orderSn}`)
```

其他模块（user, product, cart, pay, seckill）结构相同。

---

## 🛒 状态管理（Pinia）

### 用户 Store（`stores/userStore.js`）

```javascript
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userId = ref(localStorage.getItem('userId') || null)
  const username = ref(localStorage.getItem('username') || '')
  const role = ref(localStorage.getItem('role') || 'USER')

  function login({ token: t, userId: uid, username: un, role: r }) {
    token.value = t
    userId.value = uid
    username.value = un
    role.value = r || 'USER'
    localStorage.setItem('token', t)
    localStorage.setItem('userId', uid)
    localStorage.setItem('username', un)
    localStorage.setItem('role', r || 'USER')
  }

  function logout() {
    token.value = ''
    userId.value = null
    username.value = ''
    role.value = 'USER'
    localStorage.clear()
  }

  return { token, userId, username, role, login, logout }
})
```

### 购物车 Store（`stores/cartStore.js`）

```javascript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const cartItems = ref([])  // 每个元素：{ productId, name, price, image, quantity, selected }

  // 选中项
  const selectedItems = computed(() => cartItems.value.filter(item => item.selected).map(item => item.productId))

  // 选中总数量
  const getSelectedCount = () => cartItems.value.filter(item => item.selected).reduce((sum, i) => sum + i.quantity, 0)

  // 选中总金额
  const getSelectedTotal = () => cartItems.value.filter(item => item.selected).reduce((sum, i) => sum + i.price * i.quantity, 0)

  function setCartItems(items) {
    cartItems.value = items.map(item => ({ ...item, selected: true }))
  }

  function addItem(product) {
    const exist = cartItems.value.find(i => i.productId === product.productId)
    if (exist) exist.quantity += product.quantity
    else cartItems.value.push({ ...product, selected: true })
  }

  function toggleSelect(productId) {
    const item = cartItems.value.find(i => i.productId === productId)
    if (item) item.selected = !item.selected
  }

  function toggleSelectAll(checked) {
    cartItems.value.forEach(item => item.selected = checked)
  }

  function updateQuantity(productId, quantity) {
    const item = cartItems.value.find(i => i.productId === productId)
    if (item) item.quantity = quantity
  }

  function removeItems(productIds) {
    cartItems.value = cartItems.value.filter(i => !productIds.includes(i.productId))
  }

  return { cartItems, selectedItems, getSelectedCount, getSelectedTotal, setCartItems, addItem, toggleSelect, toggleSelectAll, updateQuantity, removeItems }
})
```

---

## 🧭 路由配置与守卫（`router/index.js`）

```javascript
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

const routes = [
  { path: '/login', component: () => import('@/views/user/Login.vue') },
  { path: '/', component: () => import('@/views/user/HomePage.vue') },
  { path: '/product/:id', component: () => import('@/views/user/ProductDetail.vue') },
  { path: '/cart', component: () => import('@/views/user/CartPage.vue'), meta: { requiresAuth: true } },
  { path: '/checkout', component: () => import('@/views/user/CheckoutPage.vue'), meta: { requiresAuth: true } },
  { path: '/pay', component: () => import('@/views/user/Pay.vue'), meta: { requiresAuth: true } },
  { path: '/pay/result', component: () => import('@/views/user/PayResult.vue'), meta: { requiresAuth: true } },
  { path: '/orders', component: () => import('@/views/user/OrderList.vue'), meta: { requiresAuth: true } },
  { path: '/seckill', component: () => import('@/views/seckill/SeckillPage.vue'), meta: { requiresAuth: true } },
  { path: '/admin', component: () => import('@/views/admin/AdminDashboard.vue'), meta: { requiresAuth: true, role: 'ADMIN' } },
  // 其他后台路由...
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  if (to.meta.requiresAuth && !userStore.token) {
    next('/login')
  } else if (to.meta.role === 'ADMIN' && userStore.role !== 'ADMIN') {
    next('/')
  } else {
    next()
  }
})

export default router
```

---

## 💳 支付流程关键实现

### 支付发起页（`Pay.vue`）

- 从路由参数获取 `orderSn`
- 调用 `getOrderInfo` 加载订单信息
- 用户选择支付方式（模拟支付 / 支付宝）
- 模拟支付：调用 `/api/pay/mock`，成功后跳转结果页并携带 `orderSn`
- 支付宝支付：调用 `/api/pay/alipay`，得到 HTML 表单，自动提交跳转支付宝

### 支付结果页（`PayResult.vue`）**核心**

**必须采用主动查询订单状态 + 轮询机制**，解决同步通知快于异步通知导致的状态不一致问题。

实现要点：

1. **获取订单号**：优先取 `route.query.out_trade_no`（支付宝跳转参数），其次取 `route.query.orderSn`。
2. **立即查询**：调用 `/api/order/bySn/{orderSn}` 获取订单状态。
   - 若 `status === 2`（已支付）→ 显示成功
   - 若 `status === 0`（已取消）→ 显示失败
   - 若 `status === 1`（待支付）→ 进入轮询
3. **轮询机制**：每 2 秒查询一次，最多 5 次（共 10 秒），期间若状态变更为 2 则停止轮询并显示成功；若超时仍为待支付，则显示“支付结果确认中，请稍后查看”。
4. **异常处理**：查询失败时显示“查询失败”，并提供“重新查询”按钮。


---

## 🛡️ 环境变量配置

`.env.development`
```
VITE_API_BASE_URL=http://localhost:8080
```

`.env.production`
```
VITE_API_BASE_URL=https://your-domain.com
```

在 `vite.config.js` 中可配置代理（开发环境避免跨域）：

```javascript
export default {
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
}
```

---

## 🔗 内网穿透与支付回调配置

支付宝沙箱要求 `notify_url` 和 `return_url` 为公网可访问地址。  
推荐使用 **Cpolar**（国内稳定，有 Web 管理界面），或 **NATAPP**。

**配置步骤**：

1. 启动穿透工具，获取公网域名，例如 `https://xxxx.cpolar.io`。
2. 在后端 `application.yml` 中设置：
   ```yaml
   alipay:
     notify-url: https://xxxx.cpolar.io/api/pay/notify
     return-url: https://xxxx.cpolar.io/api/pay/return
   ```
3. 重启后端，确保前端 `return_url` 能正常访问。
4. 测试支付流程，确保跳转回 `PayResult` 页面。

---

## 📋 页面功能清单

| 页面 | 功能 | 所需接口 |
|------|------|----------|
| Login | 登录/注册 | `/api/user/login`, `/api/user/register` |
| HomePage | 商品列表分页 | `/api/product/list` |
| ProductDetail | 商品详情，加入购物车/立即购买 | `/api/product/{id}`, `/api/cart/add` |
| CartPage | 购物车列表、增删改、全选、去结算 | `/api/cart/list`, `/api/cart/remove`, `/api/cart/update` |
| CheckoutPage | 收货地址填写，提交订单 | `/api/order/create` |
| Pay | 选择支付方式，发起支付 | `/api/pay/mock`, `/api/pay/alipay` |
| PayResult | 展示支付结果（主动查询+轮询） | `/api/order/bySn/{orderSn}` |
| OrderList | 订单列表（按状态筛选），去支付/确认收货 | `/api/order/list`, `/api/order/confirm` |
| SeckillPage | 秒杀商品列表、倒计时、抢购 | `/api/seckill/url`, `/api/seckill/doSeckill` |
| AdminDashboard | 后台首页（统计） | 待扩展 |
| ProductManage | 商品增删改 | 待扩展 |
| OrderManage | 订单列表、发货操作 | 待扩展 |

---

## 🧪 开发与调试建议

1. **本地开发**：使用 `npm run dev` 启动前端，后端运行在 `8080`。通过 Vite 代理解决跨域。
2. **支付测试**：使用模拟支付快速验证下单流程，无需支付宝真实回调。
3. **真实验证**：使用支付宝沙箱 + 内网穿透测试完整支付链路，重点验证 `PayResult` 轮询逻辑。
4. **状态码映射**：订单状态 `0-取消，1-待支付，2-已支付，3-已发货，4-已完成`，在页面中统一展示。

---

## 📦 构建与部署

```bash
# 安装依赖
npm install

# 开发环境
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

将 `dist` 目录部署到 Nginx 或其他静态服务器，注意配置 `history` 模式的路由回退。

---


## 📄 License

MIT License © 2024 [yyx-cat](https://github.com/yyx-cat)
