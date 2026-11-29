window.hallmarkSlots = (items) => {
  for (const [key, value] of Object.entries(items)) {
    const slot = document.querySelector(`[data-slot="${key}"]`)
    if (!slot) continue
    const image = new Image()
    image.src = typeof value === 'string' ? value : value.src
    image.alt = typeof value === 'string' ? slot.dataset.alt || '' : value.alt || slot.dataset.alt || ''
    slot.prepend(image)
  }
}
