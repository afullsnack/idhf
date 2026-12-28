// Any setup scripts you might need go here

// Load .env files
import 'dotenv/config'

if (typeof HTMLDialogElement !== 'undefined') {
  const proto = HTMLDialogElement.prototype
  const originalShowModal = proto.showModal
  proto.showModal = function showModal() {
    this.setAttribute('open', '')
    try {
      originalShowModal.call(this)
    } catch {
      /* jsdom may not implement the modal top layer */
    }
  }
  const originalClose = proto.close
  proto.close = function close() {
    this.removeAttribute('open')
    try {
      originalClose.call(this)
    } catch {
      /* jsdom may not implement dialog.close */
    }
  }
}
