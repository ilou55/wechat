<template>
  <!-- 遮罩 -->
  <view class="base-popup" v-if="modelValue" @tap="onMaskClick">
    <!-- 弹窗主体 -->
    <view class="popup-container" :style="{ height }" @tap.stop>
      <!-- 头部 -->
      <slot name="header">
        <view v-if="title" class="popup-header">
          <text class="popup-title">{{ title }}</text>
          <text class="popup-close" @tap="onMaskClick">×</text>
        </view>
      </slot>

      <!-- 内容 -->
      <view class="popup-content">
        <slot></slot>
      </view>

    </view>
  </view>
</template>

<script setup>
import { watch } from 'vue'

// 组件 props
const props = defineProps({
  modelValue: {       // 控制显示/隐藏
    type: Boolean,
    default: false
  },
  title: {            // 弹窗标题，可选
    type: String,
    default: ''
  },
  height: {           // 弹窗高度，可自定义
    type: String,
    default: '60%'
  },
  maskClose: {        // 点击遮罩是否关闭
    type: Boolean,
    default: true
  }
})

// 组件事件
const emit = defineEmits(['update:modelValue'])

// -----------------------------
// 关闭弹窗
// -----------------------------
const close = () => {
  emit('update:modelValue', false)
}

// 点击遮罩
const onMaskClick = () => {
  if (props.maskClose) close()
}

// -----------------------------
// 监听 modelValue，防止背景滚动
// -----------------------------
watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      uni.pageScrollTo({ scrollTop: 0, duration: 0 })
    }
  }
)
</script>


<style scoped lang="scss">
.base-popup {
  background: rgba(0, 0, 0, 0.4);
  position: fixed;
  top: 0;
  height: 100vh;
  width: 100vh;
  z-index: 30;

  .popup-mask {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    z-index: 998;
  }

  .popup-container {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    background: #fff;
    border-radius: 24rpx 24rpx 0 0;
    z-index: 999;
    animation: slideUp 0.25s ease-out;
    display: flex;
    flex-direction: column;
    padding-bottom: env(safe-area-inset-bottom);
  }

  .popup-header {
    padding: 24rpx 32rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1rpx solid #eee;

    .popup-title {
      font-size: 48rpx;
      font-weight: 600;
    }

    .popup-close {
      font-size: 40rpx;
      color: #999;
    }
  }

  .popup-content {
    flex: 1;
    padding: 32rpx;
    overflow-y: auto;
  }

  @keyframes slideUp {
    from {
      transform: translateY(100%);
    }

    to {
      transform: translateY(0);
    }
  }
}
</style>
