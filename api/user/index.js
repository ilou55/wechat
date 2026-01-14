import "../request"
import { request } from "../request"


const get_nav = (data) => {
    return request("/getminnav", {
        data
    }, "POST")

}

export {
    get_nav
}