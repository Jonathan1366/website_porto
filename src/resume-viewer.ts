import { t } from './locale';

const pages = [
  { filename: 'page-1.webp', description: 'Résumé preview, page 1' },
  { filename: 'page-2.webp', description: 'Résumé preview, page 2' },
];

export function mountResumeViewer() {
  if (
    typeof HTMLDialogElement === 'undefined' ||
    !('showModal' in HTMLDialogElement.prototype)
  )
    return;

  document
    .querySelectorAll<HTMLAnchorElement>('[data-resume-preview]')
    .forEach((link) => {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
          return;

        const dialog = document.createElement('dialog');
        dialog.className = 'resume-viewer';

        const toolbar = document.createElement('header');
        toolbar.className = 'resume-toolbar';
        const heading = document.createElement('h2');
        heading.id = 'resume-preview-heading';
        heading.textContent = t('Résumé');
        dialog.setAttribute('aria-labelledby', heading.id);
        const actions = document.createElement('div');
        actions.className = 'resume-actions';
        const pdf = document.createElement('a');
        pdf.href = link.href;
        pdf.target = '_blank';
        pdf.rel = 'noopener noreferrer';
        pdf.textContent = t('Open PDF');
        const close = document.createElement('button');
        close.type = 'button';
        close.textContent = t('Close ×');
        close.autofocus = true;

        const preview = document.createElement('div');
        preview.className = 'resume-pages';
        preview.tabIndex = 0;
        preview.setAttribute('aria-label', t('Résumé pages'));
        for (const [index, page] of pages.entries()) {
          const image = new Image(1360, 1923);
          image.alt = t(page.description);
          image.decoding = 'async';
          image.loading = index === 0 ? 'eager' : 'lazy';
          image.src = new URL(page.filename, link.href).href;
          preview.append(image);
        }

        actions.append(pdf, close);
        toolbar.append(heading, actions);
        dialog.append(toolbar, preview);
        document.body.append(dialog);
        close.addEventListener('click', () => dialog.close());
        dialog.addEventListener(
          'close',
          () => {
            dialog.remove();
            link.focus({ preventScroll: true });
          },
          { once: true },
        );
        dialog.showModal();
        event.preventDefault();
      });
    });
}
