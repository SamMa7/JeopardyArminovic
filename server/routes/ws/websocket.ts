import type { Peer, Message } from 'crossws'

const room = 'ROOM'
export default defineWebSocketHandler({
  open(peer) {
    peer.subscribe(room)
  },
  error(peer, error) {
    console.log('error on WS', peer, error)
  },
  message(peer, message) {
    peer.publish(room, message.text())
  }
})