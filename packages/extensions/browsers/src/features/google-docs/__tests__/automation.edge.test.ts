import { beforeEach, describe, expect, it } from 'vitest';
import type { CitationSource } from '../../../shared/types';
import { addCitationToGoogleDocs } from '../automation';

const rectList = (): DOMRectList =>
  [
    {
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 100,
      bottom: 20,
      width: 100,
      height: 20,
      toJSON: () => ({}),
    },
  ] as unknown as DOMRectList;

const installVisibilityMocks = (): void => {
  Object.defineProperty(HTMLElement.prototype, 'getClientRects', {
    configurable: true,
    value: rectList,
  });
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: () => undefined,
  });
};

const journalSource = (
  overrides: Partial<CitationSource> = {}
): CitationSource =>
  Object.assign(
    {
      doi: '10.1000/test',
      title: 'Edge Cases in Testing',
      authors: [{ given: 'Ada', family: 'Lovelace' }],
      sourceType: 'Journal article',
      accessedBy: 'Website',
      url: 'https://doi.org/10.1000/test',
      crossrefType: 'journal-article',
    } satisfies CitationSource,
    overrides
  );

const installLegacyHarness = (
  options: {
    includeTitle?: boolean;
    includeFormatSelect?: boolean;
    submitRemovesForm?: boolean;
    includeAddButton?: boolean;
  } = {}
): void => {
  const {
    includeTitle = true,
    includeFormatSelect = true,
    submitRemovesForm = true,
    includeAddButton = true,
  } = options;

  document.body.innerHTML = `
    <div id="docs-menubar">
      <div id="docs-tools-menu" role="menuitem">Tools</div>
    </div>`;

  document.getElementById('docs-tools-menu')?.addEventListener('click', () => {
    if (document.querySelector('[data-test-citations-item]')) {
      return;
    }
    const item = document.createElement('div');
    item.dataset.testCitationsItem = 'true';
    item.setAttribute('role', 'menuitem');
    item.textContent = 'Citations';
    document.body.appendChild(item);
    item.addEventListener('click', () => {
      item.remove();
      const sidebar = document.createElement('div');
      sidebar.className = 'kix-citations-sidebar';
      sidebar.innerHTML = `
        ${includeFormatSelect ? '<div class="kix-citations-format-select"><span>MLA</span></div>' : ''}
        ${includeAddButton ? '<button class="kix-citations-add-source-button">+ Add citation source</button>' : ''}`;
      document.body.appendChild(sidebar);

      if (includeFormatSelect) {
        sidebar
          .querySelector('.kix-citations-format-select')
          ?.addEventListener('click', () => {
            const menu = document.createElement('div');
            for (const option of ['MLA', 'APA', 'Chicago Author-Date']) {
              const entry = document.createElement('div');
              entry.setAttribute('role', 'option');
              entry.textContent = option;
              entry.addEventListener('click', () => menu.remove());
              menu.appendChild(entry);
            }
            document.body.appendChild(menu);
          });
      }

      sidebar
        .querySelector('.kix-citations-add-source-button')
        ?.addEventListener('click', () => {
          sidebar.innerHTML = `
            <div class="kix-citations-source-type-select"><span>Book</span></div>
            <div class="kix-citations-accessed-by-select"><span>Print</span></div>
            <div class="contributors"></div>
            <button class="add-contributor">+ Contributor</button>
            ${includeTitle ? '<input class="kix-citations-create-view-input" aria-label="Title" />' : ''}
            <input class="kix-citations-create-view-input" aria-label="URL" />
            <div class="kix-citations-create-view-bottom"><button>Add citation source</button></div>`;

          const contributors =
            sidebar.querySelector<HTMLElement>('.contributors');
          if (contributors) {
            for (const label of ['First name', 'Middle', 'Last name']) {
              const input = document.createElement('input');
              input.className = 'kix-citations-create-view-input';
              input.setAttribute('aria-label', label);
              contributors.appendChild(input);
            }
          }

          for (const [selector, values] of [
            [
              '.kix-citations-source-type-select',
              ['Book', 'Journal article', 'Miscellaneous'],
            ],
            [
              '.kix-citations-accessed-by-select',
              ['Print', 'Website', 'Online database'],
            ],
          ] as const) {
            sidebar.querySelector(selector)?.addEventListener('click', () => {
              const menu = document.createElement('div');
              for (const option of values) {
                const entry = document.createElement('div');
                entry.setAttribute('role', 'option');
                entry.textContent = option;
                entry.addEventListener('click', () => menu.remove());
                menu.appendChild(entry);
              }
              document.body.appendChild(menu);
            });
          }

          sidebar
            .querySelector('.add-contributor')
            ?.addEventListener('click', () => {
              const target =
                sidebar.querySelector<HTMLElement>('.contributors');
              if (target) {
                for (const label of ['First name', 'Middle', 'Last name']) {
                  const input = document.createElement('input');
                  input.className = 'kix-citations-create-view-input';
                  input.setAttribute('aria-label', label);
                  target.appendChild(input);
                }
              }
            });

          if (submitRemovesForm) {
            sidebar
              .querySelector('.kix-citations-create-view-bottom button')
              ?.addEventListener('click', () => {
                sidebar
                  .querySelector('.kix-citations-source-type-select')
                  ?.remove();
              });
          }
        });
    });
  });
};

describe('addCitationToGoogleDocs edge cases', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    installVisibilityMocks();
  });

  it('throws when the Tools menu cannot be found', async () => {
    document.body.innerHTML = '<div>no menus here</div>';
    await expect(
      addCitationToGoogleDocs(journalSource(), {
        style: 'current',
        reviewBeforeSave: true,
      })
    ).rejects.toThrow('Could not find the Google Docs Tools menu');
  });

  it('falls back to the menubar text when the tools menu id is absent', async () => {
    installLegacyHarness();
    document.getElementById('docs-tools-menu')?.removeAttribute('id');

    const result = await addCitationToGoogleDocs(journalSource(), {
      style: 'current',
      reviewBeforeSave: true,
    });
    expect(result.authorsFilled).toBe(1);
  }, 20000);

  it('throws when the add citation source button is missing', async () => {
    installLegacyHarness({ includeAddButton: false });
    await expect(
      addCitationToGoogleDocs(journalSource(), {
        style: 'current',
        reviewBeforeSave: true,
      })
    ).rejects.toThrow('Could not find the “Add citation source” button');
  }, 20000);

  it('handles a source with no authors', async () => {
    installLegacyHarness();
    const result = await addCitationToGoogleDocs(
      journalSource({ authors: [] }),
      { style: 'current', reviewBeforeSave: true }
    );
    expect(result.authorsFilled).toBe(0);
  }, 20000);

  it('submits the form when reviewBeforeSave is false', async () => {
    installLegacyHarness();
    const result = await addCitationToGoogleDocs(journalSource(), {
      style: 'current',
      reviewBeforeSave: false,
    });
    expect(result.message).toContain('Edge Cases in Testing');
  }, 20000);

  it('throws when the form stays open after submit', async () => {
    installLegacyHarness({ submitRemovesForm: false });
    await expect(
      addCitationToGoogleDocs(journalSource(), {
        style: 'current',
        reviewBeforeSave: false,
      })
    ).rejects.toThrow('The citation form is still open');
  }, 25000);

  it('throws when a required metadata field is missing', async () => {
    installLegacyHarness({ includeTitle: false });
    await expect(
      addCitationToGoogleDocs(journalSource(), {
        style: 'current',
        reviewBeforeSave: true,
      })
    ).rejects.toThrow('Could not find required Google Docs field');
  }, 20000);

  it('keeps the current style with a warning when the style selector is missing', async () => {
    installLegacyHarness({ includeFormatSelect: false });
    const result = await addCitationToGoogleDocs(journalSource(), {
      style: 'APA',
      reviewBeforeSave: true,
    });
    expect(result.warnings).toContain(
      'Could not change the citation style; the current Google Docs style was kept.'
    );
  }, 20000);

  it('falls back to the last-name field for a corporation without a checkbox', async () => {
    installLegacyHarness();
    const result = await addCitationToGoogleDocs(
      journalSource({ authors: [{ literal: 'World Health Organization' }] }),
      { style: 'current', reviewBeforeSave: true }
    );
    expect(result.authorsFilled).toBe(1);
    const lastName = document.querySelector<HTMLInputElement>(
      'input[aria-label="Last name"]'
    );
    expect(lastName?.value).toBe('World Health Organization');
  }, 20000);
});
