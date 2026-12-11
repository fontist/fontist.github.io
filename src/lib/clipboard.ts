// Clipboard helper shared by the quick-install button and the code-copy
// enhancement. Uses the async Clipboard API where available and falls back to
// a hidden textarea for non-secure contexts.

export async function copyTextToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  await new Promise<void>((resolve, reject) => {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    try {
      document.execCommand('copy') ? resolve() : reject(new Error('copy failed'))
    } catch (err) {
      reject(err)
    } finally {
      textarea.remove()
    }
  })
}
