import { onLanguageChange, t } from './locale';
export function openImageViewer(src: string, description: string) {
  const dialog = document.createElement('dialog');
  dialog.className = 'image-viewer';
  dialog.setAttribute('aria-label', t('Screenshot preview'));
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = t('Close ×');
  close.autofocus = true;
  const image = new Image();
  image.src = src;
  image.alt = description;
  dialog.append(close, image);
  document.body.append(dialog);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.showModal();
}

export function enableCaseImages() {
  document.querySelectorAll<HTMLImageElement>('.case-figure img').forEach(image => {
    const button = document.createElement('button');
    button.className = 'case-zoom';
    button.type = 'button';
    const updateLabel = () => button.setAttribute('aria-label', t('Enlarge screenshot.') + ' ' + image.alt);
    updateLabel();
    onLanguageChange(updateLabel);
    button.setAttribute('aria-haspopup', 'dialog');
    image.replaceWith(button);
    button.append(image);
    button.addEventListener('click', () => openImageViewer(image.currentSrc, image.alt));
  });
}
