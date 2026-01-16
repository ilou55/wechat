import { ENV } from '@/common/env'

// BASE_URL 示例：https://api.xxx.com
const BASE_URL = ENV.API_BASE_URL

function uploadFile(filePath) {
    return new Promise((resolve, reject) => {
        uni.uploadFile({
            url: `${BASE_URL}/upload`,
            filePath: filePath,   // ⭐ uni-app 只能传本地路径
            name: 'file',         // ⭐ 必须和后端 UploadFile 参数一致
            success(res) {
                try {
                    const data = JSON.parse(res.data)
                    resolve(data.url)  // MinIO 永久 URL
                } catch (e) {
                    reject(e)
                }
            },
            fail(err) {
                reject(err)
            }
        })
    })
}

export {
    uploadFile
}
