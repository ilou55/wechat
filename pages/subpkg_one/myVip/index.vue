<template>
  <div class="cash-record">
    <!-- 标签栏 -->
    <div class="tab-bar">
      <div
        class="tab"
        :class="{ active: activeTab === 'note' }"
        @click="switchTab('note')"
      >
        积分使用记录
      </div>
    
    </div>

    <!-- 现金记录列表 -->
    <div class="record-list" v-if="activeTab === 'cash'">
      <div class="record-item" v-for="item in cashRecords" :key="item.date">
        <div class="record-info">
          <div class="record-title">{{item.remark }}</div>
          <div class="record-date">{{ formatTime(item.create_time)}}</div>
        </div>
        <div class="record-amount">+ {{ item.change }}元</div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { request } from '@/api/request';
import { formatTime } from "@/utils/time"

const updateUser = (data) => {
    return request("/points/list", {
        data
    }).then(res => {
        console.log(res,1111);
        cashRecords.value = res.data
        // uni.showToast({
        //     title: "更新成功",
        //     icon: "success"
        // });
    }).catch(err => {
        // console.error("更新用户失败:", err);
        uni.showToast({
            title: err.msg || "请求失败",
            icon: "none"
        });
    });
}
// 当前激活标签
const activeTab = ref('cash')
updateUser();
// 现金记录数据
const cashRecords = ref([

])

// 切换标签
const switchTab = (tab) => {
  activeTab.value = tab
}

</script>

<style scoped>

.cash-record {
  background-color: #fff;
  max-width: 400px;
  margin: 0 auto;
  padding: 20px 15px;
}
.tab-bar {
  display: flex;
  justify-content: center;
  margin-bottom: 25px;
  border-bottom: 1px solid #eee;
}
.tab {
  font-size: 20px;
  color: #999;
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.2s ease;
}
.tab.active {
  color: #000;
  font-weight: 500;
  border-bottom: 2px solid #000;
}
.record-list {
  display: flex;
  flex-direction: column;
  gap: 28px;
}
.record-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}
.record-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.record-title {
  font-size: 18px;
  color: #000;
}
.record-date {
  font-size: 15px;
  color: #999;
}
.record-amount {
  font-size: 18px;
  color: #ff3333;
  font-weight: 500;
}
.total-amount {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  text-align: right;
  font-size: 20px;
  font-weight: 500;
}
</style>