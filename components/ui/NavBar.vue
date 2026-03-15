<template>
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">

        <!-- 左侧返回 -->
        <view class="left" @click="goBack">
            <slot name="left">
                <text class="icon">‹</text>
            </slot>
        </view>

        <!-- 标题 -->
        <view class="title">
            {{ title ? title : '' }}
        </view>

        <!-- 右侧 -->
        <view class="right">
            <slot name="right"></slot>
        </view>

    </view>
</template>

<script setup>
import { ref } from "vue"

const props = defineProps({
    title: {
        type: String,
        default: ""
    },
    back: {
        type: Boolean,
        default: true
    }
})

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight

function goBack() {
    if (!props.back) return
    uni.navigateBack()
}
</script>

<style scoped>
.navbar {
    height: 88rpx;
    position: relative;
    display: flex;
    align-items: center;
    background: #fff;
    border-bottom: 1px solid #eee;
}

.left {
    width: 120rpx;
    padding-left: 20rpx;
    font-size: 40rpx;
    z-index: 2;
}

.right {
    width: 120rpx;
    text-align: right;
    padding-right: 20rpx;
}

.title {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    font-size: 32rpx;
    font-weight: 600;
}

.icon {
    font-size: 44rpx;
}
</style>