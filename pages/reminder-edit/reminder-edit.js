const app = getApp()
const cloud = require('../../utils/cloud.js')

Page({
  data: { name: '', date: '' },
  onNameInput(e) { this.setData({ name: e.detail.value }) },
  onDateChange(e) { this.setData({ date: e.detail.value }) },
  onSubmit() {
    const { name, date } = this.data
    if (!name.trim()) { wx.showToast({ title: '填个名称吧', icon: 'none' }); return }
    if (!date) { wx.showToast({ title: '选个日期吧', icon: 'none' }); return }
    const item = { name: name.trim(), date, type: 'custom' }
    if (app.isCloudEnabled()) {
      cloud.addReminder(item, (err) => {
        if (err) {
          wx.showToast({ title: '添加失败，请重试', icon: 'none' })
          return
        }
        app.refreshFromCloud(() => {})
        wx.showToast({ title: '已添加' })
        setTimeout(() => wx.navigateBack(), 500)
      })
    } else {
      const list = app.globalData.reminderList || []
      list.push({ id: Date.now().toString(), ...item })
      app.saveReminderList(list)
      wx.showToast({ title: '已添加' })
      setTimeout(() => wx.navigateBack(), 500)
    }
  }
})
