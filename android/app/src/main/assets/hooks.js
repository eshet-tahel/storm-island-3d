
;window.stormBack = () => {
  if (roomDialog.open) $('closeRoom').click()
  else if (started && !finish && !game.paused) {
    if (game.buildType) choose(null)
    else pause()
  } else return false
  return true
}
window.stormSleep = () => {
  clearInput()
  if (started && !finish && !game.paused) pause()
  ctx?.suspend()
}
$('invite').addEventListener('paste', event => {
  const value = event.clipboardData.getData('text/plain').trim()
  if (!value.startsWith(location.origin + '/#room=')) return
  event.preventDefault()
  const code = value.slice((location.origin + '/#room=').length)
  $('invite').value = validCode(code) ? code : ''
  $('invite').dispatchEvent(new Event('input'))
})
window.stormReady = true
