<template>
    <view class="city-picker-wrapper">
        <picker mode="region" :value="pickerValue" @change="onChange" :custom-item="customItem">
            <slot>
                <view class="address">
                    <image :src="displayText == '全国' ? '/static/icon/globe.png' : '/static/icon/global.png'"
                        class="address_icon" mode="scaleToFill" />
                    <text :class="displayText == '全国' ? ' ' : 'select'">{{ displayText }}</text>
                </view>
            </slot>
        </picker>
    </view>
</template>
<script setup>
import { ref, watch, computed } from 'vue'

const customItem = '全国'
// 当前选中
const region = ref(['', '', ''])
const pickerValue = ref(['', '', ''])

// props
const props = defineProps({
    modelValue: {
        type: Array,
        default: () => []
    }
})

const emit = defineEmits(['update:modelValue'])

// 回显
watch(() => props.modelValue, (val) => {
    if (val && val.length === 3) {
        region.value = val
        pickerValue.value = val
    }
}, { immediate: true })

// 选择
const onChange = (e) => {
    const value = e.detail.value
    region.value = value
    pickerValue.value = value
    emit('update:modelValue', value)
}

// 显示文本（智能）
const displayText = computed(() => {
    if (!region.value.length) return '全国'

    const [p, c, d] = region.value

    if (d) return short(d)
    if (c) return short(c)
    if (p) return short(p)

    return '全国'
})

// 截断
const short = (text) => {
    if (!text) return ''
    return text.length > 3 ? text.slice(0, 3) + '...' : text
}
</script>


<style scoped lang="scss">
.city-picker-wrapper {
    position: relative;


}

.address {
    display: flex;
    flex-direction: column; // ⭐ 关键：上下排列
    align-items: center; // 水平居中
    gap: 4rpx;
    font-size: 20rpx;

    .select {
        color: #fab84b;
    }

    .address_icon {
        width: 35rpx;
        height: 35rpx;
        flex-shrink: 0; // ⭐ 防止被压缩
    }

}



/* 弹出框内部样式 */
.picker-body {
    display: flex;

    .picker-column {
        flex: 1;
        overflow-y: auto;
    }

    .picker-column view {
        padding: 10rpx;
        text-align: center;
        cursor: pointer;
    }

    .picker-column view.active {
        background-color: #f0f0f0;
        border-radius: 5rpx;
    }
}

.picker-footer {
    position: fixed;
    bottom: 0;
    width: 100%;
    justify-content: space-around;
    padding: 10rpx 0;
    border-top: 1rpx solid #eee;

    .btn-cancel,
    .btn-confirm {
        flex: 1;
        margin: 0 10rpx;
        height: 70rpx;
        line-height: 40rpx;
        border-radius: 20rpx;
        background-color: #fff;
        text-align: center;
        justify-content: center;
        align-items: center;
    }

    .btn-confirm {
        background-color: #007aff;
        color: #fff;
    }
}
</style>
