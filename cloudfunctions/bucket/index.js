/**
 * 云函数 bucket：添加/更新愿望（所有人可编辑）
 */
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { action, id, title, done } = event
  try {
    if (action === 'add') {
      await db.collection('bucket').add({
        data: { title: title || '', done: false }
      })
      return { err: null }
    }
    if (action === 'update' && id) {
      const data = {}
      if (typeof done === 'boolean') data.done = done
      if (Object.keys(data).length > 0) {
        await db.collection('bucket').doc(id).update({ data })
      }
      return { err: null }
    }
    return { err: 'invalid action' }
  } catch (e) {
    return { err: e.message || 'bucket fail' }
  }
}
