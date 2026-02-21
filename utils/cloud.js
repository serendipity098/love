/**
 * 云开发数据层：多设备共享同一份数据（同一微信账号在 A、B 设备上可见相同内容）
 * 使用前需在微信开发者工具中开通云开发并创建数据库集合：timeline、bucket、reminders、settings
 */
let db = null
let inited = false

function getDb() {
  if (!db && wx.cloud) {
    try {
      db = wx.cloud.database()
    } catch (e) {
      console.warn('cloud db init fail', e)
    }
  }
  return db
}

function initCloud() {
  if (inited) return true
  if (!wx.cloud) return false
  try {
    wx.cloud.init({ traceUser: true })
    inited = true
    getDb()
    return true
  } catch (e) {
    console.warn('wx.cloud.init fail', e)
    return false
  }
}

function isCloudEnabled() {
  return inited && getDb()
}

// ---------- 时光轴 ----------
function getTimeline(cb) {
  const database = getDb()
  if (!database) return cb(new Error('cloud not ready'), [])
  database.collection('timeline')
    .orderBy('time', 'desc')
    .get()
    .then(res => cb(null, (res.data || []).map(d => ({ ...d, id: d._id }))))
    .catch(err => cb(err, []))
}

function addTimelineItem(item, cb) {
  const database = getDb()
  if (!database) return cb(new Error('cloud not ready'))
  const { image, text, time, timeLabel } = item
  database.collection('timeline').add({
    data: { image: image || '', text: text || '', time, timeLabel }
  }).then(() => cb(null)).catch(cb)
}

// ---------- 愿望清单 ----------
function getBucket(cb) {
  const database = getDb()
  if (!database) return cb(new Error('cloud not ready'), [])
  database.collection('bucket')
    .get()
    .then(res => cb(null, (res.data || []).map(d => ({ id: d._id, title: d.title, done: !!d.done }))))
    .catch(err => cb(err, []))
}

function addBucketItem(item, cb) {
  const database = getDb()
  if (!database) return cb(new Error('cloud not ready'))
  database.collection('bucket').add({
    data: { title: item.title, done: item.done || false }
  }).then(() => cb(null)).catch(cb)
}

function updateBucketItem(id, update, cb) {
  const database = getDb()
  if (!database) return cb(new Error('cloud not ready'))
  database.collection('bucket').doc(id).update({
    data: update
  }).then(() => cb(null)).catch(cb)
}

// ---------- 纪念日提醒 ----------
function getReminders(cb) {
  const database = getDb()
  if (!database) return cb(new Error('cloud not ready'), [])
  database.collection('reminders')
    .get()
    .then(res => cb(null, (res.data || []).map(d => ({ id: d._id, name: d.name, date: d.date, type: d.type || 'custom' }))))
    .catch(err => cb(err, []))
}

function addReminder(item, cb) {
  const database = getDb()
  if (!database) return cb(new Error('cloud not ready'))
  database.collection('reminders').add({
    data: { name: item.name, date: item.date, type: item.type || 'custom' }
  }).then(() => cb(null)).catch(cb)
}

// ---------- 设置（纪念日、状态、主题） ----------
function getSettings(cb) {
  const database = getDb()
  if (!database) return cb(new Error('cloud not ready'), null)
  database.collection('settings').get()
    .then(res => {
      const list = res.data || []
      const doc = list.length > 0 ? list[0] : null
      cb(null, doc ? {
        anniversaryDate: doc.anniversaryDate || '',
        myStatus: doc.myStatus || '想你了',
        partnerStatus: doc.partnerStatus || '在忙',
        themeSkin: doc.themeSkin || 'cream',
        _id: doc._id
      } : null)
    })
    .catch(err => cb(err, null))
}

function saveSettings(settings, cb) {
  const database = getDb()
  if (!database) return cb(new Error('cloud not ready'))
  const data = {
    anniversaryDate: settings.anniversaryDate || '',
    myStatus: settings.myStatus || '想你了',
    partnerStatus: settings.partnerStatus || '在忙',
    themeSkin: settings.themeSkin || 'cream'
  }
  getSettings((err, doc) => {
    if (err) return cb(err)
    if (doc && doc._id) {
      database.collection('settings').doc(doc._id).update({ data }).then(() => cb(null)).catch(cb)
    } else {
      database.collection('settings').add({ data }).then(() => cb(null)).catch(cb)
    }
  })
}

// 上传图片到云存储，返回 fileID（用于跨设备显示）
function uploadImage(tempFilePath, cb) {
  if (!wx.cloud) return cb(new Error('cloud not ready'), null)
  const cloudPath = 'timeline/' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.jpg'
  wx.cloud.uploadFile({
    cloudPath,
    filePath: tempFilePath
  }).then(res => cb(null, res.fileID)).catch(cb)
}

module.exports = {
  initCloud,
  isCloudEnabled,
  getTimeline,
  addTimelineItem,
  getBucket,
  addBucketItem,
  updateBucketItem,
  getReminders,
  addReminder,
  getSettings,
  saveSettings,
  uploadImage
}
