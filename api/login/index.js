import { request } from "../request"

/**
 * 微信登录（Promise 版）
 */
const login = (encryptedData = "", iv = "") => {
    return new Promise((resolve, reject) => {
        uni.login({
            provider: 'weixin',
            success(loginRes) {
                if (!loginRes.code) {
                    reject(new Error('uni.login failed'))
                    return
                }

                request(
                    "/login",
                    {
                        data: {
                            code: loginRes.code,
                            encryptedData,
                            iv
                        }
                    },
                    "POST"
                )
                    .then(res => {
                        const token = res?.token
                        const openid = res?.openid
                        const phone = res?.phone

                        if (token) {
                            uni.setStorageSync("openid", openid)
                            uni.setStorageSync("token", token)
                            uni.setStorageSync("phone", phone)
                            uni.setStorageSync("userInfo", JSON.stringify(res))
                        }
                        resolve(res)   // ✅ 关键：把结果抛给外层 then
                    })
                    .catch(err => {
                        reject(err)
                    })
            },
            fail(err) {
                reject(err)
            }
        })
    })
}

export {
    login
}
