import { afterEach, describe, expect, it } from 'vitest';
import { HOST_ID, mountFloatingWidget } from '../widget';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('mountFloatingWidget', () => {
  it('mounts the Google Docs Companion controls in a shadow host', () => {
    const widget = mountFloatingWidget();
    const shadow = widget.host.shadowRoot as ShadowRoot;

    expect(widget.host.id).toBe(HOST_ID);
    expect(widget.launcher.textContent).toBe('DOI');
    expect(widget.panel.hidden).toBe(true);
    expect(shadow.querySelector('.title')?.textContent).toBe(
      'Google Docs Companion'
    );
    expect(shadow.querySelector('.subtitle')?.textContent).toContain(
      'Crossref DOI citations + lorem ipsum'
    );
    expect(widget.input.placeholder).toContain('10.1038/nature12373');
    expect(widget.style.value).toBe('current');
    expect(widget.addButton.disabled).toBe(true);
    expect(widget.loremCount.value).toBe('3');
    expect(widget.loremUnit.value).toBe('paragraphs');
    expect(widget.loremClassic.checked).toBe(true);
    expect(shadow.querySelector('.hint')?.textContent).toContain(
      'Automation progress appears here'
    );
  });

  it('replaces an existing host when remounted', () => {
    const first = mountFloatingWidget();
    const second = mountFloatingWidget();

    expect(first.host.isConnected).toBe(false);
    expect(second.host.isConnected).toBe(true);
    expect(document.querySelectorAll(`#${HOST_ID}`)).toHaveLength(1);
  });
});
