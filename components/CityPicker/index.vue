<template>
    <view class="city-picker-wrapper">
        <!-- 显示选中的城市 -->
        <view class="address" v-if="selectedCity && selectedCity !== '全部'" @click="showPopup = true">
            {{ selectedCity ? selectedCity.slice(0, 2) : '' }}
        </view>

        <view class="address" @click="showPopup = true" v-else>
            <image class="address_icon" src="/static/icon/globe.png" mode="widthFix" />
        </view>

        <!-- 半平弹出 -->
        <BasePopup v-model="showPopup" title="选择城市" height="50%">
            <view class="picker-body flex">
                <!-- 省列表 -->
                <view class="picker-column">
                    <view v-for="(prov, i) in provinces" :key="prov.name" :class="{ 'active': i === provinceIndex }"
                        @click="selectProvince(i)">
                        {{ prov.name }}
                    </view>
                </view>

                <!-- 市列表 -->
                <view class="picker-column">
                    <view v-for="(city, i) in cities" :key="city" :class="{ 'active': i === cityIndex }"
                        @click="selectCity(i)">
                        {{ city }}
                    </view>
                </view>
            </view>

            <!-- 底部操作按钮 -->
            <view class="picker-footer flex">
                <button class="btn-cancel flex" @click="cancel">取消</button>
                <button class="btn-confirm flex" @click="confirm">确定</button>
            </view>
        </BasePopup>
    </view>
</template>

<script setup>
import { ref, toRefs, reactive, onMounted, watch } from 'vue'
import BasePopup from "../BasePopup/BasePopup.vue"
import provinceData from "@/common/province_city.json"

// props
const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    }
})
const { modelValue } = toRefs(props)

const emit = defineEmits(['update:modelValue'])

// 弹出控制
const showPopup = ref(false)

// 省市区数组
const provinces = ref([])
const cities = ref([])

// 当前选中索引
const provinceIndex = ref(0)
const cityIndex = ref(0)
const areaIndex = ref(0)

// 当前选中的城市名称
const selectedCity = ref('')

// 监听 props 更新
watch(() => modelValue, (val) => {
    selectedCity.value = val
})

// 初始化数据
onMounted(() => {
    provinces.value = provinceData
    updateCities()
    selectedCity.value = modelValue.value || "全部"
})

// 选择省
function selectProvince(i) {
    provinceIndex.value = i
    cityIndex.value = 0
    areaIndex.value = 0
    updateCities()
}

// 选择市
function selectCity(i) {
    cityIndex.value = i
}

// 更新市列表
function updateCities() {
    const prov = provinces.value[provinceIndex.value]
    cities.value = prov.children && prov.children.length ? prov.children : [prov.name]
}

// 取消选择
function cancel() {
    showPopup.value = false
}

// 确定选择
function confirm() {
    const cityName = cities.value[cityIndex.value]
    selectedCity.value = cityName
    showPopup.value = false
    emit('update:modelValue', cityName)
}
</script>


<style scoped lang="scss">
.city-picker-wrapper {
    position: relative;

    .address_icon {
        width: 40rpx;
        height: 40rpx;
    }
}

.address {
    width: 120rpx;
    height: 40rpx;
    line-height: 40rpx;
    text-align: center;
    border-radius: 20rpx;
    cursor: pointer;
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
