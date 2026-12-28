import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './button';

describe('Button', () => {
  it('rend un bouton primaire accessible', () => {
    render(<Button>Ajouter</Button>);
    expect(screen.getByRole('button', { name: 'Ajouter' })).toBeEnabled();
  });
});
