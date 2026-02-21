// pages/post/post.js
const app = getApp()
const cloud = require('../../utils/cloud.js')

function formatTimeLabel(date) {
  const now = new Date()
  const d = new Date(date)
  const diff = now - d
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
  if (d.toDateString() === now.toDateString()) return '今天'
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (d.toDateString() === yesterday.toDateString()) return '昨天'
  if (diff < 7 * 24 * 3600000) return Math.floor(diff / (24 * 60 * 60 * 1000)) + '天前'
  return d.getMonth() + 1 + '月' + d.getDate() + '日'
}

Page({
  data: {
    image: '',
    text: '',
    submitting: false
  },

  onChooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const path = res.tempFiles[0].tempFilePath
        this.setData({ image: path })
      }
    })
  },

  onTextInput(e) {
    this.setData({ text: e.detail.value })
  },

  onSubmit() {
    const { image, text, submitting } = this.data
    if (submitting) return
    if (!image && !(text && text.trim())) {
      wx.showToast({ title: '写点什么或选张图吧', icon: 'none' })
      return
    }

    const time = new Date().toISOString()
    const timeLabel = formatTimeLabel(new Date())
    const textVal = (text || '').trim()

    if (app.isCloudEnabled()) {
      this.setData({ submitting: true })
      const doAdd = (imageUrl) => {
        cloud.addTimelineItem(
          { image: imageUrl || '', text: textVal, time, timeLabel },
          (err) => {
            this.setData({ submitting: false })
            if (err) {
              wx.showToast({ title: '发布失败，请重试', icon: 'none' })
              return
            }
            app.refreshFromCloud(() => {
              wx.showToast({ title: '已记下一笔' })
              setTimeout(() => wx.navigateBack(), 500)
            })
          }
        )
      }
      if (image) {
        cloud.uploadImage(image, (err, fileID) => {
          if (err) {
            this.setData({ submitting: false })
            wx.showToast({ title: '图片上传失败', icon: 'none' })
            return
          }
          doAdd(fileID)
        })
      } else {
        doAdd('')
      }
      return
    }

    const list = app.globalData.timelineList || []
    const item = {
      id: Date.now().toString(),
      image: image || '',
      text: textVal,
      time,
      timeLabel
    }
    list.unshift(item)
    app.saveTimelineList(list)
    wx.showToast({ title: '已记下一笔' })
    setTimeout(() => wx.navigateBack(), 500)
  }
})
