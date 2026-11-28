// 手勢開車：車子程式（方向盤版，也相容手勢版）
// 收到 forward / backward / left / right / pause：跟 L6-1 遙控車一樣
// 收到 D,數字（-100 左轉到底 ~ 0 直走 ~ 100 右轉到底）：兩輪都往前，內側輪比較慢，邊走邊轉
// 1 秒沒收到指令就自己停
radio.onReceivedString(function (receivedString) {
    上次收到時間 = input.runningTime()
    if (receivedString.charAt(0) == "D") {
        方向 = parseInt(receivedString.substr(2, 5))
        比例 = Math.abs(方向) / 100
        外側 = Math.min(255, Math.round(前進速度 * (1 + 0.5 * 比例)))
        內側 = Math.round(前進速度 * (1 - 比例))
        if (方向 < 0) {
            Tinybit.CarCtrlSpeed2(Tinybit.CarState.Car_Run, 內側, 外側)
        } else {
            Tinybit.CarCtrlSpeed2(Tinybit.CarState.Car_Run, 外側, 內側)
        }
    } else if (receivedString == "forward") {
        Tinybit.CarCtrlSpeed(Tinybit.CarState.Car_Run, 前進速度)
    } else if (receivedString == "right") {
        Tinybit.CarCtrlSpeed(Tinybit.CarState.Car_Right, 轉彎速度)
    } else if (receivedString == "left") {
        Tinybit.CarCtrlSpeed(Tinybit.CarState.Car_Left, 轉彎速度)
    } else if (receivedString == "backward") {
        Tinybit.CarCtrlSpeed(Tinybit.CarState.Car_Back, 前進速度)
    } else if (receivedString == "pause") {
        Tinybit.CarCtrl(Tinybit.CarState.Car_Stop)
    }
})
let 內側 = 0
let 外側 = 0
let 比例 = 0
let 方向 = 0
let 上次收到時間 = 0
let 群組 = 1
let 前進速度 = 100
let 轉彎速度 = 80
radio.setGroup(群組)
basic.showNumber(群組)
basic.forever(function () {
    if (input.runningTime() - 上次收到時間 > 1000) {
        Tinybit.CarCtrl(Tinybit.CarState.Car_Stop)
    }
    basic.pause(100)
})
