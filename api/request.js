import { ENV } from '@/common/env'

// console.log(ENV.API_BASE_URL)


// request.js
const BASE_URL = ENV.API_BASE_URL + "/api"

// 请求拦截器（可以处理 token）
const requestInterceptor = (options) => {

    const token = uni.getStorageSync('token')


    const headers = {
        "Content-Type": "application/json", // 关键，保证发送 JSON
        Authorization: token ? `Bearer ${token}` : "",
        ...options.header
    }

    options.header = headers
    return options
}

// 响应拦截器（统一处理业务错误）
const responseInterceptor = (res) => {
    if (res.statusCode === 403) {
        uni.showToast({ title: '请先登录', icon: 'error' })
    }
    if (res.statusCode !== 200) {
        uni.showToast({ title: `HTTP错误 ${res.statusCode}`, icon: 'error' })
        throw res
    }
    // 假设后端返回格式 { code: 0, data, msg }
    const { success, code, data, msg } = res.data
    // console.log(res.data,res)
    // if (!success) {
    //     uni.showToast({ title: msg || '接口异常', icon: 'error' })
    //     throw res.data
    // }
    return res.data
}

// 通用请求函数
export const request = async (url, options = {}, method = 'GET',) => {
    const { data = {}, params = {}, needToken = false, header = {} } = options
    try {
        const requestData = method === "GET" ? params : data
        const requestOptions = requestInterceptor({ url: BASE_URL + url, method, data: requestData, header })
        const res = await new Promise((resolve, reject) => {
            uni.request({
                ...requestOptions,
                success: resolve,
                fail: reject
            })
        })
        return responseInterceptor(res)
    } catch (err) {
        // 可以做全局日志/上报
        throw err
    }
}
