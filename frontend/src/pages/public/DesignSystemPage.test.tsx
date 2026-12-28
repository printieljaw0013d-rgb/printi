import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { DesignSystemPage } from './DesignSystemPage';

describe('DesignSystemPage', () => {
  it('affiche les boutons, le prix tunisien et ouvre la modale', async () => {
    await i18n.changeLanguage('fr');
    const user = userEvent.setup();

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <DesignSystemPage />
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(
      screen.getByRole('heading', { name: 'Design System Printi_el_Jaw' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('35,000 DT').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Ouvrir la modale' }));
    expect(screen.getByText('Exemple de fenêtre')).toBeInTheDocument();
  });
});
