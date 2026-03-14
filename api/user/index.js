import { request } from "../request"


const get_nav = (data) => {
    return request("/getminnav", {
        data
    }, "POST")

}

const updateUser = (data) => {
    return request("/update_user", {
        data
    }, "POST").then(res => {
        uni.showToast({
            title: "更新成功",
            icon: "success"
        });
    }).catch(err => {
        console.error("更新用户失败:", err);
        uni.showToast({
            title: err.msg || "请求失败",
            icon: "none"
        });
    });
}

export {
    get_nav,
    updateUser
}