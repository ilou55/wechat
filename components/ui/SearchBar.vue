<template>
    <view class="search_bar flex center between">
        <input class="search_input" :placeholder="placeholder" v-model="innerValue" @input="handleInput"
            @focus="handleFocus" @blur="handleBlur" confirm-type="search" @confirm="handleConfirm" />
        <image class="search_icon" :src="icon" mode="widthFix" @click="handleConfirm" />
    </view>
</template>

<script setup>
import { ref, watch } from 'vue'

// props
const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    },
    placeholder: {
        type: String,
        default: '请输入内容'
    },
    icon: {
        type: String,
        default: '/static/icon/search.png'
    },
    debounce: {
        type: Number,
        default: 300
    }
})

// emits
const emit = defineEmits([
    'update:modelValue',
    'search',
    'focus',
    'blur',
    'input'
])

const innerValue = ref(props.modelValue)
const timer = ref(null)

// 同步外部值
watch(() => props.modelValue, (val) => {
    innerValue.value = val
})

// 输入
const handleInput = (e) => {
    const val = e.detail.value

    emit('update:modelValue', val)
    emit('input', val)

    if (timer.value) clearTimeout(timer.value)

    timer.value = setTimeout(() => {
        emit('search', val)
    }, props.debounce)
}

// 聚焦
const handleFocus = () => {
    emit('focus')
}

// 失焦
const handleBlur = () => {
    setTimeout(() => {
        emit('blur')
    }, 200)
}

// 点击搜索 / 回车
const handleConfirm = () => {
    emit('search', innerValue.value)
}
</script>
<style scoped lang="scss">
.search_bar {
    width: 100%;
    height: 80rpx;
    // margin: 0 20rpx;
    background-color: #fff;
    border-radius: 110rpx; // 圆角，可以根据需要调整

    .search_icon {
        width: 40rpx;
        height: 40rpx;
        margin-right: 10rpx;
    }

    .search_input {
        flex: 1;
        border: none;
        font-size: 28rpx;
        height: 100%;
    }
}
</style>