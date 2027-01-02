const DETECTED = 'a[x-apple-data-detectors]';

/**
 * Turns the links iOS adds around dates, hours and addresses back into the text the build wrote,
 * so the markup matches again. The telephone=no tag in index.html stops phone numbers alone.
 */
export function unwrapDetectedLinks(root) {
  for (const link of root.querySelectorAll(DETECTED)) {
    const parent = link.parentNode;
    link.replaceWith(...link.childNodes);
    parent.normalize();
  }
}
