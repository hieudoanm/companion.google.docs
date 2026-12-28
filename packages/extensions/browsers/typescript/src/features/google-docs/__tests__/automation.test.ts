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

const removeMenus = (): void => {
  document
    .querySelectorAll('[data-test-menu]')
    .forEach((node) => node.remove());
};

const openMenu = (options: string[], choose: (value: string) => void): void => {
  removeMenus();
  const menu = document.createElement('div');
  menu.dataset.testMenu = 'true';
  for (const option of options) {
    const item = document.createElement('div');
    item.setAttribute('role', 'option');
    item.textContent = option;
    item.addEventListener('click', () => {
      choose(option);
      menu.remove();
    });
    menu.appendChild(item);
  }
  document.body.appendChild(menu);
};

const contributorRow = (parent: HTMLElement): void => {
  for (const label of ['First name', 'Middle', 'Last name']) {
    const input = document.createElement('input');
    input.className = 'kix-citations-create-view-input';
    input.setAttribute('aria-label', label);
    parent.appendChild(input);
  }
};

const installDocsMock = (): void => {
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
        <div class="kix-citations-format-select"><span>MLA</span></div>
        <button class="kix-citations-add-source-button">+ Add citation source</button>`;
      document.body.appendChild(sidebar);

      sidebar
        .querySelector('.kix-citations-format-select')
        ?.addEventListener('click', () => {
          openMenu(['MLA', 'APA', 'Chicago Author-Date'], (value) => {
            const target = sidebar.querySelector(
              '.kix-citations-format-select span'
            );
            if (target) {
              target.textContent = value;
            }
          });
        });

      sidebar
        .querySelector('.kix-citations-add-source-button')
        ?.addEventListener('click', () => {
          sidebar.innerHTML = `
            <div>Add citation source</div>
            <div class="kix-citations-source-type-select"><span>Book</span></div>
            <div class="kix-citations-accessed-by-select"><span>Print</span></div>
            <div class="contributors"></div>
            <button class="add-contributor">+ Contributor</button>
            <input class="kix-citations-create-view-input" aria-label="Title" />
            <input class="kix-citations-create-view-input" aria-label="Journal name" />
            <input class="kix-citations-create-view-input" aria-label="Year" />
            <input class="kix-citations-create-view-input" aria-label="Volume" />
            <input class="kix-citations-create-view-input" aria-label="Issue" />
            <input class="kix-citations-create-view-input" aria-label="Pages" />
            <input class="kix-citations-create-view-input" aria-label="DOI" />
            <input class="kix-citations-create-view-input" aria-label="Website title" />
            <input class="kix-citations-create-view-input" aria-label="URL" />
            <div class="kix-citations-create-view-bottom"><button>Add citation source</button></div>`;
          const contributors =
            sidebar.querySelector<HTMLElement>('.contributors');
          if (contributors) {
            contributorRow(contributors);
          }
          sidebar
            .querySelector('.kix-citations-source-type-select')
            ?.addEventListener('click', () => {
              openMenu(
                ['Book', 'Journal article', 'Miscellaneous'],
                (value) => {
                  const target = sidebar.querySelector(
                    '.kix-citations-source-type-select span'
                  );
                  if (target) {
                    target.textContent = value;
                  }
                }
              );
            });
          sidebar
            .querySelector('.kix-citations-accessed-by-select')
            ?.addEventListener('click', () => {
              openMenu(['Print', 'Website', 'Online database'], (value) => {
                const target = sidebar.querySelector(
                  '.kix-citations-accessed-by-select span'
                );
                if (target) {
                  target.textContent = value;
                }
              });
            });
          sidebar
            .querySelector('.add-contributor')
            ?.addEventListener('click', () => {
              const target =
                sidebar.querySelector<HTMLElement>('.contributors');
              if (target) {
                contributorRow(target);
              }
            });
          sidebar
            .querySelector('.kix-citations-create-view-bottom button')
            ?.addEventListener('click', () => {
              sidebar
                .querySelector('.kix-citations-source-type-select')
                ?.remove();
            });
        });
    });
  });
};

const modernContributorRow = (parent: HTMLElement): void => {
  const row = document.createElement('div');
  row.className = 'appsKixCitationsSidebarFormViewFormContributorContainer';
  const personInputs: HTMLInputElement[] = [];
  for (const label of [
    'First name (recommended)',
    'Middle name',
    'Surname (recommended)',
  ]) {
    const input = document.createElement('input');
    input.setAttribute('aria-label', label);
    personInputs.push(input);
    row.appendChild(input);
  }
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.setAttribute('aria-label', 'Corporation/organisation');
  row.appendChild(checkbox);
  checkbox.addEventListener('click', () => {
    if (!checkbox.checked) {
      return;
    }
    personInputs.forEach((input) => input.remove());
    const corporation = document.createElement('input');
    corporation.setAttribute(
      'aria-label',
      'Corporation/organisation name (recommended)'
    );
    row.prepend(corporation);
  });
  parent.appendChild(row);
};

const installModernDocsMock = (): void => {
  document.body.innerHTML = `
    <div class="appsKixCitationsSidebarMainViewContainer">
      <button class="appsKixCitationsSidebarAddCitationButton">Add citation source</button>
    </div>`;
  const sidebar = document.querySelector<HTMLElement>(
    '.appsKixCitationsSidebarMainViewContainer'
  );
  if (!sidebar) {
    throw new Error('missing modern sidebar');
  }

  sidebar
    .querySelector('.appsKixCitationsSidebarAddCitationButton')
    ?.addEventListener('click', () => {
      sidebar.innerHTML = `
        <div class="appsKixCitationsSidebarSearchView">
          <div class="appsDocsUiMaterialWizCommonLabelledcomponentsLabelledComponent" data-select="source">
            <div class="appsDocsUiMaterialWizCommonLabelledcomponentsComponentLabel">Source type</div>
            <div><div role="combobox"><span>Book</span></div></div>
          </div>
          <div class="appsDocsUiMaterialWizCommonLabelledcomponentsLabelledComponent" data-select="access">
            <div class="appsDocsUiMaterialWizCommonLabelledcomponentsComponentLabel">Accessed by</div>
            <div><div role="combobox"><span>Print</span></div></div>
          </div>
          <div class="contributors"></div>
          <button class="appsKixCitationsSidebarAddContributorButton">Contributor</button>
          <input aria-label="Article title (recommended)" />
          <input aria-label="Journal title (recommended)" />
          <input aria-label="Volume (recommended)" />
          <input aria-label="Issue (recommended)" />
          <input aria-label="Pages (recommended)" />
          <input aria-label="Published year (recommended)" />
          <input aria-label="Short title" />
          <input aria-label="Standard number" />
          <input aria-label="Website title (recommended)" />
          <input aria-label="URL (recommended)" />
          <input aria-label="Accessed day" />
          <input aria-label="Accessed month" />
          <input aria-label="Accessed year" />
          <button class="DocsSidebarComponentsFullWidthButtonFooter" disabled>Add citation source</button>
        </div>`;

      const contributors = sidebar.querySelector<HTMLElement>('.contributors');
      if (contributors) {
        modernContributorRow(contributors);
      }
      const wireSelect = (selector: string, options: string[]): void => {
        sidebar
          .querySelector(`${selector} [role="combobox"]`)
          ?.addEventListener('click', () => {
            openMenu(options, (value) => {
              const target = sidebar.querySelector(
                `${selector} [role="combobox"] span`
              );
              if (target) {
                target.textContent = value;
              }
            });
          });
      };
      wireSelect('[data-select="source"]', [
        'Book',
        'Journal article',
        'Miscellaneous',
      ]);
      wireSelect('[data-select="access"]', [
        'Print',
        'Website',
        'Online database',
      ]);
      sidebar
        .querySelector('.appsKixCitationsSidebarAddContributorButton')
        ?.addEventListener('click', () => {
          const target = sidebar.querySelector<HTMLElement>('.contributors');
          if (target) {
            modernContributorRow(target);
          }
        });
      sidebar.addEventListener('input', () => {
        const required = [
          'Article title',
          'Journal title',
          'Published year',
          'Website title',
          'URL',
        ];
        const ready = required.every((label) =>
          Boolean(
            sidebar.querySelector<HTMLInputElement>(
              `input[aria-label^="${label}"]`
            )?.value
          )
        );
        const button = sidebar.querySelector<HTMLButtonElement>(
          '.DocsSidebarComponentsFullWidthButtonFooter'
        );
        if (button) {
          button.disabled = !ready;
        }
      });
      sidebar
        .querySelector('.DocsSidebarComponentsFullWidthButtonFooter')
        ?.addEventListener('click', () => {
          const saved = document.createElement('div');
          saved.className = 'saved-inputs';
          sidebar
            .querySelectorAll('input')
            .forEach((input) => saved.appendChild(input));
          sidebar.appendChild(saved);
          sidebar.querySelector('.appsKixCitationsSidebarSearchView')?.remove();
        });
    });
};

const source: CitationSource = {
  doi: '10.1000/test',
  title: 'A test article',
  authors: [
    { given: 'Budi Ahmad', family: 'Santoso' },
    { given: 'Ada', family: 'Lovelace' },
  ],
  containerTitle: 'Journal of Tests',
  year: '2024',
  volume: '12',
  issue: '2',
  pages: '20-35',
  url: 'https://example.test/article',
  crossrefType: 'journal-article',
  sourceType: 'Journal article',
  accessedBy: 'Website',
};

describe('addCitationToGoogleDocs', () => {
  beforeEach(() => {
    installVisibilityMocks();
    installDocsMock();
  });

  it('drives a Docs-like citations form', { timeout: 10000 }, async () => {
    const result = await addCitationToGoogleDocs(source, {
      style: 'APA',
      reviewBeforeSave: false,
    });

    expect(result.authorsFilled).toBe(2);
    expect(
      document.querySelector<HTMLInputElement>('input[aria-label="Title"]')
        ?.value
    ).toBe('A test article');
    expect(
      document.querySelector<HTMLInputElement>(
        'input[aria-label="Journal name"]'
      )?.value
    ).toBe('Journal of Tests');
    const firstNames = Array.from(
      document.querySelectorAll<HTMLInputElement>(
        'input[aria-label="First name"]'
      )
    );
    expect(firstNames.map((input) => input.value)).toEqual(['Budi', 'Ada']);
    expect(
      document.querySelector('.kix-citations-source-type-select')
    ).toBeNull();
  });

  it('drives the current GM3 citations form', { timeout: 10000 }, async () => {
    installModernDocsMock();
    const result = await addCitationToGoogleDocs(source, {
      style: 'current',
      reviewBeforeSave: false,
    });

    expect(result.authorsFilled).toBe(2);
    expect(
      document.querySelector<HTMLInputElement>(
        'input[aria-label="Article title (recommended)"]'
      )?.value
    ).toBe('A test article');
    expect(
      document.querySelector<HTMLInputElement>(
        'input[aria-label="Journal title (recommended)"]'
      )?.value
    ).toBe('Journal of Tests');
    expect(
      document.querySelector<HTMLInputElement>(
        'input[aria-label="Standard number"]'
      )?.value
    ).toBe('10.1000/test');
    expect(
      document.querySelector<HTMLInputElement>(
        'input[aria-label="URL (recommended)"]'
      )?.value
    ).toBe('https://example.test/article');
    expect(
      document.querySelector('.appsKixCitationsSidebarSearchView')
    ).toBeNull();
  });

  it(
    'handles mixed corporation and person contributors',
    { timeout: 10000 },
    async () => {
      installModernDocsMock();
      const result = await addCitationToGoogleDocs(
        {
          ...source,
          authors: [
            { literal: 'Example Consortium' },
            { given: 'Ada', family: 'Lovelace' },
          ],
        },
        { style: 'current', reviewBeforeSave: false }
      );

      expect(result.authorsFilled).toBe(2);
      expect(
        document.querySelector<HTMLInputElement>(
          'input[aria-label="Corporation/organisation name (recommended)"]'
        )?.value
      ).toBe('Example Consortium');
      expect(
        document.querySelector<HTMLInputElement>(
          'input[aria-label="First name (recommended)"]'
        )?.value
      ).toBe('Ada');
      expect(
        document.querySelector<HTMLInputElement>(
          'input[aria-label="Surname (recommended)"]'
        )?.value
      ).toBe('Lovelace');
    }
  );
});
