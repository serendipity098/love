/**
 * 云函数 timeline：动态列表与发布（所有人可见可编辑）
 */
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { action, image, text, time, timeLabel } = event
  try {
    if (action === 'get') {
      const res = await db.collection('timeline').orderBy('time', 'desc').get()
      let list = (res.data || []).map(d => ({ ...d, id: d._id }))
      const fileIDs = list.map(d => d.image).filter(url => url && typeof url === 'string' && url.indexOf('cloud://') === 0)
      if (fileIDs.length > 0) {
        const tempRes = await cloud.getTempFileURL({ fileList: fileIDs })
        const urlMap = {}
        ;(tempRes.fileList || []).forEach(item => {
          urlMap[item.fileID] = item.tempFileURL || item.fileID
        })
        list.forEach(item => {
          if (item.image && urlMap[item.image]) item.image = urlMap[item.image]
        })
      }
      return { err: null, list }
    }
    if (action === 'add') {
      await db.collection('timeline').add({
        data: {
          image: image || '',
          text: text || '',
          time: time || new Date().toISOString(),
          timeLabel: timeLabel || ''
        }
      })
      return { err: null }
    }
    return { err: 'invalid action' }
  } catch (e) {
    return { err: e.message || 'timeline fail' }
  }
}
