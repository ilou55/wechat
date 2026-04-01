<template>
  <div class="points-record">
    <!-- 单个居中标签栏 -->
    <div class="tabs">
      <div class="tab-item active">积分使用记录</div>
    </div>

    <div class="record-list">
      <div v-if="pointsRecords.length === 0" class="empty-state">暂无积分使用记录</div>
      <div 
        v-else 
        class="record-item" 
        v-for="item in pointsRecords" 
        :key="item.id"
      >
        <div class="record-info">
          <div class="record-title">{{ item.remark }}</div>
          <div class="record-date">{{ formatTime(item.create_time) }}</div>
        </div>
        <div class="record-amount" :class="{ positive: item.change > 0 }">
          {{ item.change > 0 ? '+' : '' }}{{ item.change }}积分
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { request } from '@/api/request'
import { formatTime } from '@/utils/time'

const pointsRecords = ref([])

const getPointsRecords = () => {
  // 先加载模拟示例数据
  pointsRecords.value = [
    { id: 1, remark: '每日登录签到', create_time: Date.now() - 3600000, change: +10 },
    { id: 2, remark: '连续签到奖励', create_time: Date.now() - 86400000, change: +20 },
    { id: 3, remark: '兑换小礼品', create_time: Date.now() - 172800000, change: -100 },
    { id: 4, remark: '积分兑换优惠券', create_time: Date.now() - 259200000, change: -50 }
  ]

  // 真实接口（注释掉示例后可打开）
  /*
  return request('/points/list', {
    method: 'GET'
  }).then(res => {
    pointsRecords.value = res.data ?? []
  }).catch(err => {
    uni.showToast({
      title: err.msg || '获取积分记录失败',
      icon: 'none'
    })
  })
  */
}

onMounted(() => {
  getPointsRecords()
})
</script>

<style scoped>
.points-record {
  background-color: #fff;
  max-width: 400px;
  margin: 0 auto;
  padding: 8px 15px;
  min-height: 300px;
}

/* 标签栏居中 */
.tabs {
  display: flex;
  justify-content: center;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 20px;
}
.tab-item {
  padding: 12px 20px;
  font-size: 20px;
  color: #000;
  font-weight: 500;
  position: relative;
}
.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 2px;
  background-color: #ff3333;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 30px;
}
.record-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}
.record-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.record-title {
  font-size: 16px;
  color: #000;
}
/* 时间灰色小字 */
.record-date {
  font-size: 12px;
  color: #999;
}
.record-amount {
  font-size: 16px;
  color: #ff3333;
  font-weight: 500;
}
.record-amount.positive {
  color: #00b578;
}
.empty-state {
  text-align: center;
  color: #999;
  font-size: 16px;
  padding: 40px 0;
}
</style>